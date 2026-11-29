package com.kiranavoice.dto.request;

import com.kiranavoice.enums.ProductUnit;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {

    @Positive
    private Long categoryId;

    @NotBlank(message = "Product name is required")
    @Size(max = 150)
    private String name;

    @Size(max = 100)
    private String brand;

    @Size(max = 255)
    private String description;

    @Size(max = 100)
    private String barcode;

    @NotNull(message = "Purchase price is required")
    @DecimalMin(value = "0.00")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal purchasePrice;

    @NotNull(message = "Selling price is required")
    @DecimalMin(value = "0.01")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal sellingPrice;

    @NotNull(message = "Stock quantity is required")
    @DecimalMin(value = "0.000")
    @Digits(integer = 12, fraction = 3)
    private BigDecimal stockQuantity = BigDecimal.ZERO;

    @NotNull(message = "Low stock threshold is required")
    @DecimalMin(value = "0.000")
    @Digits(integer = 12, fraction = 3)
    private BigDecimal lowStockThreshold =
            BigDecimal.valueOf(5);

    @NotNull(message = "Product unit is required")
    private ProductUnit unit;

    private boolean active = true;
}