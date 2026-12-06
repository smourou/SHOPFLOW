package com.shopflow.repository;

import com.shopflow.entity.Order;
import com.shopflow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    Page<Order> findByCustomer(User customer, Pageable pageable);

    Optional<Order> findByOrderNumber(String orderNumber);

    @NonNull
    Page<Order> findAll(@NonNull Pageable pageable);

    // Commandes d'un vendeur (via les items)
    @Query("SELECT DISTINCT o FROM Order o JOIN o.items i WHERE i.product.seller = :seller")
    Page<Order> findBySellerProducts(@Param("seller") User seller, Pageable pageable);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.status NOT IN ('CANCELLED', 'REFUNDED')")
    BigDecimal getTotalRevenue();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o " +
           "JOIN o.items i WHERE i.product.seller = :seller AND o.status NOT IN ('CANCELLED', 'REFUNDED')")
    BigDecimal getRevenueForSeller(@Param("seller") User seller);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.customer = :customer AND o.status IN ('PENDING', 'PAID', 'PROCESSING', 'SHIPPED')")
    long countActiveOrdersByCustomer(@Param("customer") User customer);

    @Query("SELECT COUNT(o) FROM Order o JOIN o.items i WHERE i.product.seller = :seller AND o.status = 'PENDING'")
    long countPendingOrdersForSeller(@Param("seller") User seller);

    List<Order> findTop5ByOrderByCreatedAtDesc();

    @Query("SELECT i.product, SUM(i.quantity) as totalSold FROM OrderItem i " +
           "JOIN i.order o WHERE o.status NOT IN ('CANCELLED', 'REFUNDED') " +
           "GROUP BY i.product ORDER BY totalSold DESC")
    List<Object[]> findTopSellingProducts(Pageable pageable);

    @Query("SELECT i.product.seller, SUM(o.totalAmount) as revenue FROM Order o " +
           "JOIN o.items i WHERE o.status NOT IN ('CANCELLED', 'REFUNDED') " +
           "GROUP BY i.product.seller ORDER BY revenue DESC")
    List<Object[]> findTopSellers(Pageable pageable);

    // Vérifier si un customer a acheté un produit (pour les avis)
    @Query("SELECT COUNT(o) > 0 FROM Order o JOIN o.items i " +
           "WHERE o.customer = :customer AND i.product.id = :productId " +
           "AND o.status IN ('DELIVERED', 'SHIPPED')")
    boolean hasCustomerPurchasedProduct(@Param("customer") User customer, @Param("productId") Long productId);
}
