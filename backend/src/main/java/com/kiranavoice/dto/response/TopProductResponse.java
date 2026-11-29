package com.kiranavoice.dto.response;

import com.kiranavoice.enums.ProductUnit;
import lombok.*;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopProductResponse {

    private Long productId;

    private String productName;

    private ProductUnit unit;

    private BigDecimal totalQuantitySold;

    private BigDecimal totalRevenue;

    private BigDecimal totalProfit;
}