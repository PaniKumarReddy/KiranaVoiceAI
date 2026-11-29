package com.kiranavoice.controller.product;

import com.kiranavoice.dto.request.ProductRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.ProductResponse;
import com.kiranavoice.service.ProductService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/products")
@RequiredArgsConstructor
@Validated
public class ProductController {

    private final ProductService productService;

    // CREATE PRODUCT

    @PostMapping
    public ResponseEntity<ApiResponse<ProductResponse>>
    createProduct(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody ProductRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Product created successfully",
                                productService.createProduct(
                                        shopId,
                                        request
                                )
                        )
                );
    }

    // GET ALL PRODUCTS

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getAllProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Products retrieved successfully",
                        productService.getAllProducts(shopId)
                )
        );
    }

    // GET ACTIVE PRODUCTS

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getActiveProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Active products retrieved successfully",
                        productService.getActiveProducts(shopId)
                )
        );
    }

    // GET PRODUCT BY ID

    @GetMapping("/{productId}")
    public ResponseEntity<ApiResponse<ProductResponse>>
    getProductById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product retrieved successfully",
                        productService.getProductById(
                                shopId,
                                productId
                        )
                )
        );
    }

    // SEARCH PRODUCTS

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    searchProducts(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String keyword
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product search completed",
                        productService.searchProducts(
                                shopId,
                                keyword
                        )
                )
        );
    }

    // GET PRODUCTS BY CATEGORY

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getProductsByCategory(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long categoryId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Category products retrieved successfully",
                        productService.getProductsByCategory(
                                shopId,
                                categoryId
                        )
                )
        );
    }

    // GET PRODUCTS BY BRAND

    @GetMapping("/brand")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getProductsByBrand(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String brand
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Brand products retrieved successfully",
                        productService.getProductsByBrand(
                                shopId,
                                brand
                        )
                )
        );
    }

    // SEARCH BY BARCODE

    @GetMapping("/barcode")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getProductsByBarcode(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String barcode
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Barcode search completed",
                        productService.getProductsByBarcode(
                                shopId,
                                barcode
                        )
                )
        );
    }

    // LOW STOCK PRODUCTS

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getLowStockProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Low stock products retrieved successfully",
                        productService.getLowStockProducts(
                                shopId
                        )
                )
        );
    }

    // OUT OF STOCK PRODUCTS

    @GetMapping("/out-of-stock")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getOutOfStockProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Out of stock products retrieved successfully",
                        productService.getOutOfStockProducts(
                                shopId
                        )
                )
        );
    }

    // UPDATE PRODUCT

    @PutMapping("/{productId}")
    public ResponseEntity<ApiResponse<ProductResponse>>
    updateProduct(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId,
            @Valid @RequestBody ProductRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product updated successfully",
                        productService.updateProduct(
                                shopId,
                                productId,
                                request
                        )
                )
        );
    }

    // UPDATE PRODUCT STATUS

    @PatchMapping("/{productId}/status")
    public ResponseEntity<ApiResponse<ProductResponse>>
    updateProductStatus(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId,
            @RequestParam boolean active
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product status updated successfully",
                        productService.updateProductStatus(
                                shopId,
                                productId,
                                active
                        )
                )
        );
    }

    // DELETE PRODUCT

    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>>
    deleteProduct(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId
    ) {

        productService.deleteProduct(
                shopId,
                productId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Product deactivated successfully",
                        null
                )
        );
    }
}