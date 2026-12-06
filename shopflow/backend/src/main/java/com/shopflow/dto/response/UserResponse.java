package com.shopflow.dto.response;

import com.shopflow.enums.Role;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class UserResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private Role role;
    private boolean active;
    private LocalDateTime createdAt;
    private List<AddressResponse> addresses;
    private SellerProfileResponse sellerProfile;
}
