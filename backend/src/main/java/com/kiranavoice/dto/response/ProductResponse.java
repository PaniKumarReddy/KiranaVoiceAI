package com.kiranavoice.dto.response;

import com.kiranavoice.enums.ProductUnit;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private Long id;

    private Long shopId;

    private Long categoryId;

    private String categoryName;

    private String name;

    private String brand;

    private String description;

    private String barcode;

    private BigDecimal purchasePrice;

    private BigDecimal sellingPrice;

    private BigDecimal profitPerUnit;

    private BigDecimal profitMargin;

    private BigDecimal stockQuantity;

    private BigDecimal lowStockThreshold;

    private ProductUnit unit;

    private boolean lowStock;

    private boolean outOfStock;

    private boolean active;

    private List<ProductAliasResponse> aliases;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}