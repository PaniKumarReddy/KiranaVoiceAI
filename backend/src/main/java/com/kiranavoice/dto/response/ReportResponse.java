package com.kiranavoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {

    private Long shopId;

    private String shopName;

    private LocalDate startDate;

    private LocalDate endDate;

    private long totalTransactions;

    private long totalCustomersServed;

    private BigDecimal totalSales;

    private BigDecimal totalPurchaseCost;

    private BigDecimal grossProfit;

    private BigDecimal grossProfitMargin;

    private BigDecimal totalExpenses;

    private BigDecimal netProfit;

    private BigDecimal netProfitMargin;

    private BigDecimal totalPaymentsCollected;

    private BigDecimal pendingPayments;

    private BigDecimal totalOutstandingBalance;

    private Map<String, BigDecimal> paymentMethodSummary;

    private Map<String, BigDecimal> expenseCategorySummary;

    private Map<LocalDate, BigDecimal> dailySales;

    private Map<LocalDate, BigDecimal> dailyProfit;

    private List<TopProductResponse> topSellingProducts;
}