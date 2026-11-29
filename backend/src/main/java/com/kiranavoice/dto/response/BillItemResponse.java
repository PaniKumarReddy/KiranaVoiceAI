package com.kiranavoice.dto.response;

import com.kiranavoice.enums.ProductUnit;
import lombok.*;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BillItemResponse {

    private Long id;

    private Long productId;

    private String productName;

    private BigDecimal quantity;

    private ProductUnit unit;

    private BigDecimal purchasePrice;

    private BigDecimal sellingPrice;

    private BigDecimal totalAmount;

    private BigDecimal totalPurchaseCost;

    private BigDecimal profit;
}