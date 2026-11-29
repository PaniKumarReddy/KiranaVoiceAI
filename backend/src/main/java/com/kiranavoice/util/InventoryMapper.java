package com.kiranavoice.util;

import com.kiranavoice.entity.InventoryMovement;
import com.kiranavoice.dto.response.InventoryMovementResponse;

public final class InventoryMapper {

    private InventoryMapper() {
    }

    public static InventoryMovementResponse toResponse(
            InventoryMovement movement
    ) {

        return InventoryMovementResponse.builder()
                .id(movement.getId())
                .shopId(movement.getShop().getId())
                .productId(movement.getProduct().getId())
                .productName(movement.getProduct().getName())

                .transactionId(
                        movement.getTransaction() == null
                                ? null
                                : movement.getTransaction().getId()
                )

                .movementType(movement.getMovementType())
                .quantity(movement.getQuantity())
                .unit(movement.getUnit())
                .previousStock(movement.getPreviousStock())
                .updatedStock(movement.getUpdatedStock())
                .purchasePrice(movement.getPurchasePrice())
                .referenceNumber(movement.getReferenceNumber())
                .reason(movement.getReason())
                .voiceGenerated(movement.isVoiceGenerated())
                .createdAt(movement.getCreatedAt())
                .build();
    }
}