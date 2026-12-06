package com.shopflow.mapper;

import com.shopflow.dto.response.CouponResponse;
import com.shopflow.entity.Coupon;
import org.springframework.stereotype.Component;

@Component
public class CouponMapper {

    public CouponResponse toResponse(Coupon coupon) {
        CouponResponse r = new CouponResponse();
        r.setId(coupon.getId());
        r.setCode(coupon.getCode());
        r.setType(coupon.getType());
        r.setValue(coupon.getValue());
        r.setExpiresAt(coupon.getExpiresAt());
        r.setMaxUsages(coupon.getMaxUsages());
        r.setCurrentUsages(coupon.getCurrentUsages());
        r.setActive(coupon.isActive());
        r.setValid(coupon.isValid());
        return r;
    }
}
