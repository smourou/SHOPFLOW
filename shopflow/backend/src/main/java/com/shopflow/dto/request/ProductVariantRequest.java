package com.shopflow.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductVariantRequest {

    @NotBlank
    private String attribute;

    @NotBlank
    private String value;

    @Min(0)
    private Integer additionalStock = 0;

    private BigDecimal priceDelta = BigDecimal.ZERO;
}
