package com.shopflow.service;

import com.shopflow.dto.request.CartItemRequest;
import com.shopflow.dto.response.CartItemResponse;
import com.shopflow.dto.response.CartResponse;
import com.shopflow.entity.*;
import com.shopflow.exception.BusinessException;
import com.shopflow.exception.ResourceNotFoundException;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CartService {

    private static final BigDecimal SHIPPING_FEE = new BigDecimal("5.99");
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("50.00");

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CouponRepository couponRepository;
    private final UserRepository userRepository;

    @Transactional
    public CartResponse getCart(User customer) {
        Cart cart = getOrCreateCart(customer.getId());
        return buildCartResponse(cart);
    }

    @Transactional
    public CartResponse addItem(User customer, CartItemRequest request) {
        Cart cart = getOrCreateCart(customer.getId());

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product", request.getProductId()));

        if (!product.isActive()) {
            throw new BusinessException("Product is not available");
        }

        ProductVariant variant = null;
        if (request.getVariantId() != null) {
            variant = productVariantRepository.findById(request.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant", request.getVariantId()));
        }

        int availableStock = variant != null ? variant.getAdditionalStock() : product.getStock();
        if (availableStock < request.getQuantity()) {
            throw new BusinessException("Insufficient stock. Available: " + availableStock);
        }

        // Chercher si l'item existe déjà dans le panier
        final ProductVariant finalVariant = variant;
        var existingItem = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId())
                        && (finalVariant == null ? i.getVariant() == null
                            : i.getVariant() != null && i.getVariant().getId().equals(finalVariant.getId())))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQty = item.getQuantity() + request.getQuantity();
            if (newQty > availableStock) {
                throw new BusinessException("Cannot add more. Available: " + availableStock);
            }
            item.setQuantity(newQty);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .variant(variant)
                    .quantity(request.getQuantity())
                    .build();
            cart.getItems().add(item);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        Cart saved = cartRepository.save(cart);
        // Recharger avec EntityGraph pour avoir les items complets
        return buildCartResponse(reloadCart(saved.getId()));
    }

    @Transactional
    public CartResponse updateItem(User customer, Long itemId, Integer quantity) {
        Cart cart = getOrCreateCart(customer.getId());

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item", itemId));

        if (quantity <= 0) {
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            int availableStock = item.getVariant() != null
                    ? item.getVariant().getAdditionalStock()
                    : item.getProduct().getStock();
            if (quantity > availableStock) {
                throw new BusinessException("Insufficient stock. Available: " + availableStock);
            }
            item.setQuantity(quantity);
        }

        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return buildCartResponse(reloadCart(cart.getId()));
    }

    @Transactional
    public CartResponse removeItem(User customer, Long itemId) {
        Cart cart = getOrCreateCart(customer.getId());

        CartItem item = cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item", itemId));

        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        cart.setUpdatedAt(LocalDateTime.now());
        cartRepository.save(cart);
        return buildCartResponse(reloadCart(cart.getId()));
    }

    @Transactional
    public CartResponse applyCoupon(User customer, String couponCode) {
        Cart cart = getOrCreateCart(customer.getId());

        Coupon coupon = couponRepository.findByCode(couponCode)
                .orElseThrow(() -> new BusinessException("Coupon not found"));

        if (!coupon.isValid()) {
            throw new BusinessException("Coupon is expired or no longer valid");
        }

        cart.setAppliedCouponCode(couponCode);
        cartRepository.save(cart);
        return buildCartResponse(reloadCart(cart.getId()));
    }

    @Transactional
    public CartResponse removeCoupon(User customer) {
        Cart cart = getOrCreateCart(customer.getId());
        cart.setAppliedCouponCode(null);
        cartRepository.save(cart);
        return buildCartResponse(reloadCart(cart.getId()));
    }

    @Transactional
    public void clearCart(Cart cart) {
        cart.getItems().clear();
        cart.setAppliedCouponCode(null);
        cartRepository.save(cart);
    }

    // Récupère ou crée le panier via l'ID (évite le proxy détaché)
    public Cart getOrCreateCart(Long customerId) {
        return cartRepository.findByCustomerId(customerId)
                .orElseGet(() -> {
                    User managedUser = userRepository.findById(customerId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
                    return cartRepository.save(Cart.builder().customer(managedUser).build());
                });
    }

    // Surcharge pour compatibilité avec OrderService
    public Cart getOrCreateCart(User customer) {
        return getOrCreateCart(customer.getId());
    }

    // Recharge le panier avec EntityGraph après une modification
    private Cart reloadCart(Long cartId) {
        return cartRepository.findById(cartId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart", cartId));
    }

    private CartResponse buildCartResponse(Cart cart) {
        List<CartItemResponse> itemResponses = cart.getItems().stream()
                .map(this::toCartItemResponse)
                .toList();

        BigDecimal subtotal = itemResponses.stream()
                .map(CartItemResponse::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        if (cart.getAppliedCouponCode() != null) {
            discount = calculateDiscount(cart.getAppliedCouponCode(), subtotal);
        }

        BigDecimal afterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal shipping = afterDiscount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO : SHIPPING_FEE;
        BigDecimal total = afterDiscount.add(shipping);

        CartResponse response = new CartResponse();
        response.setId(cart.getId());
        response.setItems(itemResponses);
        response.setAppliedCouponCode(cart.getAppliedCouponCode());
        response.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        response.setDiscountAmount(discount.setScale(2, RoundingMode.HALF_UP));
        response.setShippingFee(shipping.setScale(2, RoundingMode.HALF_UP));
        response.setTotal(total.setScale(2, RoundingMode.HALF_UP));
        response.setItemCount(cart.getItems().size());
        return response;
    }

    private CartItemResponse toCartItemResponse(CartItem item) {
        BigDecimal unitPrice = item.getProduct().hasPromo()
                ? item.getProduct().getPromoPrice()
                : item.getProduct().getPrice();

        if (item.getVariant() != null && item.getVariant().getPriceDelta() != null) {
            unitPrice = unitPrice.add(item.getVariant().getPriceDelta());
        }

        CartItemResponse r = new CartItemResponse();
        r.setId(item.getId());
        r.setProductId(item.getProduct().getId());
        r.setProductName(item.getProduct().getName());
        r.setProductImage(item.getProduct().getImages().isEmpty() ? null : item.getProduct().getImages().get(0));
        r.setQuantity(item.getQuantity());
        r.setUnitPrice(unitPrice);
        r.setLineTotal(unitPrice.multiply(BigDecimal.valueOf(item.getQuantity())));

        if (item.getVariant() != null) {
            r.setVariantId(item.getVariant().getId());
            r.setVariantAttribute(item.getVariant().getAttribute());
            r.setVariantValue(item.getVariant().getValue());
            r.setAvailableStock(item.getVariant().getAdditionalStock());
        } else {
            r.setAvailableStock(item.getProduct().getStock());
        }

        return r;
    }

    private BigDecimal calculateDiscount(String couponCode, BigDecimal subtotal) {
        return couponRepository.findByCode(couponCode)
                .filter(Coupon::isValid)
                .map(coupon -> switch (coupon.getType()) {
                    case PERCENTAGE -> subtotal.multiply(coupon.getValue())
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    case FIXED_AMOUNT -> coupon.getValue().min(subtotal);
                })
                .orElse(BigDecimal.ZERO);
    }
}
