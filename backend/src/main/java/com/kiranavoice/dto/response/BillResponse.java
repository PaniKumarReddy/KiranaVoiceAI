package com.kiranavoice.dto.response;

import com.kiranavoice.enums.PaymentStatus;
import com.kiranavoice.enums.TransactionStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillResponse {

    private Long id;

    private String invoiceNumber;

    private String requestId;

    private Long shopId;

    private String shopName;

    private Long customerId;

    private String customerName;

    private String customerPhoneNumber;

    private LocalDate transactionDate;

    private List<BillItemResponse> items;

    private BigDecimal subtotal;

    private BigDecimal discount;

    private BigDecimal totalAmount;

    private BigDecimal paidAmount;

    private BigDecimal pendingAmount;

    private BigDecimal totalPurchaseCost;

    private BigDecimal grossProfit;

    private BigDecimal profitMargin;

    private PaymentStatus paymentStatus;

    private TransactionStatus transactionStatus;

    private boolean voiceGenerated;

    private String voiceTranscript;

    private String notes;

    private LocalDateTime createdAt;

    private LocalDateTime confirmedAt;
}