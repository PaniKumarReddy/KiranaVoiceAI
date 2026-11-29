package com.kiranavoice.controller.dashboard;

import com.kiranavoice.dto.response.*;
import com.kiranavoice.service.DashboardService;

import jakarta.validation.constraints.*;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/dashboard")
@RequiredArgsConstructor
@Validated
public class DashboardController {

    private final DashboardService dashboardService;

    // GET TODAY DASHBOARD

    @GetMapping
    public ResponseEntity<ApiResponse<DashboardResponse>> getTodayDashboard(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Dashboard retrieved successfully",
                dashboardService.getTodayDashboard(shopId)
        ));
    }

    // GET DASHBOARD BY DATE

    @GetMapping("/date")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboardByDate(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Dashboard retrieved successfully",
                dashboardService.getDashboardByDate(
                        shopId,
                        date
                )
        ));
    }

    // GET DAILY SALES

    @GetMapping("/sales")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailySales(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily sales retrieved successfully",
                dashboardService.getDailySales(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY PURCHASE COST

    @GetMapping("/purchase-cost")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyPurchaseCost(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily purchase cost retrieved successfully",
                dashboardService.getDailyPurchaseCost(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY GROSS PROFIT

    @GetMapping("/gross-profit")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyGrossProfit(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Gross profit retrieved successfully",
                dashboardService.getDailyGrossProfit(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY NET PROFIT

    @GetMapping("/net-profit")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyNetProfit(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Net profit retrieved successfully",
                dashboardService.getDailyNetProfit(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY PROFIT MARGIN

    @GetMapping("/profit-margin")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyProfitMargin(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profit margin retrieved successfully",
                dashboardService.getDailyProfitMargin(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY EXPENSES

    @GetMapping("/expenses")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyExpenses(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily expenses retrieved successfully",
                dashboardService.getDailyExpenses(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY PAYMENTS COLLECTED

    @GetMapping("/payments-collected")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyPaymentsCollected(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Collected payments retrieved successfully",
                dashboardService.getDailyPaymentsCollected(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY PENDING PAYMENTS

    @GetMapping("/pending-payments")
    public ResponseEntity<ApiResponse<BigDecimal>> getDailyPendingPayments(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Pending payments retrieved successfully",
                dashboardService.getDailyPendingPayments(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY CUSTOMERS SERVED

    @GetMapping("/customers-served")
    public ResponseEntity<ApiResponse<Long>> getDailyCustomersServed(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customers served retrieved successfully",
                dashboardService.getDailyCustomersServed(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET DAILY TRANSACTION COUNT

    @GetMapping("/transaction-count")
    public ResponseEntity<ApiResponse<Long>> getDailyTransactionCount(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Transaction count retrieved successfully",
                dashboardService.getDailyTransactionCount(
                        shopId,
                        selectedDate(date)
                )
        ));
    }

    // GET TOP SELLING PRODUCTS

    @GetMapping("/top-products")
    public ResponseEntity<ApiResponse<List<TopProductResponse>>>
    getTopSellingProducts(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate,
            @RequestParam(defaultValue = "5")
            @Min(1) @Max(100) int limit
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Top selling products retrieved successfully",
                dashboardService.getTopSellingProducts(
                        shopId,
                        startDate,
                        endDate,
                        limit
                )
        ));
    }

    // DEFAULT DATE

    private LocalDate selectedDate(LocalDate date) {

        return date == null
                ? LocalDate.now()
                : date;
    }
}