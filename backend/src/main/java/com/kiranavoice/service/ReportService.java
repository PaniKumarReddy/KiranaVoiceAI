package com.kiranavoice.service;

import com.kiranavoice.dto.response.ReportResponse;
import com.kiranavoice.dto.response.TopProductResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface ReportService {

    // GENERATE DAILY REPORT

    ReportResponse getDailyReport(
            Long shopId,
            LocalDate date
    );

    // GENERATE WEEKLY REPORT

    ReportResponse getWeeklyReport(
            Long shopId,
            LocalDate date
    );

    // GENERATE MONTHLY REPORT

    ReportResponse getMonthlyReport(
            Long shopId,
            int year,
            int month
    );

    // GENERATE CUSTOM DATE RANGE REPORT

    ReportResponse getCustomReport(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET SALES SUMMARY

    Map<LocalDate, BigDecimal> getSalesSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET PROFIT SUMMARY

    Map<LocalDate, BigDecimal> getProfitSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET EXPENSE SUMMARY

    Map<String, BigDecimal> getExpenseSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET PAYMENT METHOD SUMMARY

    Map<String, BigDecimal> getPaymentMethodSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET TOP SELLING PRODUCTS

    List<TopProductResponse> getTopSellingProducts(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate,
            int limit
    );
}