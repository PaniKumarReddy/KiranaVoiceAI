package com.kiranavoice.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {

    private Long id;

    private Long shopId;

    private String name;

    private String phoneNumber;

    private String email;

    private String address;

    private String notes;

    private BigDecimal totalPurchases;

    private BigDecimal pendingBalance;

    private long totalTransactions;

    private boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}