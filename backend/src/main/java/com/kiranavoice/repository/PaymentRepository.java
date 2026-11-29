package com.kiranavoice.repository;

import com.kiranavoice.entity.Payment;
import com.kiranavoice.enums.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByShopIdOrderByPaymentDateDesc(
            Long shopId
    );

    List<Payment> findByShopIdAndCustomerId(
            Long shopId, Long customerId
    );

    List<Payment> findByShopIdAndTransactionId(
            Long shopId, Long transactionId
    );

    List<Payment> findByShopIdAndPaymentMethod(
            Long shopId, PaymentMethod paymentMethod
    );

    Optional<Payment> findByRequestId(String requestId);

    List<Payment> findByShopIdAndPaymentDateBetween(
            Long shopId,
            LocalDateTime startDate,
            LocalDateTime endDate
    );

    @Query("""
            SELECT COALESCE(SUM(p.amount), 0)
            FROM Payment p
            WHERE p.shop.id = :shopId
            AND p.paymentDate >= :startDate
            AND p.paymentDate < :endDate
            """)
    BigDecimal getTotalPayments(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}