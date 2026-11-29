package com.kiranavoice.controller.khata;

import com.kiranavoice.dto.request.KhataPaymentRequest;
import com.kiranavoice.dto.response.*;
import com.kiranavoice.service.KhataService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/khata")
@RequiredArgsConstructor
@Validated
public class KhataController {

    private final KhataService khataService;

    // GET CUSTOMER KHATA

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<KhataResponse>> getCustomerKhata(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customer Khata retrieved successfully",
                khataService.getCustomerKhata(
                        shopId,
                        customerId
                )
        ));
    }

    // GET CUSTOMERS WITH PENDING BALANCES

    @GetMapping("/pending-customers")
    public ResponseEntity<ApiResponse<List<KhataResponse>>> getPendingCustomers(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Pending customers retrieved successfully",
                khataService.getPendingCustomers(shopId)
        ));
    }

    // GET OVERDUE CUSTOMERS

    @GetMapping("/overdue-customers")
    public ResponseEntity<ApiResponse<List<KhataResponse>>> getOverdueCustomers(
            @PathVariable @Positive Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        LocalDate selectedDate =
                date == null ? LocalDate.now() : date;

        return ResponseEntity.ok(ApiResponse.success(
                "Overdue customers retrieved successfully",
                khataService.getOverdueCustomers(
                        shopId,
                        selectedDate
                )
        ));
    }

    // GET UPCOMING DUE PAYMENTS

    @GetMapping("/upcoming")
    public ResponseEntity<ApiResponse<List<KhataResponse>>>
    getUpcomingDuePayments(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Upcoming payments retrieved successfully",
                khataService.getUpcomingDuePayments(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET ALL KHATA ENTRIES

    @GetMapping("/entries")
    public ResponseEntity<ApiResponse<List<KhataEntryResponse>>>
    getAllKhataEntries(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Khata entries retrieved successfully",
                khataService.getAllKhataEntries(shopId)
        ));
    }

    // GET CUSTOMER KHATA HISTORY

    @GetMapping("/customer/{customerId}/history")
    public ResponseEntity<ApiResponse<List<KhataEntryResponse>>>
    getCustomerKhataHistory(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customer Khata history retrieved successfully",
                khataService.getCustomerKhataHistory(
                        shopId,
                        customerId
                )
        ));
    }

    // GET KHATA ENTRIES BY TRANSACTION

    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<List<KhataEntryResponse>>>
    getEntriesByTransaction(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Transaction Khata entries retrieved successfully",
                khataService.getEntriesByTransaction(
                        shopId,
                        transactionId
                )
        ));
    }

    // COLLECT PENDING PAYMENT

    @PostMapping("/collect-payment")
    public ResponseEntity<ApiResponse<PaymentResponse>> collectPendingPayment(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody KhataPaymentRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Pending payment collected successfully",
                khataService.collectPendingPayment(
                        shopId,
                        request
                )
        ));
    }

    // GET CUSTOMER PENDING BALANCE

    @GetMapping("/customer/{customerId}/balance")
    public ResponseEntity<ApiResponse<BigDecimal>> getCustomerPendingBalance(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customer pending balance retrieved successfully",
                khataService.getCustomerPendingBalance(
                        shopId,
                        customerId
                )
        ));
    }

    // GET TOTAL OUTSTANDING BALANCE

    @GetMapping("/total-balance")
    public ResponseEntity<ApiResponse<BigDecimal>> getTotalPendingBalance(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Total pending balance retrieved successfully",
                khataService.getTotalPendingBalance(shopId)
        ));
    }
}