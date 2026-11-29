package com.kiranavoice.util;

import com.kiranavoice.entity.Expense;
import com.kiranavoice.dto.response.ExpenseResponse;

public final class ExpenseMapper {

    private ExpenseMapper() {
    }

    public static ExpenseResponse toResponse(
            Expense expense
    ) {

        return ExpenseResponse.builder()
                .id(expense.getId())
                .requestId(expense.getRequestId())
                .shopId(expense.getShop().getId())
                .title(expense.getTitle())
                .category(expense.getCategory())
                .amount(expense.getAmount())
                .paymentMethod(expense.getPaymentMethod())
                .expenseDate(expense.getExpenseDate())
                .description(expense.getDescription())
                .voiceGenerated(expense.isVoiceGenerated())
                .createdAt(expense.getCreatedAt())
                .build();
    }
}