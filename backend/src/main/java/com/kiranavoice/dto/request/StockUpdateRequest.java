package com.kiranavoice.dto.request;

import com.kiranavoice.enums.InventoryMovementType;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class StockUpdateRequest {

    @NotNull(message = "Product ID is required")
    @Positive
    private Long productId;

    @NotNull(message = "Movement type is required")
    private InventoryMovementType movementType;

    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.001")
    @Digits(integer = 12, fraction = 3)
    private BigDecimal quantity;

    @DecimalMin(value = "0.00")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal purchasePrice;

    @Size(max = 255)
    private String referenceNumber;

    @Size(max = 255)
    private String reason;

    private boolean voiceGenerated = false;
}