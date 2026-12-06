package com.shopflow.service;

import com.shopflow.dto.request.OrderRequest;
import com.shopflow.dto.response.OrderResponse;
import com.shopflow.dto.response.PageResponse;
import com.shopflow.entity.*;
import com.shopflow.enums.OrderStatus;
import com.shopflow.enums.Role;
import com.shopflow.exception.BusinessException;
import com.shopflow.exception.ResourceNotFoundException;
import com.shopflow.mapper.OrderMapper;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final BigDecimal SHIPPING_FEE = new BigDecimal("5.99");
    private static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("50.00");

    private final OrderRepository orderRepository;
    private final AddressRepository addressRepository;
    private final CouponRepository couponRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;
    private final OrderMapper orderMapper;

    @Transactional
    public OrderResponse placeOrder(User customer, OrderRequest request) {
        Cart cart = cartService.getOrCreateCart(customer);

        if (cart.getItems().isEmpty()) {
            throw new BusinessException("Cart is empty");
        }

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address", request.getAddressId()));

        if (!address.getUser().getId().equals(customer.getId())) {
            throw new BusinessException("Address does not belong to you", HttpStatus.FORBIDDEN);
        }

        // Vérification et déduction du stock
        for (CartItem item : cart.getItems()) {
            Product product = item.getProduct();
            if (!product.isActive()) {
                throw new BusinessException("Product '" + product.getName() + "' is no longer available");
            }

            if (item.getVariant() != null) {
                ProductVariant variant = item.getVariant();
                if (variant.getAdditionalStock() < item.getQuantity()) {
                    throw new BusinessException("Insufficient stock for variant: " + variant.getValue());
                }
                variant.setAdditionalStock(variant.getAdditionalStock() - item.getQuantity());
            } else {
                if (product.getStock() < item.getQuantity()) {
                    throw new BusinessException("Insufficient stock for: " + product.getName());
                }
                product.setStock(product.getStock() - item.getQuantity());
                product.setSalesCount(product.getSalesCount() + item.getQuantity());
                productRepository.save(product);
            }
        }

        // Calcul des montants
        BigDecimal subtotal = cart.getItems().stream()
                .map(item -> {
                    BigDecimal price = item.getProduct().hasPromo()
                            ? item.getProduct().getPromoPrice()
                            : item.getProduct().getPrice();
                    if (item.getVariant() != null && item.getVariant().getPriceDelta() != null) {
                        price = price.add(item.getVariant().getPriceDelta());
                    }
                    return price.multiply(BigDecimal.valueOf(item.getQuantity()));
                })
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discount = BigDecimal.ZERO;
        String couponCode = cart.getAppliedCouponCode();
        if (couponCode != null) {
            Coupon coupon = couponRepository.findByCode(couponCode).orElse(null);
            if (coupon != null && coupon.isValid()) {
                discount = switch (coupon.getType()) {
                    case PERCENTAGE -> subtotal.multiply(coupon.getValue())
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    case FIXED_AMOUNT -> coupon.getValue().min(subtotal);
                };
                coupon.setCurrentUsages(coupon.getCurrentUsages() + 1);
                couponRepository.save(coupon);
            }
        }

        BigDecimal afterDiscount = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal shipping = afterDiscount.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO : SHIPPING_FEE;
        BigDecimal total = afterDiscount.add(shipping);

        // Création de la commande
        Order order = Order.builder()
                .customer(customer)
                .orderNumber(generateOrderNumber())
                .shippingStreet(address.getStreet())
                .shippingCity(address.getCity())
                .shippingPostalCode(address.getPostalCode())
                .shippingCountry(address.getCountry())
                .subtotal(subtotal)
                .shippingFee(shipping)
                .discountAmount(discount)
                .totalAmount(total)
                .couponCode(couponCode)
                .build();

        // Création des lignes de commande
        for (CartItem item : cart.getItems()) {
            BigDecimal unitPrice = item.getProduct().hasPromo()
                    ? item.getProduct().getPromoPrice()
                    : item.getProduct().getPrice();
            if (item.getVariant() != null && item.getVariant().getPriceDelta() != null) {
                unitPrice = unitPrice.add(item.getVariant().getPriceDelta());
            }

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(item.getProduct())
                    .variant(item.getVariant())
                    .quantity(item.getQuantity())
                    .unitPrice(unitPrice)
                    .build();
            order.getItems().add(orderItem);
        }

        Order saved = orderRepository.save(order);
        cartService.clearCart(cart);

        return orderMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id, User currentUser) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isOwner = order.getCustomer().getId().equals(currentUser.getId());
        boolean isSeller = order.getItems().stream()
                .anyMatch(i -> i.getProduct().getSeller().getId().equals(currentUser.getId()));

        if (!isAdmin && !isOwner && !isSeller) {
            throw new BusinessException("Access denied", HttpStatus.FORBIDDEN);
        }

        return orderMapper.toResponse(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getMyOrders(User customer, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return PageResponse.from(orderRepository.findByCustomer(customer, pageable).map(orderMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> getAllOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return PageResponse.from(orderRepository.findAll(pageable).map(orderMapper::toResponse));
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus newStatus, User currentUser) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Transactional
    public OrderResponse cancelOrder(Long id, User currentUser) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isOwner = order.getCustomer().getId().equals(currentUser.getId());

        if (!isAdmin && !isOwner) {
            throw new BusinessException("Access denied", HttpStatus.FORBIDDEN);
        }

        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.PAID) {
            throw new BusinessException("Order can only be cancelled when PENDING or PAID");
        }

        // Remboursement du stock
        for (OrderItem item : order.getItems()) {
            if (item.getVariant() != null) {
                item.getVariant().setAdditionalStock(
                        item.getVariant().getAdditionalStock() + item.getQuantity());
            } else {
                item.getProduct().setStock(item.getProduct().getStock() + item.getQuantity());
                productRepository.save(item.getProduct());
            }
        }

        OrderStatus newStatus = order.getStatus() == OrderStatus.PAID
                ? OrderStatus.REFUNDED : OrderStatus.CANCELLED;
        order.setStatus(newStatus);

        return orderMapper.toResponse(orderRepository.save(order));
    }

    private void validateStatusTransition(OrderStatus current, OrderStatus next) {
        boolean valid = switch (current) {
            case PENDING -> next == OrderStatus.PAID || next == OrderStatus.CANCELLED;
            case PAID -> next == OrderStatus.PROCESSING || next == OrderStatus.REFUNDED;
            case PROCESSING -> next == OrderStatus.SHIPPED;
            case SHIPPED -> next == OrderStatus.DELIVERED;
            default -> false;
        };
        if (!valid) {
            throw new BusinessException("Invalid status transition: " + current + " -> " + next);
        }
    }

    private String generateOrderNumber() {
        return "SF-" + System.currentTimeMillis() + "-" +
               UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }
}
