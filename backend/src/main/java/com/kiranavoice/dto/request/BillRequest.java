package com.kiranavoice.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
public class BillRequest {

    @NotBlank(message = "Request ID is required")
    @Size(max = 100)
    private String requestId;

    @Positive
    private Long customerId;

    @NotNull(message = "Transaction date is required")
    @PastOrPresent(message = "Transaction date cannot be in the future")
    private LocalDate transactionDate = LocalDate.now();

    @Valid
    @NotNull
    private List<@NotNull BillItemRequest> items =
            new ArrayList<>();

    @NotNull
    @DecimalMin(value = "0.00")
    @Digits(integer = 13, fraction = 2)
    private BigDecimal discount = BigDecimal.ZERO;

    private boolean voiceGenerated = false;

    @Size(max = 10000)
    private String voiceTranscript;

    @Size(max = 255)
    private String notes;
}