package com.shopflow.mapper;

import com.shopflow.dto.response.ProductResponse;
import com.shopflow.dto.response.ProductVariantResponse;
import com.shopflow.entity.Product;
import com.shopflow.entity.ProductVariant;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class ProductMapper {

    private final CategoryMapper categoryMapper;
    private final SellerProfileMapper sellerProfileMapper;

    public ProductMapper(CategoryMapper categoryMapper, SellerProfileMapper sellerProfileMapper) {
        this.categoryMapper = categoryMapper;
        this.sellerProfileMapper = sellerProfileMapper;
    }

    public ProductResponse toResponse(Product product) {
        ProductResponse r = new ProductResponse();
        r.setId(product.getId());
        r.setName(product.getName());
        r.setDescription(product.getDescription());
        r.setPrice(product.getPrice());
        r.setPromoPrice(product.getPromoPrice());
        r.setHasPromo(product.hasPromo());
        r.setDiscountPercent(product.getDiscountPercent());
        r.setStock(product.getStock());
        r.setActive(product.isActive());
        r.setCreatedAt(product.getCreatedAt());
        r.setAverageRating(product.getAverageRating());
        r.setReviewCount(product.getReviewCount());
        r.setSalesCount(product.getSalesCount());
        r.setImages(product.getImages());
        r.setCategories(product.getCategories().stream()
                .map(categoryMapper::toResponse)
                .collect(Collectors.toSet()));
        r.setVariants(product.getVariants().stream()
                .map(this::toVariantResponse)
                .toList());
        if (product.getSeller() != null && product.getSeller().getSellerProfile() != null) {
            r.setSeller(sellerProfileMapper.toResponse(product.getSeller().getSellerProfile()));
        }
        return r;
    }

    public ProductVariantResponse toVariantResponse(ProductVariant variant) {
        ProductVariantResponse r = new ProductVariantResponse();
        r.setId(variant.getId());
        r.setAttribute(variant.getAttribute());
        r.setValue(variant.getValue());
        r.setAdditionalStock(variant.getAdditionalStock());
        r.setPriceDelta(variant.getPriceDelta());
        return r;
    }
}
