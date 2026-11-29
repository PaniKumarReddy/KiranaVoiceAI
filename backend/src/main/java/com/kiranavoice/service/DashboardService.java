package com.kiranavoice.service;

import com.kiranavoice.dto.response.DashboardResponse;
import com.kiranavoice.dto.response.TopProductResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface DashboardService {

    // GET TODAY'S DASHBOARD

    DashboardResponse getTodayDashboard(
            Long shopId
    );

    // GET DASHBOARD BY SELECTED DATE

    DashboardResponse getDashboardByDate(
            Long shopId,
            LocalDate date
    );

    // GET DAILY TOTAL SALES

    BigDecimal getDailySales(
            Long shopId,
            LocalDate date
    );

    // GET DAILY PURCHASE COST

    BigDecimal getDailyPurchaseCost(
            Long shopId,
            LocalDate date
    );

    // GET DAILY GROSS PROFIT

    BigDecimal getDailyGrossProfit(
            Long shopId,
            LocalDate date
    );

    // GET DAILY NET PROFIT

    BigDecimal getDailyNetProfit(
            Long shopId,
            LocalDate date
    );

    // GET DAILY PROFIT MARGIN

    BigDecimal getDailyProfitMargin(
            Long shopId,
            LocalDate date
    );

    // GET DAILY EXPENSES

    BigDecimal getDailyExpenses(
            Long shopId,
            LocalDate date
    );

    // GET DAILY CUSTOMERS SERVED

    long getDailyCustomersServed(
            Long shopId,
            LocalDate date
    );

    // GET DAILY TRANSACTION COUNT

    long getDailyTransactionCount(
            Long shopId,
            LocalDate date
    );

    // GET DAILY PAYMENTS COLLECTED

    BigDecimal getDailyPaymentsCollected(
            Long shopId,
            LocalDate date
    );

    // GET PENDING BALANCE ON SELECTED DATE'S BILLS

    BigDecimal getDailyPendingPayments(
            Long shopId,
            LocalDate date
    );

    // GET TOP SELLING PRODUCTS

    List<TopProductResponse> getTopSellingProducts(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate,
            int limit
    );
}