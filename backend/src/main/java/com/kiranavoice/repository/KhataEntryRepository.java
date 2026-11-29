package com.kiranavoice.repository;

import com.kiranavoice.entity.KhataEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface KhataEntryRepository extends JpaRepository<KhataEntry, Long> {

    List<KhataEntry> findByShopIdOrderByCreatedAtDesc(
            Long shopId
    );

    List<KhataEntry> findByShopIdAndCustomerIdOrderByCreatedAtDesc(
            Long shopId, Long customerId
    );

    List<KhataEntry> findByShopIdAndDueDateBefore(
            Long shopId, LocalDate date
    );

    List<KhataEntry> findByShopIdAndTransactionId(
            Long shopId, Long transactionId
    );

    @Query("""
            SELECT COALESCE(SUM(k.debitAmount), 0)
                 - COALESCE(SUM(k.creditAmount), 0)
            FROM KhataEntry k
            WHERE k.shop.id = :shopId
            AND k.customer.id = :customerId
            """)
    BigDecimal getCustomerPendingBalance(
            @Param("shopId") Long shopId,
            @Param("customerId") Long customerId
    );

    @Query("""
            SELECT COALESCE(SUM(k.debitAmount), 0)
                 - COALESCE(SUM(k.creditAmount), 0)
            FROM KhataEntry k
            WHERE k.shop.id = :shopId
            """)
    BigDecimal getTotalPendingBalance(
            @Param("shopId") Long shopId
    );
}