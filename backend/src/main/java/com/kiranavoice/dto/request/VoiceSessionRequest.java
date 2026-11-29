package com.kiranavoice.dto.request;

import com.kiranavoice.enums.Language;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class VoiceSessionRequest {

    private Language language = Language.ENGLISH;

    @Positive
    private Long transactionId;
}