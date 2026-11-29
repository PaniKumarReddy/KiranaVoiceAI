package com.kiranavoice.dto.response;

import com.kiranavoice.enums.Language;
import com.kiranavoice.enums.VoiceIntent;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VoiceSessionResponse {

    private String sessionId;

    private Long shopId;

    private Long userId;

    private Long transactionId;

    private Language language;

    private VoiceIntent currentIntent;

    private String assistantMessage;

    private boolean awaitingConfirmation;

    private boolean active;

    private LocalDateTime expiresAt;

    private LocalDateTime createdAt;
}