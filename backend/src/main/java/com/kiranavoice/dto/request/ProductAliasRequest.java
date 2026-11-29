package com.kiranavoice.dto.request;

import com.kiranavoice.enums.Language;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ProductAliasRequest {

    @NotNull(message = "Product ID is required")
    @Positive
    private Long productId;

    @NotBlank(message = "Product alias is required")
    @Size(max = 150)
    private String aliasName;

    @NotNull(message = "Language is required")
    private Language language;
}