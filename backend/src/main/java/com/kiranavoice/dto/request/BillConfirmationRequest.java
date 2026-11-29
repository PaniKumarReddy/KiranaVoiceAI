package com.kiranavoice.dto.request;

import com.kiranavoice.enums.PaymentMethod;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class BillConfirmationRequest {

    @NotBlank(message = "Request ID is required")
    @Size(max = 100)
    private String requestId;

    @NotNull(message = "Transaction ID is required")
    @Positive
    private Long transactionId;

    @NotNull(message = "Paid amount is required")
    @DecimalMin(value = "0.00")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    private LocalDate dueDate;

    @Size(max = 255)
    private String notes;
}