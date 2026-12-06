package com.shopflow.config;

import com.shopflow.entity.*;
import com.shopflow.enums.CouponType;
import com.shopflow.enums.Role;
import com.shopflow.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Component
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SellerProfileRepository sellerProfileRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        log.info("Seeding demo data...");

        // --- Users ---
        userRepository.save(User.builder()
                .email("admin@shopflow.com")
                .password(passwordEncoder.encode("Admin123!"))
                .firstName("Admin")
                .lastName("ShopFlow")
                .role(Role.ADMIN)
                .build());

        User seller = userRepository.save(User.builder()
                .email("seller@shopflow.com")
                .password(passwordEncoder.encode("Seller123!"))
                .firstName("Jean")
                .lastName("Vendeur")
                .role(Role.SELLER)
                .build());

        User customer = userRepository.save(User.builder()
                .email("customer@shopflow.com")
                .password(passwordEncoder.encode("Customer123!"))
                .firstName("Marie")
                .lastName("Dupont")
                .role(Role.CUSTOMER)
                .build());

        // --- Seller Profile ---
        sellerProfileRepository.save(SellerProfile.builder()
                .user(seller)
                .shopName("TechStore Pro")
                .description("Votre boutique high-tech de confiance")
                .build());

        // --- Address ---
        addressRepository.save(Address.builder()
                .user(customer)
                .street("12 Rue de la Paix")
                .city("Paris")
                .postalCode("75001")
                .country("France")
                .principal(true)
                .build());

        // --- Categories ---
        Category electronics = categoryRepository.save(Category.builder()
                .name("Electronics").description("Electronic devices").build());
        Category phones = categoryRepository.save(Category.builder()
                .name("Smartphones").description("Mobile phones").parent(electronics).build());
        Category laptops = categoryRepository.save(Category.builder()
                .name("Laptops").description("Portable computers").parent(electronics).build());
        Category clothing = categoryRepository.save(Category.builder()
                .name("Clothing").description("Fashion items").build());

        // --- Products ---
        productRepository.save(Product.builder()
                .seller(seller)
                .name("iPhone 15 Pro")
                .description("Le dernier iPhone avec puce A17 Pro")
                .price(new BigDecimal("1199.99"))
                .promoPrice(new BigDecimal("999.99"))
                .stock(50)
                .salesCount(120)
                .images(List.of("https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400"))
                .categories(Set.of(phones, electronics))
                .build());

        productRepository.save(Product.builder()
                .seller(seller)
                .name("MacBook Pro M3")
                .description("Laptop professionnel avec puce M3")
                .price(new BigDecimal("2499.99"))
                .stock(20)
                .salesCount(45)
                .images(List.of("https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"))
                .categories(Set.of(laptops, electronics))
                .build());

        Product tshirt = productRepository.save(Product.builder()
                .seller(seller)
                .name("T-Shirt Premium")
                .description("T-shirt en coton bio, disponible en plusieurs tailles")
                .price(new BigDecimal("29.99"))
                .stock(100)
                .salesCount(200)
                .images(List.of("https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"))
                .categories(Set.of(clothing))
                .build());

        // Variantes pour le T-shirt
        tshirt.getVariants().addAll(List.of(
                ProductVariant.builder().product(tshirt).attribute("size").value("S").additionalStock(30).priceDelta(BigDecimal.ZERO).build(),
                ProductVariant.builder().product(tshirt).attribute("size").value("M").additionalStock(40).priceDelta(BigDecimal.ZERO).build(),
                ProductVariant.builder().product(tshirt).attribute("size").value("L").additionalStock(30).priceDelta(new BigDecimal("2.00")).build()
        ));
        // tshirt est deja une entite geree dans la transaction ; inutile de le re-save.

        // --- Coupons ---
        couponRepository.save(Coupon.builder()
                .code("WELCOME10")
                .type(CouponType.PERCENTAGE)
                .value(new BigDecimal("10"))
                .expiresAt(LocalDateTime.now().plusMonths(6))
                .maxUsages(100)
                .build());

        couponRepository.save(Coupon.builder()
                .code("SAVE20")
                .type(CouponType.FIXED_AMOUNT)
                .value(new BigDecimal("20"))
                .expiresAt(LocalDateTime.now().plusMonths(3))
                .build());

        log.info("Demo data seeded successfully!");
        log.info("Admin: admin@shopflow.com / Admin123!");
        log.info("Seller: seller@shopflow.com / Seller123!");
        log.info("Customer: customer@shopflow.com / Customer123!");
    }
}
