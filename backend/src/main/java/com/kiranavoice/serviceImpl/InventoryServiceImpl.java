package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.StockUpdateRequest;
import com.kiranavoice.dto.response.InventoryMovementResponse;
import com.kiranavoice.dto.response.ProductResponse;
import com.kiranavoice.entity.Product;
import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.InventoryMovement;
import com.kiranavoice.enums.InventoryMovementType;
import com.kiranavoice.exception.*;
import com.kiranavoice.repository.ProductRepository;
import com.kiranavoice.repository.InventoryMovementRepository;
import com.kiranavoice.repository.TransactionRepository;
import com.kiranavoice.security.SecurityUtils;
import com.kiranavoice.service.InventoryService;
import com.kiranavoice.service.ProductService;
import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class InventoryServiceImpl implements InventoryService {

    private final ProductRepository productRepository;

    private final InventoryMovementRepository
            inventoryMovementRepository;

    private final TransactionRepository
            transactionRepository;

    private final ProductService productService;

    private final SecurityUtils securityUtils;

    // UPDATE PRODUCT STOCK

    @Override
    public InventoryMovementResponse updateStock(
            Long shopId,
            StockUpdateRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                request.getProductId(),
                "product ID"
        );

        // FIXED: Correct product ID and shop ID order

        Product product =
                productRepository
                        .findProductForUpdate(
                                request.getProductId(),
                                shopId
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Product not found"
                                )
                        );

        if (!product.isActive()) {

            throw new BadRequestException(
                    "Product is inactive"
            );
        }

        InventoryMovementType movementType =
                request.getMovementType();

        if (movementType == null) {

            throw new BadRequestException(
                    "Inventory movement type is required"
            );
        }

        BigDecimal quantity =
                request.getQuantity();

        ValidationUtils.validatePositive(
                quantity,
                "Quantity"
        );

        ValidationUtils.validateScale(
                quantity,
                3,
                "Quantity"
        );

        quantity =
                CalculationUtils.quantity(quantity);

        BigDecimal previousStock =
                product.getStockQuantity();

        BigDecimal updatedStock;

        // CALCULATE UPDATED STOCK

        switch (movementType) {

            case PURCHASE ->

                    updatedStock =
                            previousStock.add(quantity);

            case DAMAGED, EXPIRED, SUPPLIER_RETURN ->

                    updatedStock =
                            previousStock.subtract(quantity);

            case ADJUSTMENT ->

                    updatedStock = quantity;

            case SALE ->

                    throw new BadRequestException(
                            "Sales stock deduction must "
                                    + "be performed through billing"
                    );

            case INITIAL_STOCK ->

                    throw new BadRequestException(
                            "Initial stock is recorded "
                                    + "during product creation"
                    );

            case CUSTOMER_RETURN ->

                    throw new BadRequestException(
                            "Customer returns require a "
                                    + "separate return and refund workflow"
                    );

            default ->

                    throw new BadRequestException(
                            "Unsupported inventory movement"
                    );
        }

        // PREVENT NEGATIVE STOCK

        if (updatedStock.signum() < 0) {

            throw new InsufficientStockException(
                    product.getName(),
                    quantity,
                    previousStock
            );
        }

        // VALIDATE PURCHASE PRICE

        BigDecimal suppliedPurchasePrice =
                request.getPurchasePrice();

        if (suppliedPurchasePrice != null) {

            FinancialUtils.validateMoney(
                    suppliedPurchasePrice,
                    "Purchase price"
            );

            if (movementType
                    != InventoryMovementType.PURCHASE) {

                throw new BadRequestException(
                        "Purchase price can only be "
                                + "provided during stock purchases"
                );
            }
        }

        BigDecimal movementPurchasePrice =
                product.getPurchasePrice();

        // WEIGHTED AVERAGE PURCHASE COST

        if (movementType
                == InventoryMovementType.PURCHASE
                && suppliedPurchasePrice != null) {

            movementPurchasePrice =
                    CalculationUtils.money(
                            suppliedPurchasePrice
                    );

            BigDecimal existingStockValue =
                    previousStock.multiply(
                            product.getPurchasePrice()
                    );

            BigDecimal newStockValue =
                    quantity.multiply(
                            movementPurchasePrice
                    );

            BigDecimal averagePurchasePrice =
                    existingStockValue
                            .add(newStockValue)
                            .divide(
                                    updatedStock,
                                    2,
                                    RoundingMode.HALF_UP
                            );

            product.setPurchasePrice(
                    averagePurchasePrice
            );
        }

        product.setStockQuantity(
                CalculationUtils.quantity(
                        updatedStock
                )
        );

        productRepository.save(product);

        // CREATE INVENTORY MOVEMENT RECORD

        InventoryMovement movement =
                new InventoryMovement();

        movement.setShop(shop);
        movement.setProduct(product);
        movement.setMovementType(movementType);

        movement.setQuantity(
                movementType
                        == InventoryMovementType.ADJUSTMENT
                        ? updatedStock
                        .subtract(previousStock)
                        .abs()
                        : quantity
        );

        movement.setUnit(product.getUnit());

        movement.setPreviousStock(previousStock);

        movement.setUpdatedStock(
                product.getStockQuantity()
        );

        movement.setPurchasePrice(
                movementPurchasePrice
        );

        movement.setReferenceNumber(
                ValidationUtils.optionalText(
                        request.getReferenceNumber()
                )
        );

        movement.setReason(
                ValidationUtils.optionalText(
                        request.getReason()
                )
        );

        movement.setVoiceGenerated(
                request.isVoiceGenerated()
        );

        InventoryMovement savedMovement =
                inventoryMovementRepository.save(
                        movement
                );

        return InventoryMapper.toResponse(
                savedMovement
        );
    }

    // GET CURRENT STOCK

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getCurrentStock(
            Long shopId,
            Long productId
    ) {

        Product product =
                findProduct(shopId, productId);

        return product.getStockQuantity();
    }

    // CHECK STOCK AVAILABILITY

    @Override
    @Transactional(readOnly = true)
    public boolean isStockAvailable(
            Long shopId,
            Long productId,
            BigDecimal quantity
    ) {

        ValidationUtils.validatePositive(
                quantity,
                "Quantity"
        );

        Product product =
                findProduct(shopId, productId);

        return product.isActive()
                && product.getStockQuantity()
                .compareTo(quantity) >= 0;
    }

    // GET ALL INVENTORY MOVEMENTS

    @Override
    @Transactional(readOnly = true)
    public List<InventoryMovementResponse>
    getAllMovements(Long shopId) {

        securityUtils.getAuthorizedShop(shopId);

        return mapMovements(
                inventoryMovementRepository
                        .findByShopIdOrderByCreatedAtDesc(
                                shopId
                        )
        );
    }

    // GET PRODUCT MOVEMENT HISTORY

    @Override
    @Transactional(readOnly = true)
    public List<InventoryMovementResponse>
    getProductMovements(
            Long shopId,
            Long productId
    ) {

        findProduct(shopId, productId);

        return mapMovements(
                inventoryMovementRepository
                        .findByShopIdAndProductIdOrderByCreatedAtDesc(
                                shopId,
                                productId
                        )
        );
    }

    // GET MOVEMENTS BY TYPE

    @Override
    @Transactional(readOnly = true)
    public List<InventoryMovementResponse>
    getMovementsByType(
            Long shopId,
            InventoryMovementType movementType
    ) {

        securityUtils.getAuthorizedShop(shopId);

        if (movementType == null) {

            throw new BadRequestException(
                    "Movement type is required"
            );
        }

        return mapMovements(
                inventoryMovementRepository
                        .findByShopIdAndMovementType(
                                shopId,
                                movementType
                        )
        );
    }

    // GET MOVEMENTS BETWEEN DATES

    @Override
    @Transactional(readOnly = true)
    public List<InventoryMovementResponse>
    getMovementsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        LocalDateTime start =
                startDate.atStartOfDay();

        LocalDateTime end =
                endDate.plusDays(1).atStartOfDay();

        return inventoryMovementRepository
                .findByShopIdAndCreatedAtBetween(
                        shopId,
                        start,
                        end
                )
                .stream()
                .filter(movement ->
                        movement.getCreatedAt()
                                .isBefore(end)
                )
                .map(InventoryMapper::toResponse)
                .toList();
    }

    // GET MOVEMENTS BY TRANSACTION

    @Override
    @Transactional(readOnly = true)
    public List<InventoryMovementResponse>
    getMovementsByTransaction(
            Long shopId,
            Long transactionId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        transactionRepository
                .findByIdAndShopId(
                        transactionId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Transaction not found"
                        )
                );

        return mapMovements(
                inventoryMovementRepository
                        .findByShopIdAndTransactionId(
                                shopId,
                                transactionId
                        )
        );
    }

    // GET LOW STOCK PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getLowStockProducts(
            Long shopId
    ) {

        return productService
                .getLowStockProducts(shopId);
    }

    // GET OUT OF STOCK PRODUCTS

    @Override
    @Transactional(readOnly = true)
    public List<ProductResponse> getOutOfStockProducts(
            Long shopId
    ) {

        return productService
                .getOutOfStockProducts(shopId);
    }

    // TOTAL INVENTORY PURCHASE VALUE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalInventoryValue(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        BigDecimal total =
                productRepository
                        .findByShopId(shopId)
                        .stream()
                        .map(product ->
                                product.getStockQuantity()
                                        .multiply(
                                                product.getPurchasePrice()
                                        )
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        return CalculationUtils.money(total);
    }

    // TOTAL INVENTORY SELLING VALUE

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getTotalInventorySellingValue(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        BigDecimal total =
                productRepository
                        .findByShopIdAndActiveTrue(shopId)
                        .stream()
                        .map(product ->
                                product.getStockQuantity()
                                        .multiply(
                                                product.getSellingPrice()
                                        )
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        return CalculationUtils.money(total);
    }

    // FIND AUTHORIZED PRODUCT

    private Product findProduct(
            Long shopId,
            Long productId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        ValidationUtils.validateId(
                productId,
                "product ID"
        );

        return productRepository
                .findByIdAndShopId(
                        productId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found"
                        )
                );
    }

    // MAP INVENTORY MOVEMENTS

    private List<InventoryMovementResponse>
    mapMovements(
            List<InventoryMovement> movements
    ) {

        return movements.stream()
                .map(InventoryMapper::toResponse)
                .toList();
    }
}