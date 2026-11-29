package com.kiranavoice.service;

import com.kiranavoice.dto.request.ExpenseRequest;
import com.kiranavoice.dto.response.ExpenseResponse;

import com.kiranavoice.enums.ExpenseCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface ExpenseService {

    // CREATE EXPENSE

    ExpenseResponse createExpense(
            Long shopId,
            ExpenseRequest request
    );

    // GET ALL EXPENSES

    List<ExpenseResponse> getAllExpenses(
            Long shopId
    );

    // GET EXPENSE BY ID

    ExpenseResponse getExpenseById(
            Long shopId,
            Long expenseId
    );

    // UPDATE EXPENSE

    ExpenseResponse updateExpense(
            Long shopId,
            Long expenseId,
            ExpenseRequest request
    );

    // DELETE EXPENSE

    void deleteExpense(
            Long shopId,
            Long expenseId
    );

    // GET EXPENSES BY DATE

    List<ExpenseResponse> getExpensesByDate(
            Long shopId,
            LocalDate date
    );

    // GET EXPENSES BETWEEN DATES

    List<ExpenseResponse> getExpensesBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET EXPENSES BY CATEGORY

    List<ExpenseResponse> getExpensesByCategory(
            Long shopId,
            ExpenseCategory category
    );

    // GET TOTAL EXPENSES BY DATE

    BigDecimal getTotalExpensesByDate(
            Long shopId,
            LocalDate date
    );

    // GET TOTAL EXPENSES BETWEEN DATES

    BigDecimal getTotalExpensesBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET CATEGORY-WISE EXPENSE SUMMARY

    Map<String, BigDecimal> getExpenseCategorySummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );
}