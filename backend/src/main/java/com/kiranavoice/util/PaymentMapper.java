package com.kiranavoice.util;

import com.kiranavoice.entity.Payment;
import com.kiranavoice.entity.KhataEntry;

import com.kiranavoice.dto.response.PaymentResponse;
import com.kiranavoice.dto.response.KhataEntryResponse;

import java.math.BigDecimal;

public final class PaymentMapper {

    private PaymentMapper() {
    }

    public static PaymentResponse toPaymentResponse(
            Payment payment
    ) {

        return PaymentResponse.builder()
                .id(payment.getId())
                .requestId(payment.getRequestId())
                .shopId(payment.getShop().getId())

                .transactionId(
                        payment.getTransaction() == null
                                ? null
                                : payment.getTransaction().getId()
                )

                .invoiceNumber(
                        payment.getTransaction() == null
                                ? null
                                : payment.getTransaction()
                                .getInvoiceNumber()
                )

                .customerId(
                        payment.getCustomer() == null
                                ? null
                                : payment.getCustomer().getId()
                )

                .customerName(
                        payment.getCustomer() == null
                                ? "Walk-in Customer"
                                : payment.getCustomer().getName()
                )

                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod())
                .referenceNumber(payment.getReferenceNumber())
                .khataPayment(payment.isKhataPayment())
                .notes(payment.getNotes())
                .paymentDate(payment.getPaymentDate())
                .build();
    }

    public static KhataEntryResponse toKhataEntryResponse(
            KhataEntry entry,
            BigDecimal runningBalance
    ) {

        return KhataEntryResponse.builder()
                .id(entry.getId())
                .customerId(entry.getCustomer().getId())
                .customerName(entry.getCustomer().getName())

                .transactionId(
                        entry.getTransaction() == null
                                ? null
                                : entry.getTransaction().getId()
                )

                .paymentId(
                        entry.getPayment() == null
                                ? null
                                : entry.getPayment().getId()
                )

                .debitAmount(entry.getDebitAmount())
                .creditAmount(entry.getCreditAmount())
                .runningBalance(runningBalance)
                .description(entry.getDescription())
                .dueDate(entry.getDueDate())
                .createdAt(entry.getCreatedAt())
                .build();
    }
}