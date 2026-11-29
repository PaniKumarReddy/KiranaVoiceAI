package com.kiranavoice.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BillItemRequest {

    @NotNull(message = "Product ID is required")
    @Positive
    private Long productId;

    @NotNull(message = "Quantity is required")
    @DecimalMin(
            value = "0.001",
            message = "Quantity must be greater than zero"
    )
    @Digits(integer = 12, fraction = 3)
    private BigDecimal quantity;
}