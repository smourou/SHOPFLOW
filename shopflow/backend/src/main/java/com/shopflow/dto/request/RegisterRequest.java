package com.shopflow.dto.request;

import com.shopflow.enums.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
             message = "Password must contain uppercase, lowercase and digit")
    private String password;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    // CUSTOMER par défaut, SELLER si renseigné
    private Role role = Role.CUSTOMER;

    // Requis si role = SELLER
    private String shopName;
    private String shopDescription;
}
