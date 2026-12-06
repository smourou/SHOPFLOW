package com.shopflow.service;

import com.shopflow.dto.request.ProductRequest;
import com.shopflow.dto.response.PageResponse;
import com.shopflow.dto.response.ProductResponse;
import com.shopflow.entity.*;
import com.shopflow.exception.ResourceNotFoundException;
import com.shopflow.mapper.ProductMapper;
import com.shopflow.repository.CategoryRepository;
import com.shopflow.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> getProducts(
            String search, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
            String sortBy, String sortDir, int page, int size) {

        Sort sort = buildSort(sortBy, sortDir);
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Product> products;
        if (search != null || categoryId != null || minPrice != null || maxPrice != null) {
            products = productRepository.findWithFilters(search, categoryId, minPrice, maxPrice, pageable);
        } else {
            products = productRepository.findByActiveTrue(pageable);
        }

        return PageResponse.from(products.map(productMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return productMapper.toResponse(product);
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request, User seller) {
        Product product = Product.builder()
                .seller(seller)
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .promoPrice(request.getPromoPrice())
                .stock(request.getStock())
                .images(request.getImages())
                .build();

        if (request.getCategoryIds() != null) {
            Set<Category> categories = new HashSet<>(categoryRepository.findAllById(request.getCategoryIds()));
            product.setCategories(categories);
        }

        product = productRepository.save(product);

        if (request.getVariants() != null) {
            Product finalProduct = product;
            request.getVariants().forEach(vr -> {
                ProductVariant variant = ProductVariant.builder()
                        .product(finalProduct)
                        .attribute(vr.getAttribute())
                        .value(vr.getValue())
                        .additionalStock(vr.getAdditionalStock())
                        .priceDelta(vr.getPriceDelta())
                        .build();
                finalProduct.getVariants().add(variant);
            });
            product = productRepository.save(product);
        }

        return productMapper.toResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request, User currentUser) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));

        checkOwnership(product, currentUser);

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setPromoPrice(request.getPromoPrice());
        product.setStock(request.getStock());
        product.setImages(request.getImages());

        if (request.getCategoryIds() != null) {
            Set<Category> categories = new HashSet<>(categoryRepository.findAllById(request.getCategoryIds()));
            product.setCategories(categories);
        }

        if (request.getVariants() != null) {
            product.getVariants().clear();
            request.getVariants().forEach(vr -> {
                ProductVariant variant = ProductVariant.builder()
                        .product(product)
                        .attribute(vr.getAttribute())
                        .value(vr.getValue())
                        .additionalStock(vr.getAdditionalStock())
                        .priceDelta(vr.getPriceDelta())
                        .build();
                product.getVariants().add(variant);
            });
        }

        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public void deactivateProduct(Long id, User currentUser) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        checkOwnership(product, currentUser);
        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> searchProducts(String query, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return PageResponse.from(productRepository.searchProducts(query, pageable).map(productMapper::toResponse));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getTopSelling(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return productRepository.findTopSelling(pageable).stream()
                .map(productMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> getSellerProducts(User seller, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return PageResponse.from(productRepository.findBySeller(seller, pageable).map(productMapper::toResponse));
    }

    private void checkOwnership(Product product, User user) {
        boolean isAdmin = user.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin && !product.getSeller().getId().equals(user.getId())) {
            throw new AccessDeniedException("You don't own this product");
        }
    }

    private Sort buildSort(String sortBy, String sortDir) {
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return switch (sortBy != null ? sortBy : "createdAt") {
            case "price" -> Sort.by(direction, "price");
            case "popularity" -> Sort.by(Sort.Direction.DESC, "salesCount");
            case "rating" -> Sort.by(Sort.Direction.DESC, "averageRating");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }
}
