package com.kiranavoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KhataResponse {

    private Long customerId;

    private String customerName;

    private String phoneNumber;

    private BigDecimal totalDebit;

    private BigDecimal totalCredit;

    private BigDecimal pendingBalance;

    private BigDecimal overdueAmount;

    private LocalDate nextDueDate;

    private List<KhataEntryResponse> entries;
}