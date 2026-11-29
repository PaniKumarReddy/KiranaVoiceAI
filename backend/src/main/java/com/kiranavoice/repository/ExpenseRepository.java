package com.kiranavoice.repository;

import com.kiranavoice.entity.Expense;
import com.kiranavoice.enums.ExpenseCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByShopId(Long shopId);

    Optional<Expense> findByIdAndShopId(
            Long id, Long shopId
    );

    List<Expense> findByShopIdAndExpenseDate(
            Long shopId, LocalDate expenseDate
    );

    List<Expense> findByShopIdAndExpenseDateBetween(
            Long shopId, LocalDate startDate, LocalDate endDate
    );

    List<Expense> findByShopIdAndCategory(
            Long shopId, ExpenseCategory category
    );

    Optional<Expense> findByRequestId(String requestId);

    @Query("""
            SELECT COALESCE(SUM(e.amount), 0)
            FROM Expense e
            WHERE e.shop.id = :shopId
            AND e.expenseDate = :date
            """)
    BigDecimal getTotalExpensesByDate(
            @Param("shopId") Long shopId,
            @Param("date") LocalDate date
    );

    @Query("""
            SELECT COALESCE(SUM(e.amount), 0)
            FROM Expense e
            WHERE e.shop.id = :shopId
            AND e.expenseDate BETWEEN :startDate AND :endDate
            """)
    BigDecimal getTotalExpensesBetweenDates(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}