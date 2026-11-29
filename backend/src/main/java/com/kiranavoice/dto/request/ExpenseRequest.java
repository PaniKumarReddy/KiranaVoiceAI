package com.kiranavoice.dto.request;

import com.kiranavoice.enums.ExpenseCategory;
import com.kiranavoice.enums.PaymentMethod;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ExpenseRequest {

    @NotBlank(message = "Request ID is required")
    @Size(max = 100)
    private String requestId;

    @NotBlank(message = "Expense title is required")
    @Size(max = 150)
    private String title;

    @NotNull(message = "Expense category is required")
    private ExpenseCategory category;

    @NotNull(message = "Expense amount is required")
    @DecimalMin(value = "0.01")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal amount;

    private PaymentMethod paymentMethod;

    @NotNull(message = "Expense date is required")
    @PastOrPresent
    private LocalDate expenseDate = LocalDate.now();

    @Size(max = 255)
    private String description;

    private boolean voiceGenerated = false;
}