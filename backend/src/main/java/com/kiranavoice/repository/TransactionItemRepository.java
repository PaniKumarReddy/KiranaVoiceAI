package com.kiranavoice.repository;

import com.kiranavoice.entity.TransactionItem;
import com.kiranavoice.enums.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionItemRepository
        extends JpaRepository<TransactionItem, Long> {

    List<TransactionItem> findByTransactionId(
            Long transactionId
    );

    List<TransactionItem> findByTransactionIdAndProductId(
            Long transactionId, Long productId
    );

    List<TransactionItem> findByProductId(Long productId);

    void deleteByTransactionId(Long transactionId);

    @Query("""
            SELECT ti.product.id,
                   ti.productName,
                   ti.unit,
                   SUM(ti.quantity),
                   SUM(ti.totalAmount)
            FROM TransactionItem ti
            WHERE ti.transaction.shop.id = :shopId
            AND ti.transaction.transactionDate
                BETWEEN :startDate AND :endDate
            AND ti.transaction.transactionStatus = :status
            GROUP BY ti.product.id, ti.productName, ti.unit
            ORDER BY SUM(ti.totalAmount) DESC
            """)
    List<Object[]> findTopSellingProducts(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") TransactionStatus status
    );
}