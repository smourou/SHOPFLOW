package com.shopflow.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "product_variants")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    // ex: "color", "size"
    @Column(nullable = false)
    private String attribute;

    // ex: "Red", "XL"
    @Column(name = "variant_value", nullable = false)
    private String value;

    // Stock supplémentaire pour cette variante
    @Column(nullable = false)
    @Builder.Default
    private Integer additionalStock = 0;

    // Différence de prix par rapport au prix de base (peut être négatif)
    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal priceDelta = BigDecimal.ZERO;
}
