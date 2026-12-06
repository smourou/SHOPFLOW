package com.shopflow.mapper;

import com.shopflow.dto.response.UserResponse;
import com.shopflow.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class UserMapper {

    private final AddressMapper addressMapper;
    private final SellerProfileMapper sellerProfileMapper;

    public UserResponse toResponse(User user) {
        UserResponse r = new UserResponse();
        r.setId(user.getId());
        r.setEmail(user.getEmail());
        r.setFirstName(user.getFirstName());
        r.setLastName(user.getLastName());
        r.setRole(user.getRole());
        r.setActive(user.isActive());
        r.setCreatedAt(user.getCreatedAt());

        try {
            if (user.getAddresses() != null) {
                r.setAddresses(user.getAddresses().stream()
                        .map(addressMapper::toResponse)
                        .collect(Collectors.toList()));
            }
        } catch (Exception ignored) {
            // Collection LAZY non initialisée — on laisse null
        }

        try {
            if (user.getSellerProfile() != null) {
                r.setSellerProfile(sellerProfileMapper.toResponse(user.getSellerProfile()));
            }
        } catch (Exception ignored) {
            // Relation LAZY non initialisée — on laisse null
        }

        return r;
    }
}
