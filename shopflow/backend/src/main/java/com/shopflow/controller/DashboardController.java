package com.shopflow.controller;

import com.shopflow.dto.response.AdminDashboardResponse;
import com.shopflow.dto.response.ApiResponse;
import com.shopflow.dto.response.SellerDashboardResponse;
import com.shopflow.entity.User;
import com.shopflow.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Dashboard statistics")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin dashboard statistics")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> adminDashboard() {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getAdminDashboard()));
    }

    @GetMapping("/seller")
    @PreAuthorize("hasRole('SELLER')")
    @Operation(summary = "Seller dashboard statistics")
    public ResponseEntity<ApiResponse<SellerDashboardResponse>> sellerDashboard(
            @AuthenticationPrincipal User seller) {
        return ResponseEntity.ok(ApiResponse.success(dashboardService.getSellerDashboard(seller)));
    }
}
