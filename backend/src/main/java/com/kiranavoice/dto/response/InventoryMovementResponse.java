package com.kiranavoice.dto.response;

import com.kiranavoice.enums.InventoryMovementType;
import com.kiranavoice.enums.ProductUnit;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryMovementResponse {

    private Long id;

    private Long shopId;

    private Long productId;

    private String productName;

    private Long transactionId;

    private InventoryMovementType movementType;

    private BigDecimal quantity;

    private ProductUnit unit;

    private BigDecimal previousStock;

    private BigDecimal updatedStock;

    private BigDecimal purchasePrice;

    private String referenceNumber;

    private String reason;

    private boolean voiceGenerated;

    private LocalDateTime createdAt;
}