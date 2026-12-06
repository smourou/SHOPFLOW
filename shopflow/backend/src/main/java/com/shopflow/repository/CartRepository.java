package com.shopflow.repository;

import com.shopflow.entity.Cart;
import com.shopflow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    // Charge le panier avec ses items et variantes — sans JOIN FETCH sur les images (MultipleBagFetchException)
    @Query("SELECT DISTINCT c FROM Cart c LEFT JOIN FETCH c.items i LEFT JOIN FETCH i.product LEFT JOIN FETCH i.variant WHERE c.customer.id = :customerId")
    Optional<Cart> findByCustomerId(@Param("customerId") Long customerId);

    // Garde la méthode simple pour les vérifications d'existence
    Optional<Cart> findByCustomer(User customer);
}
