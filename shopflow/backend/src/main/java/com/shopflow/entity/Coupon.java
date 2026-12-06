package com.shopflow.entity;

import com.shopflow.enums.CouponType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CouponType type;

    // Valeur : % ou montant fixe
    @Column(name = "coupon_value", nullable = false, precision = 10, scale = 2)
    private BigDecimal value;

    private LocalDateTime expiresAt;

    private Integer maxUsages;

    @Builder.Default
    private Integer currentUsages = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    public boolean isValid() {
        if (!active) return false;
        if (expiresAt != null && LocalDateTime.now().isAfter(expiresAt)) return false;
        if (maxUsages != null && currentUsages >= maxUsages) return false;
        return true;
    }
}
