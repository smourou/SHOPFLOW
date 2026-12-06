package com.shopflow.dto.response;

import lombok.Data;

@Data
public class SellerProfileResponse {
    private Long id;
    private String shopName;
    private String description;
    private String logo;
    private Double averageRating;
    private String sellerEmail;
    private String sellerFirstName;
    private String sellerLastName;
}
