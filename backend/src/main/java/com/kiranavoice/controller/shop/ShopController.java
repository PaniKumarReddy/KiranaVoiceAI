package com.kiranavoice.controller.shop;

import com.kiranavoice.dto.request.ShopRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.ShopResponse;
import com.kiranavoice.service.ShopService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shops")
@RequiredArgsConstructor
@Validated
public class ShopController {

    private final ShopService shopService;

    // CREATE SHOP

    @PostMapping
    public ResponseEntity<ApiResponse<ShopResponse>> createShop(
            @Valid @RequestBody ShopRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Shop created successfully",
                                shopService.createShop(request)
                        )
                );
    }

    // GET ALL MY SHOPS

    @GetMapping
    public ResponseEntity<ApiResponse<List<ShopResponse>>>
    getMyShops() {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Shops retrieved successfully",
                        shopService.getMyShops()
                )
        );
    }

    // GET DEFAULT SHOP

    @GetMapping("/default")
    public ResponseEntity<ApiResponse<ShopResponse>>
    getDefaultShop() {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Default shop retrieved successfully",
                        shopService.getDefaultShop()
                )
        );
    }

    // GET SHOP BY ID

    @GetMapping("/{shopId}")
    public ResponseEntity<ApiResponse<ShopResponse>>
    getShopById(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Shop details retrieved successfully",
                        shopService.getShopById(shopId)
                )
        );
    }

    // UPDATE SHOP

    @PutMapping("/{shopId}")
    public ResponseEntity<ApiResponse<ShopResponse>>
    updateShop(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody ShopRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Shop updated successfully",
                        shopService.updateShop(
                                shopId,
                                request
                        )
                )
        );
    }

    // DEACTIVATE SHOP

    @DeleteMapping("/{shopId}")
    public ResponseEntity<ApiResponse<Void>>
    deactivateShop(
            @PathVariable @Positive Long shopId
    ) {

        shopService.deactivateShop(shopId);

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Shop deactivated successfully",
                        null
                )
        );
    }
}