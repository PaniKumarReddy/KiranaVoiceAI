package com.kiranavoice.dto.request;

import com.kiranavoice.enums.PaymentMethod;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentRequest {

    @NotBlank(message = "Request ID is required")
    @Size(max = 100)
    private String requestId;

    @NotNull(message = "Transaction ID is required")
    @Positive
    private Long transactionId;

    @NotNull(message = "Payment amount is required")
    @DecimalMin(value = "0.01")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal amount;

    @NotNull(message = "Payment method is required")
    private PaymentMethod paymentMethod;

    @Size(max = 255)
    private String referenceNumber;

    @Size(max = 255)
    private String notes;
}