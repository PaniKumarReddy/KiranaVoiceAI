package com.kiranavoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KhataEntryResponse {

    private Long id;

    private Long customerId;

    private String customerName;

    private Long transactionId;

    private Long paymentId;

    private BigDecimal debitAmount;

    private BigDecimal creditAmount;

    private BigDecimal runningBalance;

    private String description;

    private LocalDate dueDate;

    private LocalDateTime createdAt;
}