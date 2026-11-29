package com.kiranavoice.exception;

import java.math.BigDecimal;

public class InsufficientStockException extends RuntimeException {

    public InsufficientStockException(String message) {
        super(message);
    }

    public InsufficientStockException(
            String productName,
            BigDecimal requestedQuantity,
            BigDecimal availableQuantity
    ) {
        super("Insufficient stock for " + productName
                + ". Requested quantity: " + requestedQuantity
                + ", Available quantity: " + availableQuantity);
    }
}