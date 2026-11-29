package com.kiranavoice.util;

import com.kiranavoice.entity.Transaction;
import com.kiranavoice.entity.TransactionItem;

import com.kiranavoice.enums.PaymentMethod;
import com.kiranavoice.enums.PaymentStatus;

import com.kiranavoice.exception.BadRequestException;

import java.math.BigDecimal;

public final class FinancialUtils {

    private FinancialUtils() {
    }

    // RECALCULATE BILL

    public static void recalculateBill(
            Transaction transaction
    ) {

        BigDecimal subtotal = BigDecimal.ZERO;

        BigDecimal totalPurchaseCost =
                BigDecimal.ZERO;

        for (TransactionItem item :
                transaction.getItems()) {

            BigDecimal itemTotal =
                    CalculationUtils.multiply(
                            item.getQuantity(),
                            item.getSellingPrice()
                    );

            BigDecimal purchaseCost =
                    CalculationUtils.multiply(
                            item.getQuantity(),
                            item.getPurchasePrice()
                    );

            item.setTotalAmount(itemTotal);

            item.setTotalPurchaseCost(
                    purchaseCost
            );

            item.setProfit(
                    CalculationUtils.calculateProfit(
                            itemTotal,
                            purchaseCost
                    )
            );

            subtotal = subtotal.add(itemTotal);

            totalPurchaseCost =
                    totalPurchaseCost.add(
                            purchaseCost
                    );
        }

        BigDecimal discount =
                CalculationUtils.money(
                        transaction.getDiscount()
                );

        if (discount.signum() < 0
                || discount.compareTo(subtotal) > 0) {

            throw new BadRequestException(
                    "Discount must be between zero "
                            + "and the bill subtotal"
            );
        }

        BigDecimal total =
                CalculationUtils.money(
                        subtotal.subtract(discount)
                );

        transaction.setSubtotal(
                CalculationUtils.money(subtotal)
        );

        transaction.setDiscount(discount);

        transaction.setTotalAmount(total);

        transaction.setTotalPurchaseCost(
                CalculationUtils.money(
                        totalPurchaseCost
                )
        );

        transaction.setGrossProfit(
                CalculationUtils.calculateProfit(
                        total,
                        totalPurchaseCost
                )
        );

        updatePaymentStatus(transaction);
    }

    // UPDATE PAYMENT STATUS

    public static void updatePaymentStatus(
            Transaction transaction
    ) {

        BigDecimal total =
                CalculationUtils.money(
                        transaction.getTotalAmount()
                );

        BigDecimal paid =
                CalculationUtils.money(
                        transaction.getPaidAmount()
                );

        if (paid.signum() < 0
                || paid.compareTo(total) > 0) {

            throw new BadRequestException(
                    "Invalid paid amount"
            );
        }

        BigDecimal pending =
                CalculationUtils.money(
                        total.subtract(paid)
                );

        transaction.setPaidAmount(paid);

        transaction.setPendingAmount(pending);

        if (pending.signum() == 0) {

            transaction.setPaymentStatus(
                    PaymentStatus.PAID
            );

        } else if (paid.signum() == 0) {

            transaction.setPaymentStatus(
                    PaymentStatus.UNPAID
            );

        } else {

            transaction.setPaymentStatus(
                    PaymentStatus.PARTIALLY_PAID
            );
        }
    }

    // VALIDATE COLLECTED PAYMENT METHOD

    public static void validatePaymentMethod(
            PaymentMethod paymentMethod
    ) {

        if (paymentMethod == null) {

            throw new BadRequestException(
                    "Payment method is required"
            );
        }

        if (paymentMethod == PaymentMethod.CREDIT) {

            throw new BadRequestException(
                    "Credit is not a collected payment method"
            );
        }
    }

    // VALIDATE MONEY

    public static void validateMoney(
            BigDecimal amount,
            String fieldName
    ) {

        ValidationUtils.validateNonNegative(
                amount,
                fieldName
        );

        ValidationUtils.validateScale(
                amount,
                2,
                fieldName
        );
    }
}