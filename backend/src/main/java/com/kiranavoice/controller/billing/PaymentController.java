package com.kiranavoice.controller.billing;

import com.kiranavoice.dto.request.PaymentRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.PaymentResponse;
import com.kiranavoice.enums.PaymentMethod;
import com.kiranavoice.service.PaymentService;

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
@RequestMapping("/api/shops/{shopId}/payments")
@RequiredArgsConstructor
@Validated
public class PaymentController {

    private final PaymentService paymentService;

    // RECORD PAYMENT

    @PostMapping
    public ResponseEntity<ApiResponse<PaymentResponse>> recordPayment(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody PaymentRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payment recorded successfully",
                paymentService.recordPayment(shopId, request)
        ));
    }

    // GET ALL PAYMENTS

    @GetMapping
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getAllPayments(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payments retrieved successfully",
                paymentService.getAllPayments(shopId)
        ));
    }

    // GET PAYMENT BY ID

    @GetMapping("/{paymentId}")
    public ResponseEntity<ApiResponse<PaymentResponse>> getPaymentById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long paymentId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payment retrieved successfully",
                paymentService.getPaymentById(
                        shopId,
                        paymentId
                )
        ));
    }

    // GET PAYMENTS BY TRANSACTION

    @GetMapping("/transaction/{transactionId}")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>>
    getPaymentsByTransaction(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Transaction payments retrieved successfully",
                paymentService.getPaymentsByTransaction(
                        shopId,
                        transactionId
                )
        ));
    }

    // GET CUSTOMER PAYMENTS

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>>
    getPaymentsByCustomer(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customer payments retrieved successfully",
                paymentService.getPaymentsByCustomer(
                        shopId,
                        customerId
                )
        ));
    }

    // GET PAYMENTS BY METHOD

    @GetMapping("/method")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>>
    getPaymentsByMethod(
            @PathVariable @Positive Long shopId,
            @RequestParam PaymentMethod method
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payments retrieved successfully",
                paymentService.getPaymentsByMethod(
                        shopId,
                        method
                )
        ));
    }

    // GET PAYMENTS BY DATE

    @GetMapping("/date")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPaymentsByDate(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily payments retrieved successfully",
                paymentService.getPaymentsByDate(
                        shopId,
                        date
                )
        ));
    }

    // GET PAYMENTS BETWEEN DATES

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>>
    getPaymentsBetweenDates(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Payments retrieved successfully",
                paymentService.getPaymentsBetweenDates(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET TOTAL PAYMENTS COLLECTED

    @GetMapping("/total")
    public ResponseEntity<ApiResponse<BigDecimal>> getTotalPaymentsCollected(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Total payments retrieved successfully",
                paymentService.getTotalPaymentsCollected(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }
}