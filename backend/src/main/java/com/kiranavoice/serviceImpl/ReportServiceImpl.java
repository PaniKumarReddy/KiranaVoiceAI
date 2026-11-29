package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.response.ReportResponse;
import com.kiranavoice.dto.response.TopProductResponse;

import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.Payment;
import com.kiranavoice.entity.Expense;

import com.kiranavoice.enums.TransactionStatus;
import com.kiranavoice.enums.PaymentMethod;

import com.kiranavoice.exception.BadRequestException;

import com.kiranavoice.repository.TransactionRepository;
import com.kiranavoice.repository.ExpenseRepository;
import com.kiranavoice.repository.PaymentRepository;
import com.kiranavoice.repository.KhataEntryRepository;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.ReportService;
import com.kiranavoice.service.DashboardService;
import com.kiranavoice.service.ExpenseService;

import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.DayOfWeek;

import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;

import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportServiceImpl
        implements ReportService {

    private final TransactionRepository
            transactionRepository;

    private final ExpenseRepository expenseRepository;

    private final PaymentRepository paymentRepository;

    private final KhataEntryRepository
            khataEntryRepository;

    private final DashboardService dashboardService;

    private final ExpenseService expenseService;

    private final SecurityUtils securityUtils;

    // GET DAILY REPORT

    @Override
    public ReportResponse getDailyReport(
            Long shopId,
            LocalDate date
    ) {

        return getCustomReport(
                shopId,
                date,
                date
        );
    }

    // GET WEEKLY REPORT

    @Override
    public ReportResponse getWeeklyReport(
            Long shopId,
            LocalDate date
    ) {

        if (date == null) {

            throw new BadRequestException(
                    "Report date is required"
            );
        }

        LocalDate startDate =
                date.with(
                        TemporalAdjusters
                                .previousOrSame(
                                        DayOfWeek.MONDAY
                                )
                );

        LocalDate endDate =
                startDate.plusDays(6);

        return getCustomReport(
                shopId,
                startDate,
                endDate
        );
    }

    // GET MONTHLY REPORT

    @Override
    public ReportResponse getMonthlyReport(
            Long shopId,
            int year,
            int month
    ) {

        if (month < 1 || month > 12) {

            throw new BadRequestException(
                    "Month must be between 1 and 12"
            );
        }

        if (year < 1900 || year > 9999) {

            throw new BadRequestException(
                    "Invalid report year"
            );
        }

        YearMonth yearMonth =
                YearMonth.of(year, month);

        return getCustomReport(
                shopId,
                yearMonth.atDay(1),
                yearMonth.atEndOfMonth()
        );
    }

    // GET CUSTOM DATE RANGE REPORT

    @Override
    public ReportResponse getCustomReport(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        List<Transaction> transactions =
                getConfirmedTransactions(
                        shopId,
                        startDate,
                        endDate
                );

        BigDecimal totalSales =
                transactions.stream()
                        .map(Transaction::getTotalAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalPurchaseCost =
                transactions.stream()
                        .map(
                                Transaction
                                        ::getTotalPurchaseCost
                        )
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal grossProfit =
                CalculationUtils.calculateProfit(
                        totalSales,
                        totalPurchaseCost
                );

        BigDecimal totalExpenses =
                CalculationUtils.money(
                        expenseRepository
                                .getTotalExpensesBetweenDates(
                                        shopId,
                                        startDate,
                                        endDate
                                )
                );

        BigDecimal netProfit =
                CalculationUtils.calculateNetProfit(
                        grossProfit,
                        totalExpenses
                );

        BigDecimal totalPaymentsCollected =
                CalculationUtils.money(
                        paymentRepository.getTotalPayments(
                                shopId,
                                startDate.atStartOfDay(),
                                endDate.plusDays(1)
                                        .atStartOfDay()
                        )
                );

        BigDecimal pendingPayments =
                transactions.stream()
                        .map(Transaction::getPendingAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalOutstandingBalance =
                CalculationUtils.money(
                        khataEntryRepository
                                .getTotalPendingBalance(
                                        shopId
                                )
                );

        return ReportResponse.builder()
                .shopId(shop.getId())
                .shopName(shop.getShopName())
                .startDate(startDate)
                .endDate(endDate)

                .totalTransactions(
                        transactions.size()
                )

                .totalCustomersServed(
                        countCustomersServed(
                                transactions
                        )
                )

                .totalSales(
                        CalculationUtils.money(totalSales)
                )

                .totalPurchaseCost(
                        CalculationUtils.money(
                                totalPurchaseCost
                        )
                )

                .grossProfit(grossProfit)

                .grossProfitMargin(
                        CalculationUtils.calculateMargin(
                                grossProfit,
                                totalSales
                        )
                )

                .totalExpenses(totalExpenses)

                .netProfit(netProfit)

                .netProfitMargin(
                        CalculationUtils.calculateMargin(
                                netProfit,
                                totalSales
                        )
                )

                .totalPaymentsCollected(
                        totalPaymentsCollected
                )

                .pendingPayments(
                        CalculationUtils.money(
                                pendingPayments
                        )
                )

                .totalOutstandingBalance(
                        totalOutstandingBalance
                )

                .paymentMethodSummary(
                        getPaymentMethodSummary(
                                shopId,
                                startDate,
                                endDate
                        )
                )

                .expenseCategorySummary(
                        getExpenseSummary(
                                shopId,
                                startDate,
                                endDate
                        )
                )

                .dailySales(
                        getSalesSummary(
                                shopId,
                                startDate,
                                endDate
                        )
                )

                .dailyProfit(
                        getProfitSummary(
                                shopId,
                                startDate,
                                endDate
                        )
                )

                .topSellingProducts(
                        getTopSellingProducts(
                                shopId,
                                startDate,
                                endDate,
                                10
                        )
                )

                .build();
    }

    // GET DAILY SALES SUMMARY

    @Override
    public Map<LocalDate, BigDecimal> getSalesSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        Map<LocalDate, BigDecimal> summary =
                initializeDateSummary(
                        startDate,
                        endDate
                );

        List<Transaction> transactions =
                getConfirmedTransactions(
                        shopId,
                        startDate,
                        endDate
                );

        for (Transaction transaction : transactions) {

            summary.merge(
                    transaction.getTransactionDate(),
                    CalculationUtils.money(
                            transaction.getTotalAmount()
                    ),
                    BigDecimal::add
            );
        }

        return summary;
    }

    // GET DAILY NET PROFIT SUMMARY

    @Override
    public Map<LocalDate, BigDecimal> getProfitSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        Map<LocalDate, BigDecimal> summary =
                initializeDateSummary(
                        startDate,
                        endDate
                );

        List<Transaction> transactions =
                getConfirmedTransactions(
                        shopId,
                        startDate,
                        endDate
                );

        for (Transaction transaction : transactions) {

            BigDecimal grossProfit =
                    CalculationUtils.calculateProfit(
                            transaction.getTotalAmount(),
                            transaction.getTotalPurchaseCost()
                    );

            summary.merge(
                    transaction.getTransactionDate(),
                    grossProfit,
                    BigDecimal::add
            );
        }

        List<Expense> expenses =
                expenseRepository
                        .findByShopIdAndExpenseDateBetween(
                                shopId,
                                startDate,
                                endDate
                        );

        for (Expense expense : expenses) {

            summary.merge(
                    expense.getExpenseDate(),
                    CalculationUtils.money(
                            expense.getAmount()
                    ).negate(),
                    BigDecimal::add
            );
        }

        return summary;
    }

    // GET EXPENSE SUMMARY

    @Override
    public Map<String, BigDecimal> getExpenseSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        return expenseService
                .getExpenseCategorySummary(
                        shopId,
                        startDate,
                        endDate
                );
    }

    // GET PAYMENT METHOD SUMMARY

    @Override
    public Map<String, BigDecimal>
    getPaymentMethodSummary(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        Map<String, BigDecimal> summary =
                new LinkedHashMap<>();

        for (PaymentMethod method :
                PaymentMethod.values()) {

            if (method != PaymentMethod.CREDIT) {

                summary.put(
                        method.name(),
                        CalculationUtils.money(
                                BigDecimal.ZERO
                        )
                );
            }
        }

        LocalDateTime start =
                startDate.atStartOfDay();

        LocalDateTime end =
                endDate.plusDays(1).atStartOfDay();

        List<Payment> payments =
                paymentRepository
                        .findByShopIdAndPaymentDateBetween(
                                shopId,
                                start,
                                end
                        );

        for (Payment payment : payments) {

            if (!payment.getPaymentDate()
                    .isBefore(end)) {

                continue;
            }

            if (payment.getPaymentMethod()
                    == PaymentMethod.CREDIT) {

                continue;
            }

            summary.merge(
                    payment.getPaymentMethod().name(),
                    CalculationUtils.money(
                            payment.getAmount()
                    ),
                    BigDecimal::add
            );
        }

        return summary;
    }

    // GET TOP SELLING PRODUCTS

    @Override
    public List<TopProductResponse> getTopSellingProducts(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate,
            int limit
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateReportRange(
                startDate,
                endDate
        );

        return dashboardService
                .getTopSellingProducts(
                        shopId,
                        startDate,
                        endDate,
                        limit
                );
    }

    // GET CONFIRMED TRANSACTIONS

    private List<Transaction> getConfirmedTransactions(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    ) {

        return transactionRepository
                .findByShopIdAndTransactionDateBetween(
                        shopId,
                        startDate,
                        endDate
                )
                .stream()
                .filter(transaction ->
                        transaction.getTransactionStatus()
                                == TransactionStatus.CONFIRMED
                )
                .toList();
    }

    // INITIALIZE DATE SUMMARY

    private Map<LocalDate, BigDecimal>
    initializeDateSummary(
            LocalDate startDate,
            LocalDate endDate
    ) {

        Map<LocalDate, BigDecimal> summary =
                new LinkedHashMap<>();

        LocalDate date = startDate;

        while (!date.isAfter(endDate)) {

            summary.put(
                    date,
                    CalculationUtils.money(
                            BigDecimal.ZERO
                    )
            );

            date = date.plusDays(1);
        }

        return summary;
    }

    // COUNT CUSTOMERS SERVED

    private long countCustomersServed(
            List<Transaction> transactions
    ) {

        Set<Long> customerIds =
                new HashSet<>();

        long walkInCustomers = 0;

        for (Transaction transaction : transactions) {

            if (transaction.getCustomer() == null) {

                walkInCustomers++;

            } else {

                customerIds.add(
                        transaction.getCustomer().getId()
                );
            }
        }

        return customerIds.size() + walkInCustomers;
    }

    // VALIDATE REPORT DATE RANGE

    private void validateReportRange(
            LocalDate startDate,
            LocalDate endDate
    ) {

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        long days =
                ChronoUnit.DAYS.between(
                        startDate,
                        endDate
                );

        if (days > 365) {

            throw new BadRequestException(
                    "Report date range cannot "
                            + "exceed 366 days"
            );
        }
    }
}