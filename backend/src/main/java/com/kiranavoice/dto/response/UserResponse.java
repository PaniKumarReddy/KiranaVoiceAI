package com.kiranavoice.dto.response;

import com.kiranavoice.enums.Language;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;

    private String fullName;

    private String phoneNumber;

    private String email;

    private Language preferredLanguage;

    private boolean active;

    private LocalDateTime createdAt;
}