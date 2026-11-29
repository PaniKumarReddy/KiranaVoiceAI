package com.kiranavoice.controller.report;

import com.kiranavoice.dto.response.*;
import com.kiranavoice.service.ReportService;

import jakarta.validation.constraints.*;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shops/{shopId}/reports")
@RequiredArgsConstructor
@Validated
public class ReportController {

    private final ReportService reportService;

    // DAILY REPORT

    @GetMapping("/daily")
    public ResponseEntity<ApiResponse<ReportResponse>> getDailyReport(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        LocalDate selectedDate =
                date == null ? LocalDate.now() : date;

        return ResponseEntity.ok(ApiResponse.success(
                "Daily report retrieved successfully",
                reportService.getDailyReport(
                        shopId,
                        selectedDate
                )
        ));
    }

    // WEEKLY REPORT

    @GetMapping("/weekly")
    public ResponseEntity<ApiResponse<ReportResponse>> getWeeklyReport(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        LocalDate selectedDate =
                date == null ? LocalDate.now() : date;

        return ResponseEntity.ok(ApiResponse.success(
                "Weekly report retrieved successfully",
                reportService.getWeeklyReport(
                        shopId,
                        selectedDate
                )
        ));
    }

    // MONTHLY REPORT

    @GetMapping("/monthly")
    public ResponseEntity<ApiResponse<ReportResponse>> getMonthlyReport(
            @PathVariable @Positive Long shopId,
            @RequestParam @Min(1900) @Max(9999) int year,
            @RequestParam @Min(1) @Max(12) int month
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Monthly report retrieved successfully",
                reportService.getMonthlyReport(
                        shopId,
                        year,
                        month
                )
        ));
    }

    // CUSTOM DATE RANGE REPORT

    @GetMapping("/custom")
    public ResponseEntity<ApiResponse<ReportResponse>> getCustomReport(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Custom report retrieved successfully",
                reportService.getCustomReport(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // SALES SUMMARY

    @GetMapping("/sales-summary")
    public ResponseEntity<ApiResponse<Map<LocalDate, BigDecimal>>>
    getSalesSummary(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Sales summary retrieved successfully",
                reportService.getSalesSummary(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // PROFIT SUMMARY

    @GetMapping("/profit-summary")
    public ResponseEntity<ApiResponse<Map<LocalDate, BigDecimal>>>
    getProfitSummary(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Profit summary retrieved successfully",
                reportService.getProfitSummary(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // EXPENSE SUMMARY

    @GetMapping("/expense-summary")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>>
    getExpenseSummary(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Expense summary retrieved successfully",
                reportService.getExpenseSummary(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // PAYMENT METHOD SUMMARY

    @GetMapping("/payment-summary")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>>
    getPaymentMethodSummary(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payment method summary retrieved successfully",
                reportService.getPaymentMethodSummary(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // TOP SELLING PRODUCTS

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
            @RequestParam(defaultValue = "10")
            @Min(1) @Max(100) int limit
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Top selling products retrieved successfully",
                reportService.getTopSellingProducts(
                        shopId,
                        startDate,
                        endDate,
                        limit
                )
        ));
    }
}