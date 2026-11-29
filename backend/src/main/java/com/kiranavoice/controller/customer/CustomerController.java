package com.kiranavoice.controller.customer;

import com.kiranavoice.dto.request.CustomerRequest;
import com.kiranavoice.dto.response.ApiResponse;
import com.kiranavoice.dto.response.CustomerResponse;
import com.kiranavoice.dto.response.BillResponse;
import com.kiranavoice.service.CustomerService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/customers")
@RequiredArgsConstructor
@Validated
public class CustomerController {

    private final CustomerService customerService;

    // CREATE CUSTOMER

    @PostMapping
    public ResponseEntity<ApiResponse<CustomerResponse>>
    createCustomer(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody CustomerRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        ApiResponse.success(
                                "Customer created successfully",
                                customerService.createCustomer(
                                        shopId,
                                        request
                                )
                        )
                );
    }

    // GET ALL CUSTOMERS

    @GetMapping
    public ResponseEntity<ApiResponse<List<CustomerResponse>>>
    getAllCustomers(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customers retrieved successfully",
                        customerService.getAllCustomers(
                                shopId
                        )
                )
        );
    }

    // GET ACTIVE CUSTOMERS

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>>
    getActiveCustomers(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Active customers retrieved successfully",
                        customerService.getActiveCustomers(
                                shopId
                        )
                )
        );
    }

    // GET CUSTOMER BY ID

    @GetMapping("/{customerId}")
    public ResponseEntity<ApiResponse<CustomerResponse>>
    getCustomerById(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer retrieved successfully",
                        customerService.getCustomerById(
                                shopId,
                                customerId
                        )
                )
        );
    }

    // SEARCH CUSTOMERS

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>>
    searchCustomers(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String keyword
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer search completed",
                        customerService.searchCustomers(
                                shopId,
                                keyword
                        )
                )
        );
    }

    // FIND CUSTOMER BY PHONE NUMBER

    @GetMapping("/phone")
    public ResponseEntity<ApiResponse<List<CustomerResponse>>>
    getCustomersByPhoneNumber(
            @PathVariable @Positive Long shopId,
            @RequestParam @NotBlank String phoneNumber
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer phone search completed",
                        customerService.getCustomersByPhoneNumber(
                                shopId,
                                phoneNumber
                        )
                )
        );
    }

    // UPDATE CUSTOMER

    @PutMapping("/{customerId}")
    public ResponseEntity<ApiResponse<CustomerResponse>>
    updateCustomer(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId,
            @Valid @RequestBody CustomerRequest request
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer updated successfully",
                        customerService.updateCustomer(
                                shopId,
                                customerId,
                                request
                        )
                )
        );
    }

    // UPDATE CUSTOMER STATUS

    @PatchMapping("/{customerId}/status")
    public ResponseEntity<ApiResponse<CustomerResponse>>
    updateCustomerStatus(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId,
            @RequestParam boolean active
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer status updated successfully",
                        customerService.updateCustomerStatus(
                                shopId,
                                customerId,
                                active
                        )
                )
        );
    }

    // GET CUSTOMER TRANSACTIONS

    @GetMapping("/{customerId}/transactions")
    public ResponseEntity<ApiResponse<List<BillResponse>>>
    getCustomerTransactions(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer transactions retrieved successfully",
                        customerService.getCustomerTransactions(
                                shopId,
                                customerId
                        )
                )
        );
    }

    // GET CUSTOMER PENDING BALANCE

    @GetMapping("/{customerId}/pending-balance")
    public ResponseEntity<ApiResponse<BigDecimal>>
    getCustomerPendingBalance(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        "Customer pending balance retrieved successfully",
                        customerService.getCustomerPendingBalance(
                                shopId,
                                customerId
                        )
                )
        );
    }

    // DELETE CUSTOMER

    @DeleteMapping("/{customerId}")
    public ResponseEntity<ApiResponse<Void>>
    deleteCustomer(
            @PathVariable @Positive Long shopId,
            @PathVariable @Positive Long customerId
    ) {

        customerService.deleteCustomer(
                shopId,
                customerId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Customer deactivated successfully",
                        null
                )
        );
    }
}