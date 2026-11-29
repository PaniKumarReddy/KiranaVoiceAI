package com.kiranavoice.controller.inventory;

import com.kiranavoice.dto.request.StockUpdateRequest;
import com.kiranavoice.dto.response.*;
import com.kiranavoice.enums.InventoryMovementType;
import com.kiranavoice.service.InventoryService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/inventory")
@RequiredArgsConstructor
@Validated
public class InventoryController {

    private final InventoryService inventoryService;

    // UPDATE PRODUCT STOCK

    @PostMapping("/stock")
    public ResponseEntity<ApiResponse<InventoryMovementResponse>> updateStock(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody StockUpdateRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Stock updated successfully",
                inventoryService.updateStock(shopId, request)
        ));
    }

    // GET CURRENT PRODUCT STOCK

    @GetMapping("/products/{productId}/stock")
    public ResponseEntity<ApiResponse<BigDecimal>> getCurrentStock(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Current stock retrieved successfully",
                inventoryService.getCurrentStock(
                        shopId,
                        productId
                )
        ));
    }

    // CHECK STOCK AVAILABILITY

    @GetMapping("/products/{productId}/availability")
    public ResponseEntity<ApiResponse<Boolean>> isStockAvailable(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId,
            @RequestParam
            @DecimalMin("0.001")
            @Digits(integer = 12, fraction = 3)
            BigDecimal quantity
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Stock availability checked successfully",
                inventoryService.isStockAvailable(
                        shopId,
                        productId,
                        quantity
                )
        ));
    }

    // GET ALL INVENTORY MOVEMENTS

    @GetMapping("/movements")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>>
    getAllMovements(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Inventory movements retrieved successfully",
                inventoryService.getAllMovements(shopId)
        ));
    }

    // GET PRODUCT INVENTORY HISTORY

    @GetMapping("/products/{productId}/movements")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>>
    getProductMovements(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long productId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Product inventory history retrieved successfully",
                inventoryService.getProductMovements(
                        shopId,
                        productId
                )
        ));
    }

    // GET MOVEMENTS BY TYPE

    @GetMapping("/movements/type")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>>
    getMovementsByType(
            @PathVariable @Positive Long shopId,
            @RequestParam InventoryMovementType type
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Inventory movements retrieved successfully",
                inventoryService.getMovementsByType(
                        shopId,
                        type
                )
        ));
    }

    // GET MOVEMENTS BETWEEN DATES

    @GetMapping("/movements/date-range")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>>
    getMovementsBetweenDates(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Inventory movements retrieved successfully",
                inventoryService.getMovementsBetweenDates(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET MOVEMENTS BY TRANSACTION

    @GetMapping("/movements/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>>
    getMovementsByTransaction(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Transaction inventory movements retrieved successfully",
                inventoryService.getMovementsByTransaction(
                        shopId,
                        transactionId
                )
        ));
    }

    // GET LOW STOCK PRODUCTS

    @GetMapping("/low-stock")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getLowStockProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Low stock products retrieved successfully",
                inventoryService.getLowStockProducts(shopId)
        ));
    }

    // GET OUT OF STOCK PRODUCTS

    @GetMapping("/out-of-stock")
    public ResponseEntity<ApiResponse<List<ProductResponse>>>
    getOutOfStockProducts(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Out of stock products retrieved successfully",
                inventoryService.getOutOfStockProducts(shopId)
        ));
    }

    // GET INVENTORY PURCHASE VALUE

    @GetMapping("/purchase-value")
    public ResponseEntity<ApiResponse<BigDecimal>> getTotalInventoryValue(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Inventory purchase value retrieved successfully",
                inventoryService.getTotalInventoryValue(shopId)
        ));
    }

    // GET INVENTORY SELLING VALUE

    @GetMapping("/selling-value")
    public ResponseEntity<ApiResponse<BigDecimal>> getTotalInventorySellingValue(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Inventory selling value retrieved successfully",
                inventoryService.getTotalInventorySellingValue(shopId)
        ));
    }
}