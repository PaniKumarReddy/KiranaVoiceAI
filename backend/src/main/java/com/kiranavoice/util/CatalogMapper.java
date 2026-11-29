package com.kiranavoice.util;

import com.kiranavoice.entity.Product;
import com.kiranavoice.entity.ProductAlias;
import com.kiranavoice.entity.Customer;

import com.kiranavoice.dto.response.ProductResponse;
import com.kiranavoice.dto.response.ProductAliasResponse;
import com.kiranavoice.dto.response.CustomerResponse;

import java.math.BigDecimal;
import java.util.List;

public final class CatalogMapper {

    private CatalogMapper() {
    }

    // PRODUCT ALIAS MAPPER

    public static ProductAliasResponse toAliasResponse(
            ProductAlias alias
    ) {

        return ProductAliasResponse.builder()
                .id(alias.getId())
                .productId(alias.getProduct().getId())
                .aliasName(alias.getAliasName())
                .language(alias.getLanguage())
                .build();
    }

    // PRODUCT MAPPER

    public static ProductResponse toProductResponse(
            Product product,
            List<ProductAliasResponse> aliases
    ) {

        BigDecimal purchasePrice =
                product.getPurchasePrice();

        BigDecimal sellingPrice =
                product.getSellingPrice();

        BigDecimal profitPerUnit =
                CalculationUtils.calculateProfit(
                        sellingPrice,
                        purchasePrice
                );

        BigDecimal profitMargin =
                CalculationUtils.calculateMargin(
                        profitPerUnit,
                        sellingPrice
                );

        boolean outOfStock =
                product.getStockQuantity().signum() <= 0;

        boolean lowStock =
                product.getStockQuantity().compareTo(
                        product.getLowStockThreshold()
                ) <= 0;

        return ProductResponse.builder()
                .id(product.getId())
                .shopId(product.getShop().getId())

                .categoryId(
                        product.getCategory() == null
                                ? null
                                : product.getCategory().getId()
                )

                .categoryName(
                        product.getCategory() == null
                                ? null
                                : product.getCategory().getName()
                )

                .name(product.getName())
                .brand(product.getBrand())
                .description(product.getDescription())
                .barcode(product.getBarcode())
                .purchasePrice(purchasePrice)
                .sellingPrice(sellingPrice)
                .profitPerUnit(profitPerUnit)
                .profitMargin(profitMargin)
                .stockQuantity(product.getStockQuantity())
                .lowStockThreshold(
                        product.getLowStockThreshold()
                )
                .unit(product.getUnit())
                .lowStock(lowStock)
                .outOfStock(outOfStock)
                .active(product.isActive())
                .aliases(
                        aliases == null
                                ? List.of()
                                : aliases
                )
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    // CUSTOMER MAPPER

    public static CustomerResponse toCustomerResponse(
            Customer customer,
            BigDecimal totalPurchases,
            BigDecimal pendingBalance,
            long totalTransactions
    ) {

        return CustomerResponse.builder()
                .id(customer.getId())
                .shopId(customer.getShop().getId())
                .name(customer.getName())
                .phoneNumber(customer.getPhoneNumber())
                .email(customer.getEmail())
                .address(customer.getAddress())
                .notes(customer.getNotes())
                .totalPurchases(
                        CalculationUtils.money(totalPurchases)
                )
                .pendingBalance(
                        CalculationUtils.money(pendingBalance)
                )
                .totalTransactions(totalTransactions)
                .active(customer.isActive())
                .createdAt(customer.getCreatedAt())
                .updatedAt(customer.getUpdatedAt())
                .build();
    }
}