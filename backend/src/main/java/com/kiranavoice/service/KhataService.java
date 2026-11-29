package com.kiranavoice.service;

import com.kiranavoice.dto.request.KhataPaymentRequest;

import com.kiranavoice.dto.response.KhataResponse;
import com.kiranavoice.dto.response.KhataEntryResponse;
import com.kiranavoice.dto.response.PaymentResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface KhataService {

    // GET CUSTOMER KHATA

    KhataResponse getCustomerKhata(
            Long shopId,
            Long customerId
    );

    // GET ALL CUSTOMERS WITH PENDING BALANCE

    List<KhataResponse> getPendingCustomers(
            Long shopId
    );

    // GET ALL KHATA ENTRIES

    List<KhataEntryResponse> getAllKhataEntries(
            Long shopId
    );

    // GET CUSTOMER KHATA HISTORY

    List<KhataEntryResponse> getCustomerKhataHistory(
            Long shopId,
            Long customerId
    );

    // COLLECT PENDING PAYMENT

    PaymentResponse collectPendingPayment(
            Long shopId,
            KhataPaymentRequest request
    );

    // GET CUSTOMER PENDING BALANCE

    BigDecimal getCustomerPendingBalance(
            Long shopId,
            Long customerId
    );

    // GET TOTAL SHOP OUTSTANDING BALANCE

    BigDecimal getTotalPendingBalance(
            Long shopId
    );

    // GET OVERDUE CUSTOMERS

    List<KhataResponse> getOverdueCustomers(
            Long shopId,
            LocalDate date
    );

    // GET UPCOMING DUE PAYMENTS

    List<KhataResponse> getUpcomingDuePayments(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET KHATA ENTRIES BY TRANSACTION

    List<KhataEntryResponse> getEntriesByTransaction(
            Long shopId,
            Long transactionId
    );
}