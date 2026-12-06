package com.shopflow.dto.response;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductVariantResponse {
    private Long id;
    private String attribute;
    private String value;
    private Integer additionalStock;
    private BigDecimal priceDelta;
}
