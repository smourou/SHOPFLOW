package com.shopflow.service;

import com.shopflow.dto.response.*;
import com.shopflow.entity.User;
import com.shopflow.mapper.OrderMapper;
import com.shopflow.mapper.ProductMapper;
import com.shopflow.mapper.SellerProfileMapper;
import com.shopflow.repository.OrderRepository;
import com.shopflow.repository.ProductRepository;
import com.shopflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final int LOW_STOCK_THRESHOLD = 5;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductMapper productMapper;
    private final OrderMapper orderMapper;
    private final SellerProfileMapper sellerProfileMapper;

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        List<Object[]> topProductsRaw = orderRepository.findTopSellingProducts(PageRequest.of(0, 5));
        List<ProductResponse> topProducts = topProductsRaw.stream()
                .map(row -> productMapper.toResponse((com.shopflow.entity.Product) row[0]))
                .toList();

        List<Object[]> topSellersRaw = orderRepository.findTopSellers(PageRequest.of(0, 5));
        List<SellerProfileResponse> topSellers = topSellersRaw.stream()
                .map(row -> {
                    User seller = (User) row[0];
                    return sellerProfileMapper.toResponse(seller.getSellerProfile());
                })
                .toList();

        List<OrderResponse> recentOrders = orderRepository.findTop5ByOrderByCreatedAtDesc().stream()
                .map(orderMapper::toResponse)
                .toList();

        return AdminDashboardResponse.builder()
                .totalRevenue(orderRepository.getTotalRevenue())
                .totalOrders(orderRepository.count())
                .totalUsers(userRepository.count())
                .totalProducts(productRepository.count())
                .topProducts(topProducts)
                .topSellers(topSellers)
                .recentOrders(recentOrders)
                .build();
    }

    @Transactional(readOnly = true)
    public SellerDashboardResponse getSellerDashboard(User seller) {
        List<com.shopflow.entity.Product> lowStockProducts =
                productRepository.findLowStockBySeller(seller, LOW_STOCK_THRESHOLD);

        Pageable pageable = PageRequest.of(0, 5);
        List<OrderResponse> recentOrders = orderRepository
                .findBySellerProducts(seller, pageable)
                .getContent().stream()
                .map(orderMapper::toResponse)
                .toList();

        return SellerDashboardResponse.builder()
                .totalRevenue(orderRepository.getRevenueForSeller(seller))
                .pendingOrders(orderRepository.countPendingOrdersForSeller(seller))
                .totalProducts(productRepository.findBySeller(seller, PageRequest.of(0, Integer.MAX_VALUE)).getTotalElements())
                .lowStockCount(lowStockProducts.size())
                .lowStockProducts(lowStockProducts.stream().map(productMapper::toResponse).toList())
                .recentOrders(recentOrders)
                .build();
    }
}
