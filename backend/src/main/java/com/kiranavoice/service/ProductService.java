package com.kiranavoice.service;

import com.kiranavoice.dto.request.ProductRequest;
import com.kiranavoice.dto.response.ProductResponse;

import java.util.List;

public interface ProductService {

    // CREATE PRODUCT

    ProductResponse createProduct(
            Long shopId,
            ProductRequest request
    );

    // GET ALL PRODUCTS

    List<ProductResponse> getAllProducts(
            Long shopId
    );

    // GET ACTIVE PRODUCTS

    List<ProductResponse> getActiveProducts(
            Long shopId
    );

    // GET PRODUCT BY ID

    ProductResponse getProductById(
            Long shopId,
            Long productId
    );

    // UPDATE PRODUCT

    ProductResponse updateProduct(
            Long shopId,
            Long productId,
            ProductRequest request
    );

    // SEARCH PRODUCTS

    List<ProductResponse> searchProducts(
            Long shopId,
            String keyword
    );

    // GET PRODUCTS BY CATEGORY

    List<ProductResponse> getProductsByCategory(
            Long shopId,
            Long categoryId
    );

    // GET PRODUCTS BY BRAND

    List<ProductResponse> getProductsByBrand(
            Long shopId,
            String brand
    );

    // SEARCH BY BARCODE

    List<ProductResponse> getProductsByBarcode(
            Long shopId,
            String barcode
    );

    // GET LOW STOCK PRODUCTS

    List<ProductResponse> getLowStockProducts(
            Long shopId
    );

    // GET OUT OF STOCK PRODUCTS

    List<ProductResponse> getOutOfStockProducts(
            Long shopId
    );

    // UPDATE PRODUCT STATUS

    ProductResponse updateProductStatus(
            Long shopId,
            Long productId,
            boolean active
    );

    // DELETE OR DEACTIVATE PRODUCT

    void deleteProduct(
            Long shopId,
            Long productId
    );
}