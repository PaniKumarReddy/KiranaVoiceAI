package com.kiranavoice.service;

import com.kiranavoice.dto.request.CategoryRequest;
import com.kiranavoice.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {

    // CREATE CATEGORY

    CategoryResponse createCategory(
            Long shopId,
            CategoryRequest request
    );

    // GET ALL CATEGORIES

    List<CategoryResponse> getAllCategories(
            Long shopId
    );

    // GET ACTIVE CATEGORIES

    List<CategoryResponse> getActiveCategories(
            Long shopId
    );

    // GET CATEGORY BY ID

    CategoryResponse getCategoryById(
            Long shopId,
            Long categoryId
    );

    // UPDATE CATEGORY

    CategoryResponse updateCategory(
            Long shopId,
            Long categoryId,
            CategoryRequest request
    );

    // UPDATE CATEGORY STATUS

    CategoryResponse updateCategoryStatus(
            Long shopId,
            Long categoryId,
            boolean active
    );

    // DELETE OR DEACTIVATE CATEGORY

    void deleteCategory(
            Long shopId,
            Long categoryId
    );
}