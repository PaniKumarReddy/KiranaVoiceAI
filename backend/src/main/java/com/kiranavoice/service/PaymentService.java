package com.kiranavoice.service;

import com.kiranavoice.dto.request.PaymentRequest;
import com.kiranavoice.dto.response.PaymentResponse;

import com.kiranavoice.enums.PaymentMethod;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface PaymentService {

    // RECORD PAYMENT

    PaymentResponse recordPayment(
            Long shopId,
            PaymentRequest request
    );

    // GET PAYMENT BY ID

    PaymentResponse getPaymentById(
            Long shopId,
            Long paymentId
    );

    // GET ALL PAYMENTS

    List<PaymentResponse> getAllPayments(
            Long shopId
    );

    // GET PAYMENTS BY TRANSACTION

    List<PaymentResponse> getPaymentsByTransaction(
            Long shopId,
            Long transactionId
    );

    // GET PAYMENTS BY CUSTOMER

    List<PaymentResponse> getPaymentsByCustomer(
            Long shopId,
            Long customerId
    );

    // GET PAYMENTS BY METHOD

    List<PaymentResponse> getPaymentsByMethod(
            Long shopId,
            PaymentMethod paymentMethod
    );

    // GET PAYMENTS BY DATE

    List<PaymentResponse> getPaymentsByDate(
            Long shopId,
            LocalDate date
    );

    // GET PAYMENTS BETWEEN DATES

    List<PaymentResponse> getPaymentsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET TOTAL COLLECTED AMOUNT

    BigDecimal getTotalPaymentsCollected(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );
}