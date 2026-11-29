package com.kiranavoice.dto.response;

import com.kiranavoice.enums.Language;
import com.kiranavoice.enums.VoiceIntent;
import lombok.*;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VoiceCommandResponse {

    private boolean success;

    private String requestId;

    private String sessionId;

    private String transcript;

    private Language language;

    private VoiceIntent intent;

    private String assistantMessage;

    private String spokenResponse;

    private Double confidenceScore;

    private boolean confirmationRequired;

    private boolean clarificationRequired;

    private boolean actionCompleted;

    private Long transactionId;

    private Long customerId;

    private Map<String, Object> extractedData;

    private List<String> suggestions;

    private BillResponse bill;

    private DashboardResponse dashboard;

    private CustomerResponse customer;

    private ProductResponse product;

    private ExpenseResponse expense;

    private KhataResponse khata;

    private InventoryMovementResponse inventoryMovement;

    private PaymentResponse payment;

    private ReportResponse report;

    private Long processingTimeMs;

    private String errorMessage;
}