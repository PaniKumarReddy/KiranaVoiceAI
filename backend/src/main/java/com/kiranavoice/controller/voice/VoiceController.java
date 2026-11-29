package com.kiranavoice.controller.voice;

import com.kiranavoice.dto.request.VoiceCommandRequest;
import com.kiranavoice.dto.request.VoiceSessionRequest;
import com.kiranavoice.dto.response.*;
import com.kiranavoice.enums.Language;
import com.kiranavoice.service.VoiceService;
import com.kiranavoice.security.SecurityUtils;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shops/{shopId}/voice")
@RequiredArgsConstructor
@Validated
public class VoiceController {

    private final VoiceService voiceService;

    private final SecurityUtils securityUtils;

    // START VOICE SESSION

    @PostMapping("/sessions")
    public ResponseEntity<ApiResponse<VoiceSessionResponse>> startSession(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody VoiceSessionRequest request
    ) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Voice session started successfully",
                        voiceService.startSession(
                                shopId,
                                request
                        )
                ));
    }

    // GET ACTIVE VOICE SESSIONS

    @GetMapping("/sessions")
    public ResponseEntity<ApiResponse<List<VoiceSessionResponse>>>
    getActiveSessions(
            @PathVariable @Positive Long shopId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Active voice sessions retrieved successfully",
                voiceService.getActiveSessions(shopId)
        ));
    }

    // GET VOICE SESSION

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<ApiResponse<VoiceSessionResponse>> getSession(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Voice session retrieved successfully",
                voiceService.getSession(
                        shopId,
                        sessionId
                )
        ));
    }

    // PROCESS VOICE COMMAND

    @PostMapping("/commands")
    public ResponseEntity<ApiResponse<VoiceCommandResponse>> processCommand(
            @PathVariable @Positive Long shopId,
            @Valid @RequestBody VoiceCommandRequest request
    ) {

        VoiceCommandResponse response =
                voiceService.processCommand(
                        shopId,
                        request
                );

        return commandResponse(response);
    }

    // CONFIRM PENDING VOICE ACTION

    @PostMapping("/sessions/{sessionId}/confirm")
    public ResponseEntity<ApiResponse<VoiceCommandResponse>> confirmAction(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId,
            @RequestParam @NotBlank @Size(max = 100)
            String requestId
    ) {

        VoiceCommandResponse response =
                voiceService.confirmAction(
                        shopId,
                        sessionId,
                        requestId
                );

        return commandResponse(response);
    }

    // CANCEL PENDING VOICE ACTION

    @PostMapping("/sessions/{sessionId}/cancel")
    public ResponseEntity<ApiResponse<VoiceCommandResponse>> cancelAction(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId,
            @RequestParam @NotBlank @Size(max = 100)
            String requestId
    ) {

        VoiceCommandResponse response =
                voiceService.cancelAction(
                        shopId,
                        sessionId,
                        requestId
                );

        return commandResponse(response);
    }

    // CHANGE VOICE LANGUAGE

    @PatchMapping("/sessions/{sessionId}/language")
    public ResponseEntity<ApiResponse<VoiceSessionResponse>> changeLanguage(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId,
            @RequestParam Language language
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Voice language updated successfully",
                voiceService.changeLanguage(
                        shopId,
                        sessionId,
                        language
                )
        ));
    }

    // ASSIGN CURRENT BILL TO VOICE SESSION

    @PatchMapping("/sessions/{sessionId}/transaction")
    public ResponseEntity<ApiResponse<VoiceSessionResponse>>
    assignTransaction(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId,
            @RequestParam(required = false)
            @Positive Long transactionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Voice session transaction updated successfully",
                voiceService.assignTransaction(
                        shopId,
                        sessionId,
                        transactionId
                )
        ));
    }

    // RESET VOICE SESSION

    @PostMapping("/sessions/{sessionId}/reset")
    public ResponseEntity<ApiResponse<VoiceSessionResponse>> resetSession(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Voice session reset successfully",
                voiceService.resetSession(
                        shopId,
                        sessionId
                )
        ));
    }

    // GET VOICE COMMAND HISTORY

    @GetMapping("/sessions/{sessionId}/history")
    public ResponseEntity<ApiResponse<List<VoiceCommandResponse>>>
    getCommandHistory(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId
    ) {

        return ResponseEntity.ok(ApiResponse.success(
                "Voice command history retrieved successfully",
                voiceService.getCommandHistory(
                        shopId,
                        sessionId
                )
        ));
    }

    // GET SUPPORTED VOICE COMMANDS

    @GetMapping("/supported-commands")
    public ResponseEntity<ApiResponse<List<String>>> getSupportedCommands(
            @PathVariable @Positive Long shopId,
            @RequestParam(defaultValue = "ENGLISH")
            Language language
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return ResponseEntity.ok(ApiResponse.success(
                "Supported voice commands retrieved successfully",
                voiceService.getSupportedCommands(language)
        ));
    }

    // GET SUPPORTED LANGUAGES

    @GetMapping("/languages")
    public ResponseEntity<ApiResponse<List<Language>>> getSupportedLanguages(
            @PathVariable @Positive Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        return ResponseEntity.ok(ApiResponse.success(
                "Supported languages retrieved successfully",
                List.of(Language.values())
        ));
    }

    // END VOICE SESSION

    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<ApiResponse<Void>> endSession(
            @PathVariable @Positive Long shopId,
            @PathVariable @NotBlank @Size(max = 100)
            String sessionId
    ) {

        voiceService.endSession(
                shopId,
                sessionId
        );

        return ResponseEntity.ok(
                ApiResponse.<Void>success(
                        "Voice session ended successfully",
                        null
                )
        );
    }

    // BUILD VOICE COMMAND RESPONSE

    private ResponseEntity<ApiResponse<VoiceCommandResponse>>
    commandResponse(VoiceCommandResponse response) {

        return ResponseEntity.ok(
                ApiResponse.success(
                        response.getAssistantMessage(),
                        response
                )
        );
    }
}