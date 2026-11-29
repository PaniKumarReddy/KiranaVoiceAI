package com.kiranavoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private Long shopId;

    private String shopName;

    private LocalDate date;

    private long totalCustomers;

    private long customersServed;

    private long totalTransactions;

    private long totalProducts;

    private long lowStockCount;

    private long outOfStockCount;

    private BigDecimal totalSales;

    private BigDecimal totalPurchaseCost;

    private BigDecimal grossProfit;

    private BigDecimal profitMargin;

    private BigDecimal totalExpenses;

    private BigDecimal netProfit;

    private BigDecimal paymentsCollected;

    private BigDecimal pendingPayments;

    private BigDecimal totalOutstandingBalance;

    private List<ProductResponse> lowStockProducts;

    private List<BillResponse> recentTransactions;

    private List<TopProductResponse> topSellingProducts;
}