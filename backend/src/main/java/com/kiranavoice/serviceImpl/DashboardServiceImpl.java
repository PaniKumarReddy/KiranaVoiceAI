package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.response.*;

import com.kiranavoice.entity.Shop;
import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.TransactionItem;

import com.kiranavoice.enums.ProductUnit;
import com.kiranavoice.enums.TransactionStatus;

import com.kiranavoice.exception.BadRequestException;

import com.kiranavoice.repository.CustomerRepository;
import com.kiranavoice.repository.ProductRepository;
import com.kiranavoice.repository.TransactionRepository;
import com.kiranavoice.repository.ExpenseRepository;
import com.kiranavoice.repository.PaymentRepository;
import com.kiranavoice.repository.KhataEntryRepository;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.DashboardService;
import com.kiranavoice.service.ProductService;

import com.kiranavoice.util.*;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl
        implements DashboardService {

    private final CustomerRepository customerRepository;

    private final ProductRepository productRepository;

    private final TransactionRepository
            transactionRepository;

    private final ExpenseRepository expenseRepository;

    private final PaymentRepository paymentRepository;

    private final KhataEntryRepository
            khataEntryRepository;

    private final ProductService productService;

    private final SecurityUtils securityUtils;

    // GET TODAY DASHBOARD

    @Override
    public DashboardResponse getTodayDashboard(
            Long shopId
    ) {

        return getDashboardByDate(
                shopId,
                LocalDate.now()
        );
    }

    // GET DASHBOARD BY DATE

    @Override
    public DashboardResponse getDashboardByDate(
            Long shopId,
            LocalDate date
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        validateDate(date);

        BigDecimal totalSales =
                getDailySales(shopId, date);

        BigDecimal purchaseCost =
                getDailyPurchaseCost(shopId, date);

        BigDecimal grossProfit =
                CalculationUtils.calculateProfit(
                        totalSales,
                        purchaseCost
                );

        BigDecimal expenses =
                getDailyExpenses(shopId, date);

        BigDecimal netProfit =
                CalculationUtils.calculateNetProfit(
                        grossProfit,
                        expenses
                );

        BigDecimal profitMargin =
                CalculationUtils.calculateMargin(
                        grossProfit,
                        totalSales
                );

        List<ProductResponse> lowStockProducts =
                productService
                        .getLowStockProducts(shopId);

        List<ProductResponse> outOfStockProducts =
                productService
                        .getOutOfStockProducts(shopId);

        List<BillResponse> recentTransactions =
                transactionRepository
                        .findByShopIdAndTransactionDate(
                                shopId,
                                date
                        )
                        .stream()
                        .filter(transaction ->
                                transaction.getTransactionStatus()
                                        == TransactionStatus.CONFIRMED
                        )
                        .sorted(
                                Comparator.comparing(
                                        Transaction::getCreatedAt
                                ).reversed()
                        )
                        .limit(10)
                        .map(BillingMapper::toBillResponse)
                        .toList();

        return DashboardResponse.builder()
                .shopId(shop.getId())
                .shopName(shop.getShopName())
                .date(date)

                .totalCustomers(
                        customerRepository
                                .countByShopIdAndActiveTrue(
                                        shopId
                                )
                )

                .customersServed(
                        getDailyCustomersServed(
                                shopId,
                                date
                        )
                )

                .totalTransactions(
                        getDailyTransactionCount(
                                shopId,
                                date
                        )
                )

                .totalProducts(
                        productRepository
                                .countByShopIdAndActiveTrue(
                                        shopId
                                )
                )

                .lowStockCount(
                        lowStockProducts.size()
                )

                .outOfStockCount(
                        outOfStockProducts.size()
                )

                .totalSales(totalSales)
                .totalPurchaseCost(purchaseCost)
                .grossProfit(grossProfit)
                .profitMargin(profitMargin)
                .totalExpenses(expenses)
                .netProfit(netProfit)

                .paymentsCollected(
                        getDailyPaymentsCollected(
                                shopId,
                                date
                        )
                )

                .pendingPayments(
                        getDailyPendingPayments(
                                shopId,
                                date
                        )
                )

                .totalOutstandingBalance(
                        CalculationUtils.money(
                                khataEntryRepository
                                        .getTotalPendingBalance(
                                                shopId
                                        )
                        )
                )

                .lowStockProducts(lowStockProducts)

                .recentTransactions(recentTransactions)

                .topSellingProducts(
                        getTopSellingProducts(
                                shopId,
                                date,
                                date,
                                5
                        )
                )

                .build();
    }

    // GET DAILY SALES

    @Override
    public BigDecimal getDailySales(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return CalculationUtils.money(
                transactionRepository.getTotalSales(
                        shopId,
                        date,
                        date,
                        TransactionStatus.CONFIRMED
                )
        );
    }

    // GET DAILY PURCHASE COST

    @Override
    public BigDecimal getDailyPurchaseCost(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return CalculationUtils.money(
                transactionRepository
                        .getTotalPurchaseCost(
                                shopId,
                                date,
                                date,
                                TransactionStatus.CONFIRMED
                        )
        );
    }

    // GET DAILY GROSS PROFIT

    @Override
    public BigDecimal getDailyGrossProfit(
            Long shopId,
            LocalDate date
    ) {

        return CalculationUtils.calculateProfit(
                getDailySales(shopId, date),
                getDailyPurchaseCost(shopId, date)
        );
    }

    // GET DAILY NET PROFIT

    @Override
    public BigDecimal getDailyNetProfit(
            Long shopId,
            LocalDate date
    ) {

        return CalculationUtils.calculateNetProfit(
                getDailyGrossProfit(shopId, date),
                getDailyExpenses(shopId, date)
        );
    }

    // GET DAILY PROFIT MARGIN

    @Override
    public BigDecimal getDailyProfitMargin(
            Long shopId,
            LocalDate date
    ) {

        return CalculationUtils.calculateMargin(
                getDailyGrossProfit(shopId, date),
                getDailySales(shopId, date)
        );
    }

    // GET DAILY EXPENSES

    @Override
    public BigDecimal getDailyExpenses(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return CalculationUtils.money(
                expenseRepository
                        .getTotalExpensesByDate(
                                shopId,
                                date
                        )
        );
    }

    // GET DAILY COLLECTED PAYMENTS

    @Override
    public BigDecimal getDailyPaymentsCollected(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return CalculationUtils.money(
                paymentRepository.getTotalPayments(
                        shopId,
                        date.atStartOfDay(),
                        date.plusDays(1).atStartOfDay()
                )
        );
    }

    // GET DAILY PENDING PAYMENTS

    @Override
    public BigDecimal getDailyPendingPayments(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        BigDecimal pending =
                transactionRepository
                        .findByShopIdAndTransactionDate(
                                shopId,
                                date
                        )
                        .stream()
                        .filter(transaction ->
                                transaction.getTransactionStatus()
                                        == TransactionStatus.CONFIRMED
                        )
                        .map(Transaction::getPendingAmount)
                        .map(CalculationUtils::zeroIfNull)
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        return CalculationUtils.money(pending);
    }

    // GET DAILY CUSTOMERS SERVED

    @Override
    public long getDailyCustomersServed(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return countCustomersServed(
                transactionRepository
                        .findByShopIdAndTransactionDate(
                                shopId,
                                date
                        )
        );
    }

    // GET DAILY TRANSACTION COUNT

    @Override
    public long getDailyTransactionCount(
            Long shopId,
            LocalDate date
    ) {

        authorizeDate(shopId, date);

        return transactionRepository
                .countByShopIdAndTransactionDateAndTransactionStatus(
                        shopId,
                        date,
                        TransactionStatus.CONFIRMED
                );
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

        ValidationUtils.validateDateRange(
                startDate,
                endDate
        );

        if (limit <= 0 || limit > 100) {

            throw new BadRequestException(
                    "Product limit must be between 1 and 100"
            );
        }

        List<Transaction> transactions =
                transactionRepository
                        .findByShopIdAndTransactionDateBetween(
                                shopId,
                                startDate,
                                endDate
                        );

        Map<ProductKey, ProductTotals> totals =
                new LinkedHashMap<>();

        for (Transaction transaction : transactions) {

            if (transaction.getTransactionStatus()
                    != TransactionStatus.CONFIRMED) {

                continue;
            }

            BigDecimal remainingDiscount =
                    CalculationUtils.money(
                            transaction.getDiscount()
                    );

            List<TransactionItem> items =
                    transaction.getItems();

            for (int i = 0; i < items.size(); i++) {

                TransactionItem item = items.get(i);

                BigDecimal allocatedDiscount;

                if (i == items.size() - 1) {

                    allocatedDiscount =
                            remainingDiscount;

                } else if (
                        transaction.getSubtotal()
                                .signum() > 0
                ) {

                    allocatedDiscount =
                            transaction.getDiscount()
                                    .multiply(
                                            item.getTotalAmount()
                                    )
                                    .divide(
                                            transaction.getSubtotal(),
                                            2,
                                            java.math.RoundingMode.DOWN
                                    )
                                    .min(remainingDiscount);

                } else {

                    allocatedDiscount =
                            BigDecimal.ZERO;
                }

                remainingDiscount =
                        remainingDiscount.subtract(
                                allocatedDiscount
                        );

                ProductKey key =
                        new ProductKey(
                                item.getProduct().getId(),
                                item.getUnit()
                        );

                ProductTotals productTotals =
                        totals.computeIfAbsent(
                                key,
                                value ->
                                        new ProductTotals(
                                                item.getProduct()
                                                        .getName(),
                                                item.getUnit()
                                        )
                        );

                BigDecimal revenue =
                        item.getTotalAmount()
                                .subtract(
                                        allocatedDiscount
                                );

                BigDecimal profit =
                        revenue.subtract(
                                item.getTotalPurchaseCost()
                        );

                productTotals.quantity =
                        productTotals.quantity.add(
                                item.getQuantity()
                        );

                productTotals.revenue =
                        productTotals.revenue.add(revenue);

                productTotals.profit =
                        productTotals.profit.add(profit);
            }
        }

        return totals.entrySet()
                .stream()
                .map(entry ->
                        TopProductResponse.builder()
                                .productId(
                                        entry.getKey()
                                                .productId()
                                )
                                .productName(
                                        entry.getValue().name
                                )
                                .unit(
                                        entry.getValue().unit
                                )
                                .totalQuantitySold(
                                        CalculationUtils.quantity(
                                                entry.getValue()
                                                        .quantity
                                        )
                                )
                                .totalRevenue(
                                        CalculationUtils.money(
                                                entry.getValue()
                                                        .revenue
                                        )
                                )
                                .totalProfit(
                                        CalculationUtils.money(
                                                entry.getValue()
                                                        .profit
                                        )
                                )
                                .build()
                )
                .sorted(
                        Comparator.comparing(
                                TopProductResponse
                                        ::getTotalRevenue
                        ).reversed()
                )
                .limit(limit)
                .toList();
    }

    // COUNT UNIQUE CUSTOMERS AND WALK-IN BILLS

    private long countCustomersServed(
            List<Transaction> transactions
    ) {

        Set<Long> customerIds =
                new HashSet<>();

        long walkInCustomers = 0;

        for (Transaction transaction : transactions) {

            if (transaction.getTransactionStatus()
                    != TransactionStatus.CONFIRMED) {

                continue;
            }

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

    // AUTHORIZE SHOP AND VALIDATE DATE

    private void authorizeDate(
            Long shopId,
            LocalDate date
    ) {

        securityUtils.getAuthorizedShop(shopId);

        validateDate(date);
    }

    private void validateDate(LocalDate date) {

        if (date == null) {

            throw new BadRequestException(
                    "Dashboard date is required"
            );
        }
    }

    // INTERNAL PRODUCT GROUPING KEY

    private record ProductKey(
            Long productId,
            ProductUnit unit
    ) {
    }

    // INTERNAL PRODUCT TOTALS

    private static class ProductTotals {

        private final String name;

        private final ProductUnit unit;

        private BigDecimal quantity =
                BigDecimal.ZERO;

        private BigDecimal revenue =
                BigDecimal.ZERO;

        private BigDecimal profit =
                BigDecimal.ZERO;

        private ProductTotals(
                String name,
                ProductUnit unit
        ) {

            this.name = name;
            this.unit = unit;
        }
    }
}