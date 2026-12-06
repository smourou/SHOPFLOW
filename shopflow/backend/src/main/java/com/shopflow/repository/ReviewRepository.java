package com.shopflow.repository;

import com.shopflow.entity.Product;
import com.shopflow.entity.Review;
import com.shopflow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    Page<Review> findByProductAndApprovedTrue(Product product, Pageable pageable);

    Optional<Review> findByCustomerAndProduct(User customer, Product product);

    boolean existsByCustomerAndProduct(User customer, Product product);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.product = :product AND r.approved = true")
    Double calculateAverageRating(@Param("product") Product product);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.product = :product AND r.approved = true")
    long countApprovedByProduct(@Param("product") Product product);

    List<Review> findByCustomerOrderByCreatedAtDesc(User customer);

    Page<Review> findByApprovedFalse(Pageable pageable);
}
