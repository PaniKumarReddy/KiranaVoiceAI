package com.kiranavoice.service;

import com.kiranavoice.dto.request.VoiceCommandRequest;
import com.kiranavoice.dto.request.VoiceSessionRequest;

import com.kiranavoice.dto.response.VoiceCommandResponse;
import com.kiranavoice.dto.response.VoiceSessionResponse;

import com.kiranavoice.enums.Language;

import java.util.List;

public interface VoiceService {

    // START NEW VOICE SESSION

    VoiceSessionResponse startSession(
            Long shopId,
            VoiceSessionRequest request
    );

    // GET VOICE SESSION

    VoiceSessionResponse getSession(
            Long shopId,
            String sessionId
    );

    // GET ALL ACTIVE VOICE SESSIONS

    List<VoiceSessionResponse> getActiveSessions(
            Long shopId
    );

    // PROCESS VOICE COMMAND

    VoiceCommandResponse processCommand(
            Long shopId,
            VoiceCommandRequest request
    );

    // CONFIRM PENDING VOICE ACTION

    VoiceCommandResponse confirmAction(
            Long shopId,
            String sessionId,
            String requestId
    );

    // CANCEL PENDING VOICE ACTION

    VoiceCommandResponse cancelAction(
            Long shopId,
            String sessionId,
            String requestId
    );

    // CHANGE VOICE ASSISTANT LANGUAGE

    VoiceSessionResponse changeLanguage(
            Long shopId,
            String sessionId,
            Language language
    );

    // ASSIGN TRANSACTION TO VOICE SESSION

    VoiceSessionResponse assignTransaction(
            Long shopId,
            String sessionId,
            Long transactionId
    );

    // GET VOICE COMMAND HISTORY

    List<VoiceCommandResponse> getCommandHistory(
            Long shopId,
            String sessionId
    );

    // GET AVAILABLE VOICE COMMANDS

    List<String> getSupportedCommands(
            Language language
    );

    // RESET VOICE SESSION CONTEXT

    VoiceSessionResponse resetSession(
            Long shopId,
            String sessionId
    );

    // END VOICE SESSION

    void endSession(
            Long shopId,
            String sessionId
    );

    // CLEAN UP EXPIRED VOICE SESSIONS

    void cleanupExpiredSessions();
}