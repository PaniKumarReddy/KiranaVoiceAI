package com.kiranavoice.repository;

import com.kiranavoice.entity.InventoryMovement;
import com.kiranavoice.enums.InventoryMovementType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InventoryMovementRepository
        extends JpaRepository<InventoryMovement, Long> {

    List<InventoryMovement> findByShopIdOrderByCreatedAtDesc(
            Long shopId
    );

    List<InventoryMovement> findByShopIdAndProductIdOrderByCreatedAtDesc(
            Long shopId, Long productId
    );

    List<InventoryMovement> findByShopIdAndMovementType(
            Long shopId, InventoryMovementType movementType
    );

    List<InventoryMovement> findByShopIdAndCreatedAtBetween(
            Long shopId,
            LocalDateTime startDate,
            LocalDateTime endDate
    );

    List<InventoryMovement> findByShopIdAndTransactionId(
            Long shopId, Long transactionId
    );
}