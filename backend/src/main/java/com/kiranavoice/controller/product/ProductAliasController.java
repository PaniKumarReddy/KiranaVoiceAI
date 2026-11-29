package com.kiranavoice.controller.product;

import com.kiranavoice.dto.request.ProductAliasRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.ProductAliasResponse;
import com.kiranavoice.dto.response.ProductResponse;
import com.kiranavoice.enums.Language;
import com.kiranavoice.service.ProductAliasService;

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
@RequestMapping("/api/shops/{shopId}/product-aliases")
@RequiredArgsConstructor
@Validated
public class ProductAliasController {

    private final ProductAliasService productAliasService;

    // ADD PRODUCT ALIAS

    @PostMapping
    public ResponseEntity<ApiResponse<ProductAliasResponse>>
    addAlias(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody ProductAliasRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Product alias added successfully",
                                productAliasService.addAlias(
                                        shopId,
                                        request
                                )
                        )
                );
    }

    // UPDATE PRODUCT ALIAS

    @PutMapping("/{aliasId}")
    public ResponseEntity<ApiResponse<ProductAliasResponse>>
    updateAlias(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long aliasId,
            @Valid @RequestBody ProductAliasRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product alias updated successfully",
                        productAliasService.updateAlias(
                                shopId,
                                aliasId,
                                request
                        )
                )
        );
    }

    // GET ALL ALIASES FOR PRODUCT

    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ProductAliasResponse>>>
    getProductAliases(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Product aliases retrieved successfully",
                        productAliasService.getProductAliases(
                                shopId,
                                productId
                        )
                )
        );
    }

    // GET ALIASES BY LANGUAGE

    @GetMapping("/product/{productId}/language")
    public ResponseEntity<ApiResponse<List<ProductAliasResponse>>>
    getAliasesByLanguage(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId,
            @RequestParam Language language
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Language aliases retrieved successfully",
                        productAliasService.getAliasesByLanguage(
                                shopId,
                                productId,
                                language
                        )
                )
        );
    }

    // FIND PRODUCT BY SPOKEN NAME

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    findProductsBySpokenName(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String spokenName,
            @RequestParam(defaultValue = "ENGLISH")
            Language language
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Spoken product search completed",
                        productAliasService.findProductsBySpokenName(
                                shopId,
                                spokenName,
                                language
                        )
                )
        );
    }

    // DELETE PRODUCT ALIAS

    @DeleteMapping("/{aliasId}")
    public ResponseEntity<ApiResponse<Void>>
    deleteAlias(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long aliasId
    ) {

        productAliasService.deleteAlias(
                shopId,
                aliasId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Product alias deleted successfully",
                        null
                )
        );
    }
}