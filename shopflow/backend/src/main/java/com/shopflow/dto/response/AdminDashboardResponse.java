package com.shopflow.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class AdminDashboardResponse {
    private BigDecimal totalRevenue;
    private long totalOrders;
    private long totalUsers;
    private long totalProducts;
    private List<ProductResponse> topProducts;
    private List<SellerProfileResponse> topSellers;
    private List<OrderResponse> recentOrders;
}
