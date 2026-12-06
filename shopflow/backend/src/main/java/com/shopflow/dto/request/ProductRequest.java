package com.shopflow.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Data
public class ProductRequest {

    @NotBlank
    private String name;

    private String description;

    @NotNull
    @DecimalMin("0.01")
    private BigDecimal price;

    @DecimalMin("0.01")
    private BigDecimal promoPrice;

    @NotNull
    @Min(0)
    private Integer stock;

    private Set<Long> categoryIds;

    private List<String> images = new ArrayList<>();

    private List<ProductVariantRequest> variants = new ArrayList<>();
}
