package com.shopflow.mapper;

import com.shopflow.dto.response.OrderItemResponse;
import com.shopflow.dto.response.OrderResponse;
import com.shopflow.entity.Order;
import com.shopflow.entity.OrderItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class OrderMapper {

    public OrderResponse toResponse(Order order) {
        OrderResponse r = new OrderResponse();
        r.setId(order.getId());
        r.setOrderNumber(order.getOrderNumber());
        r.setStatus(order.getStatus());
        r.setShippingStreet(order.getShippingStreet());
        r.setShippingCity(order.getShippingCity());
        r.setShippingPostalCode(order.getShippingPostalCode());
        r.setShippingCountry(order.getShippingCountry());
        r.setSubtotal(order.getSubtotal());
        r.setShippingFee(order.getShippingFee());
        r.setDiscountAmount(order.getDiscountAmount());
        r.setTotalAmount(order.getTotalAmount());
        r.setCouponCode(order.getCouponCode());
        r.setCreatedAt(order.getCreatedAt());
        r.setItems(order.getItems().stream().map(this::toItemResponse).toList());
        if (order.getCustomer() != null) {
            r.setCustomerEmail(order.getCustomer().getEmail());
            r.setCustomerName(order.getCustomer().getFirstName() + " " + order.getCustomer().getLastName());
        }
        return r;
    }

    public OrderItemResponse toItemResponse(OrderItem item) {
        OrderItemResponse r = new OrderItemResponse();
        r.setId(item.getId());
        r.setProductId(item.getProduct().getId());
        r.setProductName(item.getProduct().getName());
        r.setProductImage(item.getProduct().getImages().isEmpty() ? null : item.getProduct().getImages().get(0));
        r.setQuantity(item.getQuantity());
        r.setUnitPrice(item.getUnitPrice());
        r.setLineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        if (item.getVariant() != null) {
            r.setVariantId(item.getVariant().getId());
            r.setVariantAttribute(item.getVariant().getAttribute());
            r.setVariantValue(item.getVariant().getValue());
        }
        return r;
    }
}
