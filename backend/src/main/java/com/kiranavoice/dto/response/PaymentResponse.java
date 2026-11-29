package com.kiranavoice.dto.response;

import com.kiranavoice.enums.PaymentMethod;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {

    private Long id;

    private String requestId;

    private Long shopId;

    private Long transactionId;

    private String invoiceNumber;

    private Long customerId;

    private String customerName;

    private BigDecimal amount;

    private PaymentMethod paymentMethod;

    private String referenceNumber;

    private boolean khataPayment;

    private String notes;

    private LocalDateTime paymentDate;
}