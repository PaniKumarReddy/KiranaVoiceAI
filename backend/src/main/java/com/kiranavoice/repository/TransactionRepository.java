package com.kiranavoice.repository;

import com.kiranavoice.entity.Transaction;
import com.kiranavoice.enums.PaymentStatus;
import com.kiranavoice.enums.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    List<Transaction> findByShopIdOrderByCreatedAtDesc(
            Long shopId
    );

    Optional<Transaction> findByIdAndShopId(
            Long id, Long shopId
    );

    Optional<Transaction> findByShopIdAndInvoiceNumber(
            Long shopId, String invoiceNumber
    );

    Optional<Transaction> findByRequestId(String requestId);

    List<Transaction> findByShopIdAndTransactionDate(
            Long shopId, LocalDate transactionDate
    );

    List<Transaction> findByShopIdAndTransactionDateBetween(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    List<Transaction> findByShopIdAndCustomerIdOrderByCreatedAtDesc(
            Long shopId, Long customerId
    );

    List<Transaction> findByShopIdAndTransactionStatus(
            Long shopId, TransactionStatus transactionStatus
    );

    List<Transaction> findByShopIdAndPaymentStatus(
            Long shopId, PaymentStatus paymentStatus
    );

    long countByShopIdAndTransactionDateAndTransactionStatus(
            Long shopId,
            LocalDate transactionDate,
            TransactionStatus transactionStatus
    );

    @Query("""
            SELECT COALESCE(SUM(t.totalAmount), 0)
            FROM Transaction t
            WHERE t.shop.id = :shopId
            AND t.transactionDate BETWEEN :startDate AND :endDate
            AND t.transactionStatus = :status
            """)
    BigDecimal getTotalSales(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") TransactionStatus status
    );

    @Query("""
            SELECT COALESCE(SUM(t.totalPurchaseCost), 0)
            FROM Transaction t
            WHERE t.shop.id = :shopId
            AND t.transactionDate BETWEEN :startDate AND :endDate
            AND t.transactionStatus = :status
            """)
    BigDecimal getTotalPurchaseCost(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") TransactionStatus status
    );

    @Query("""
            SELECT COALESCE(SUM(t.grossProfit), 0)
            FROM Transaction t
            WHERE t.shop.id = :shopId
            AND t.transactionDate BETWEEN :startDate AND :endDate
            AND t.transactionStatus = :status
            """)
    BigDecimal getTotalGrossProfit(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") TransactionStatus status
    );

    @Query("""
            SELECT COUNT(DISTINCT t.customer.id)
            FROM Transaction t
            WHERE t.shop.id = :shopId
            AND t.transactionDate = :date
            AND t.transactionStatus = :status
            """)
    long countCustomersServed(
            @Param("shopId") Long shopId,
            @Param("date") LocalDate date,
            @Param("status") TransactionStatus status
    );

    @Query("""
            SELECT COALESCE(SUM(t.pendingAmount), 0)
            FROM Transaction t
            WHERE t.shop.id = :shopId
            AND t.transactionStatus = :status
            """)
    BigDecimal getTotalPendingAmount(
            @Param("shopId") Long shopId,
            @Param("status") TransactionStatus status
    );
}