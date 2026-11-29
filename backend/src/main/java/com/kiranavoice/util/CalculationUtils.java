package com.kiranavoice.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class CalculationUtils {

    private CalculationUtils() {
    }

    public static BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    public static BigDecimal money(BigDecimal value) {
        return zeroIfNull(value)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal quantity(BigDecimal value) {
        return zeroIfNull(value)
                .setScale(3, RoundingMode.HALF_UP);
    }

    public static BigDecimal multiply(
            BigDecimal first,
            BigDecimal second
    ) {
        return money(
                zeroIfNull(first)
                        .multiply(zeroIfNull(second))
        );
    }

    public static BigDecimal calculateProfit(
            BigDecimal sales,
            BigDecimal purchaseCost
    ) {
        return money(
                zeroIfNull(sales)
                        .subtract(zeroIfNull(purchaseCost))
        );
    }

    public static BigDecimal calculateMargin(
            BigDecimal profit,
            BigDecimal sales
    ) {
        if (sales == null || sales.signum() <= 0) {
            return BigDecimal.ZERO.setScale(2);
        }

        return zeroIfNull(profit)
                .multiply(BigDecimal.valueOf(100))
                .divide(sales, 2, RoundingMode.HALF_UP);
    }

    public static BigDecimal calculateNetProfit(
            BigDecimal grossProfit,
            BigDecimal expenses
    ) {
        return money(
                zeroIfNull(grossProfit)
                        .subtract(zeroIfNull(expenses))
        );
    }

    public static BigDecimal calculatePendingAmount(
            BigDecimal total,
            BigDecimal paid
    ) {
        return money(
                zeroIfNull(total)
                        .subtract(zeroIfNull(paid))
        );
    }
}