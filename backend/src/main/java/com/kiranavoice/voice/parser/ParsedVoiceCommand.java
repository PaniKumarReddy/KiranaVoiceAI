package com.kiranavoice.voice.parser;

import com.kiranavoice.enums.ExpenseCategory;
import com.kiranavoice.enums.Language;
import com.kiranavoice.enums.PaymentMethod;
import com.kiranavoice.enums.ProductUnit;
import com.kiranavoice.enums.VoiceIntent;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParsedVoiceCommand {

    private String originalTranscript;

    private String normalizedTranscript;

    private Language language;

    private VoiceIntent intent;

    private Long transactionId;

    private Long customerId;

    private Long productId;

    private String customerName;

    private String customerPhoneNumber;

    private String productName;

    private BigDecimal quantity;

    private ProductUnit unit;

    private BigDecimal amount;

    private BigDecimal discount;

    private BigDecimal purchasePrice;

    private BigDecimal sellingPrice;

    private PaymentMethod paymentMethod;

    private ExpenseCategory expenseCategory;

    private String expenseTitle;

    private LocalDate date;

    private LocalDate startDate;

    private LocalDate endDate;

    private String reportPeriod;

    private String searchKeyword;

    private String notes;

    private Double confidenceScore;

    private boolean confirmationRequired;

    private boolean clarificationRequired;

    private String clarificationMessage;

    @Builder.Default
    private List<ParsedItem> items =
            new ArrayList<>();

    @Builder.Default
    private Map<String, Object> extractedData =
            new LinkedHashMap<>();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ParsedItem {

        private Long productId;

        private String productName;

        private BigDecimal quantity;

        private ProductUnit unit;
    }
}