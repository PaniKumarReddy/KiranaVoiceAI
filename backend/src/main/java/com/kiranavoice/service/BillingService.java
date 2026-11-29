package com.kiranavoice.service;

import com.kiranavoice.dto.request.BillRequest;
import com.kiranavoice.dto.request.BillItemRequest;
import com.kiranavoice.dto.request.BillConfirmationRequest;

import com.kiranavoice.dto.response.BillResponse;

import com.kiranavoice.enums.PaymentStatus;
import com.kiranavoice.enums.TransactionStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface BillingService {

    // CREATE DRAFT BILL

    BillResponse createBill(
            Long shopId,
            BillRequest request
    );

    // GET BILL BY ID

    BillResponse getBillById(
            Long shopId,
            Long transactionId
    );

    // GET BILL BY INVOICE NUMBER

    BillResponse getBillByInvoiceNumber(
            Long shopId,
            String invoiceNumber
    );

    // GET ALL BILLS

    List<BillResponse> getAllBills(
            Long shopId
    );

    // GET BILLS BY DATE

    List<BillResponse> getBillsByDate(
            Long shopId,
            LocalDate date
    );

    // GET BILLS BETWEEN DATES

    List<BillResponse> getBillsBetweenDates(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate
    );

    // GET BILLS BY CUSTOMER

    List<BillResponse> getBillsByCustomer(
            Long shopId,
            Long customerId
    );

    // GET BILLS BY TRANSACTION STATUS

    List<BillResponse> getBillsByTransactionStatus(
            Long shopId,
            TransactionStatus status
    );

    // GET BILLS BY PAYMENT STATUS

    List<BillResponse> getBillsByPaymentStatus(
            Long shopId,
            PaymentStatus status
    );

    // ADD PRODUCT TO DRAFT BILL

    BillResponse addItem(
            Long shopId,
            Long transactionId,
            BillItemRequest request
    );

    // UPDATE PRODUCT QUANTITY

    BillResponse updateItemQuantity(
            Long shopId,
            Long transactionId,
            Long itemId,
            BigDecimal quantity
    );

    // REMOVE PRODUCT FROM BILL

    BillResponse removeItem(
            Long shopId,
            Long transactionId,
            Long itemId
    );

    // ASSIGN CUSTOMER TO BILL

    BillResponse assignCustomer(
            Long shopId,
            Long transactionId,
            Long customerId
    );

    // APPLY DISCOUNT

    BillResponse applyDiscount(
            Long shopId,
            Long transactionId,
            BigDecimal discount
    );

    // UPDATE BILL NOTES

    BillResponse updateBillNotes(
            Long shopId,
            Long transactionId,
            String notes
    );

    // RECALCULATE DRAFT BILL

    BillResponse recalculateBill(
            Long shopId,
            Long transactionId
    );

    // REQUEST BILL CONFIRMATION

    BillResponse requestConfirmation(
            Long shopId,
            Long transactionId
    );

    // CONFIRM BILL

    BillResponse confirmBill(
            Long shopId,
            BillConfirmationRequest request
    );

    // CANCEL UNCONFIRMED BILL

    BillResponse cancelBill(
            Long shopId,
            Long transactionId,
            String reason
    );
}