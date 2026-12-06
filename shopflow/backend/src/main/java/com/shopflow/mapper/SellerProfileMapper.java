package com.shopflow.mapper;

import com.shopflow.dto.response.SellerProfileResponse;
import com.shopflow.entity.SellerProfile;
import org.springframework.stereotype.Component;

@Component
public class SellerProfileMapper {

    public SellerProfileResponse toResponse(SellerProfile profile) {
        if (profile == null) return null;
        SellerProfileResponse r = new SellerProfileResponse();
        r.setId(profile.getId());
        r.setShopName(profile.getShopName());
        r.setDescription(profile.getDescription());
        r.setLogo(profile.getLogo());
        r.setAverageRating(profile.getAverageRating());
        if (profile.getUser() != null) {
            r.setSellerEmail(profile.getUser().getEmail());
            r.setSellerFirstName(profile.getUser().getFirstName());
            r.setSellerLastName(profile.getUser().getLastName());
        }
        return r;
    }
}
