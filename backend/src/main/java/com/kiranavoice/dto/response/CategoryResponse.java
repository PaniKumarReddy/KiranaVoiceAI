package com.kiranavoice.dto.response;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryResponse {

    private Long id;

    private Long shopId;

    private String name;

    private String description;

    private boolean active;
}