package com.kiranavoice.controller.billing;

import com.kiranavoice.dto.request.*;
import com.kiranavoice.dto.response.*;
import com.kiranavoice.enums.PaymentStatus;
import com.kiranavoice.enums.TransactionStatus;
import com.kiranavoice.service.BillingService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import lombok.RequiredArgsConstructor;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/bills")
@RequiredArgsConstructor
@Validated
public class BillingController {

    private final BillingService billingService;

    // CREATE BILL

    @PostMapping
    public ResponseEntity<ApiResponse<BillResponse>> createBill(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody BillRequest request
    ) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Bill created successfully",
                        billingService.createBill(shopId, request)
                ));
    }

    // GET ALL BILLS

    @GetMapping
    public ResponseEntity<ApiResponse<List<BillResponse>>> getAllBills(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bills retrieved successfully",
                billingService.getAllBills(shopId)
        ));
    }

    // GET BILL BY ID

    @GetMapping("/{transactionId}")
    public ResponseEntity<ApiResponse<BillResponse>> getBillById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill retrieved successfully",
                billingService.getBillById(shopId, transactionId)
        ));
    }

    // GET BILL BY INVOICE NUMBER

    @GetMapping("/invoice/{invoiceNumber}")
    public ResponseEntity<ApiResponse<BillResponse>> getBillByInvoiceNumber(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank String invoiceNumber
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Invoice retrieved successfully",
                billingService.getBillByInvoiceNumber(
                        shopId,
                        invoiceNumber
                )
        ));
    }

    // GET BILLS BY DATE

    @GetMapping("/date")
    public ResponseEntity<ApiResponse<List<BillResponse>>> getBillsByDate(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Daily bills retrieved successfully",
                billingService.getBillsByDate(shopId, date)
        ));
    }

    // GET BILLS BETWEEN DATES

    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<BillResponse>>> getBillsBetweenDates(
            @PathVariable @Positive Long shopId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bills retrieved successfully",
                billingService.getBillsBetweenDates(
                        shopId,
                        startDate,
                        endDate
                )
        ));
    }

    // GET CUSTOMER BILLS

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<ApiResponse<List<BillResponse>>> getBillsByCustomer(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Customer bills retrieved successfully",
                billingService.getBillsByCustomer(
                        shopId,
                        customerId
                )
        ));
    }

    // GET BILLS BY TRANSACTION STATUS

    @GetMapping("/transaction-status")
    public ResponseEntity<ApiResponse<List<BillResponse>>>
    getBillsByTransactionStatus(
            @PathVariable @Positive Long shopId,
            @RequestParam TransactionStatus status
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bills retrieved successfully",
                billingService.getBillsByTransactionStatus(
                        shopId,
                        status
                )
        ));
    }

    // GET BILLS BY PAYMENT STATUS

    @GetMapping("/payment-status")
    public ResponseEntity<ApiResponse<List<BillResponse>>>
    getBillsByPaymentStatus(
            @PathVariable @Positive Long shopId,
            @RequestParam PaymentStatus status
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bills retrieved successfully",
                billingService.getBillsByPaymentStatus(
                        shopId,
                        status
                )
        ));
    }

    // ADD ITEM TO BILL

    @PostMapping("/{transactionId}/items")
    public ResponseEntity<ApiResponse<BillResponse>> addItem(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @Valid @RequestBody BillItemRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Item added successfully",
                billingService.addItem(
                        shopId,
                        transactionId,
                        request
                )
        ));
    }

    // UPDATE ITEM QUANTITY

    @PatchMapping("/{transactionId}/items/{itemId}/quantity")
    public ResponseEntity<ApiResponse<BillResponse>> updateItemQuantity(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @PathVariable @Positive Long itemId,
            @RequestParam
            @DecimalMin("0.001")
            @Digits(integer = 12, fraction = 3)
            BigDecimal quantity
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Item quantity updated successfully",
                billingService.updateItemQuantity(
                        shopId,
                        transactionId,
                        itemId,
                        quantity
                )
        ));
    }

    // REMOVE ITEM

    @DeleteMapping("/{transactionId}/items/{itemId}")
    public ResponseEntity<ApiResponse<BillResponse>> removeItem(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @PathVariable @Positive Long itemId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Item removed successfully",
                billingService.removeItem(
                        shopId,
                        transactionId,
                        itemId
                )
        ));
    }

    // ASSIGN CUSTOMER

    @PatchMapping("/{transactionId}/customer")
    public ResponseEntity<ApiResponse<BillResponse>> assignCustomer(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @RequestParam(required = false)
            @Positive Long customerId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill customer updated successfully",
                billingService.assignCustomer(
                        shopId,
                        transactionId,
                        customerId
                )
        ));
    }

    // APPLY DISCOUNT

    @PatchMapping("/{transactionId}/discount")
    public ResponseEntity<ApiResponse<BillResponse>> applyDiscount(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @RequestParam
            @DecimalMin("0.00")
            @Digits(integer = 13, fraction = 2)
            BigDecimal discount
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Discount applied successfully",
                billingService.applyDiscount(
                        shopId,
                        transactionId,
                        discount
                )
        ));
    }

    // UPDATE BILL NOTES

    @PatchMapping("/{transactionId}/notes")
    public ResponseEntity<ApiResponse<BillResponse>> updateBillNotes(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @RequestParam(defaultValue = "")
            @Size(max = 255) String notes
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill notes updated successfully",
                billingService.updateBillNotes(
                        shopId,
                        transactionId,
                        notes
                )
        ));
    }

    // RECALCULATE BILL

    @PostMapping("/{transactionId}/recalculate")
    public ResponseEntity<ApiResponse<BillResponse>> recalculateBill(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill recalculated successfully",
                billingService.recalculateBill(
                        shopId,
                        transactionId
                )
        ));
    }

    // REQUEST BILL CONFIRMATION

    @PostMapping("/{transactionId}/request-confirmation")
    public ResponseEntity<ApiResponse<BillResponse>> requestConfirmation(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill is ready for confirmation",
                billingService.requestConfirmation(
                        shopId,
                        transactionId
                )
        ));
    }

    // CONFIRM BILL

    @PostMapping("/confirm")
    public ResponseEntity<ApiResponse<BillResponse>> confirmBill(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody BillConfirmationRequest request
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill confirmed successfully",
                billingService.confirmBill(shopId, request)
        ));
    }

    // CANCEL BILL

    @PostMapping("/{transactionId}/cancel")
    public ResponseEntity<ApiResponse<BillResponse>> cancelBill(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long transactionId,
            @RequestParam(defaultValue = "Cancelled by shop owner")
            @Size(max = 255) String reason
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Bill cancelled successfully",
                billingService.cancelBill(
                        shopId,
                        transactionId,
                        reason
                )
        ));
    }
}