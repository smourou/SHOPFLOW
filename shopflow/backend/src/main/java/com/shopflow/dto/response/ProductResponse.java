package com.shopflow.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private BigDecimal promoPrice;
    private boolean hasPromo;
    private Integer discountPercent;
    private Integer stock;
    private boolean active;
    private LocalDateTime createdAt;
    private Double averageRating;
    private Integer reviewCount;
    private Integer salesCount;
    private List<String> images;
    private Set<CategoryResponse> categories;
    private List<ProductVariantResponse> variants;
    private SellerProfileResponse seller;
}
