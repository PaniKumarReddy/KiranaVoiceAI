package com.kiranavoice.dto.response;

import com.kiranavoice.enums.ExpenseCategory;
import com.kiranavoice.enums.PaymentMethod;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseResponse {

    private Long id;

    private String requestId;

    private Long shopId;

    private String title;

    private ExpenseCategory category;

    private BigDecimal amount;

    private PaymentMethod paymentMethod;

    private LocalDate expenseDate;

    private String description;

    private boolean voiceGenerated;

    private LocalDateTime createdAt;
}