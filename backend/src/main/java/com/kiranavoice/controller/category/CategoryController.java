package com.kiranavoice.controller.category;

import com.kiranavoice.dto.request.CategoryRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.CategoryResponse;
import com.kiranavoice.service.CategoryService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/categories")
@RequiredArgsConstructor
@Validated
public class CategoryController {

    private final CategoryService categoryService;

    // CREATE CATEGORY

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryResponse>>
    createCategory(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody CategoryRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Category created successfully",
                                categoryService.createCategory(
                                        shopId,
                                        request
                                )
                        )
                );
    }

    // GET ALL CATEGORIES

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>>
    getAllCategories(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Categories retrieved successfully",
                        categoryService.getAllCategories(
                                shopId
                        )
                )
        );
    }

    // GET ACTIVE CATEGORIES

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>>
    getActiveCategories(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Active categories retrieved successfully",
                        categoryService.getActiveCategories(
                                shopId
                        )
                )
        );
    }

    // GET CATEGORY BY ID

    @GetMapping("/{categoryId}")
    public ResponseEntity<ApiResponse<CategoryResponse>>
    getCategoryById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long categoryId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Category retrieved successfully",
                        categoryService.getCategoryById(
                                shopId,
                                categoryId
                        )
                )
        );
    }

    // UPDATE CATEGORY

    @PutMapping("/{categoryId}")
    public ResponseEntity<ApiResponse<CategoryResponse>>
    updateCategory(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long categoryId,
            @Valid @RequestBody CategoryRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Category updated successfully",
                        categoryService.updateCategory(
                                shopId,
                                categoryId,
                                request
                        )
                )
        );
    }

    // UPDATE CATEGORY STATUS

    @PatchMapping("/{categoryId}/status")
    public ResponseEntity<ApiResponse<CategoryResponse>>
    updateCategoryStatus(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long categoryId,
            @RequestParam boolean active
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Category status updated successfully",
                        categoryService.updateCategoryStatus(
                                shopId,
                                categoryId,
                                active
                        )
                )
        );
    }

    // DELETE CATEGORY

    @DeleteMapping("/{categoryId}")
    public ResponseEntity<ApiResponse<Void>>
    deleteCategory(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long categoryId
    ) {

        categoryService.deleteCategory(
                shopId,
                categoryId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Category deactivated successfully",
                        null
                )
        );
    }
}