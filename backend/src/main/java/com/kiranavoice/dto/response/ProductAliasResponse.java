package com.kiranavoice.dto.response;

import com.kiranavoice.enums.Language;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductAliasResponse {

    private Long id;

    private Long productId;

    private String aliasName;

    private Language language;
}