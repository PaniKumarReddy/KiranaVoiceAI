package com.kiranavoice.dto.request;

import com.kiranavoice.enums.Language;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class VoiceCommandRequest {

    @NotBlank(message = "Request ID is required")
    @Size(max = 100)
    private String requestId;

    @NotBlank(message = "Voice session ID is required")
    @Size(max = 100)
    private String sessionId;

    @NotBlank(message = "Voice command is required")
    @Size(
            max = 5000,
            message = "Voice command is too long"
    )
    private String transcript;

    private Language language;

    @Positive
    private Long transactionId;

    @Positive
    private Long customerId;
}