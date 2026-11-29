package com.kiranavoice.service;

import com.kiranavoice.dto.request.StockUpdateRequest;

import com.kiranavoice.dto.response.InventoryMovementResponse;
import com.kiranavoice.dto.response.ProductResponse;

import com.kiranavoice.enums.InventoryMovementType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface InventoryService {

    // UPDATE PRODUCT STOCK

    InventoryMovementResponse updateStock(
            Long shopId,
            StockUpdateRequest request
    );

    // GET CURRENT PRODUCT STOCK

    BigDecimal getCurrentStock(
            Long shopId,
            Long productId
    );

    // CHECK STOCK AVAILABILITY

    boolean isStockAvailable(
            Long shopId,
            Long productId,
            BigDecimal quantity
    );

    // GET ALL INVENTORY MOVEMENTS

    List<InventoryMovementResponse> getAllMovements(
            Long shopId
    );

    // GET PRODUCT STOCK HISTORY

    List<InventoryMovementResponse> getProductMovements(
            Long shopId,
            Long productId
    );

    // GET MOVEMENTS BY TYPE

    List<InventoryMovementResponse> getMovementsByType(
            Long shopId,
            InventoryMovementType movementType
    );

    // GET MOVEMENTS BETWEEN DATES

    List<InventoryMovementResponse> getMovementsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET MOVEMENTS BY TRANSACTION

    List<InventoryMovementResponse> getMovementsByTransaction(
            Long shopId,
            Long transactionId
    );

    // GET LOW STOCK PRODUCTS

    List<ProductResponse> getLowStockProducts(
            Long shopId
    );

    // GET OUT OF STOCK PRODUCTS

    List<ProductResponse> getOutOfStockProducts(
            Long shopId
    );

    // GET TOTAL INVENTORY PURCHASE VALUE

    BigDecimal getTotalInventoryValue(
            Long shopId
    );

    // GET TOTAL POTENTIAL SELLING VALUE

    BigDecimal getTotalInventorySellingValue(
            Long shopId
    );
}