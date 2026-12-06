package com.shopflow.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class SellerDashboardResponse {
    private BigDecimal totalRevenue;
    private long pendingOrders;
    private long totalProducts;
    private long lowStockCount;
    private List<ProductResponse> lowStockProducts;
    private List<OrderResponse> recentOrders;
}
