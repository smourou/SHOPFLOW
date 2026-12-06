package com.shopflow.mapper;

import com.shopflow.dto.response.ReviewResponse;
import com.shopflow.entity.Review;
import org.springframework.stereotype.Component;

@Component
public class ReviewMapper {

    public ReviewResponse toResponse(Review review) {
        ReviewResponse r = new ReviewResponse();
        r.setId(review.getId());
        r.setProductId(review.getProduct().getId());
        r.setProductName(review.getProduct().getName());
        r.setCustomerId(review.getCustomer().getId());
        r.setCustomerName(review.getCustomer().getFirstName() + " " + review.getCustomer().getLastName());
        r.setRating(review.getRating());
        r.setComment(review.getComment());
        r.setCreatedAt(review.getCreatedAt());
        r.setApproved(review.isApproved());
        return r;
    }
}
