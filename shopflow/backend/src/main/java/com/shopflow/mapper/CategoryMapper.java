package com.shopflow.mapper;

import com.shopflow.dto.response.CategoryResponse;
import com.shopflow.entity.Category;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(Category category) {
        CategoryResponse r = new CategoryResponse();
        r.setId(category.getId());
        r.setName(category.getName());
        r.setDescription(category.getDescription());
        if (category.getParent() != null) {
            r.setParentId(category.getParent().getId());
            r.setParentName(category.getParent().getName());
        }
        if (category.getChildren() != null && !category.getChildren().isEmpty()) {
            r.setChildren(category.getChildren().stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList()));
        }
        return r;
    }
}
