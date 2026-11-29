package com.kiranavoice.serviceImpl;

import com.kiranavoice.dto.request.*;
import com.kiranavoice.dto.response.*;

import com.kiranavoice.entity.*;

import com.kiranavoice.enums.*;
import com.kiranavoice.exception.*;

import com.kiranavoice.repository.*;

import com.kiranavoice.security.SecurityUtils;

import com.kiranavoice.service.VoiceService;

import com.kiranavoice.voice.parser.ParsedVoiceCommand;
import com.kiranavoice.voice.parser.VoiceCommandParser;

import com.kiranavoice.voice.processor.VoiceCommandProcessor;
import com.kiranavoice.voice.processor.VoiceResponseGenerator;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import tools.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class VoiceServiceImpl
        implements VoiceService {

    private final VoiceSessionRepository
            voiceSessionRepository;

    private final VoiceCommandLogRepository
            voiceCommandLogRepository;

    private final TransactionRepository
            transactionRepository;

    private final UserRepository userRepository;

    private final SecurityUtils securityUtils;

    private final VoiceCommandParser commandParser;

    private final VoiceCommandProcessor commandProcessor;

    private final VoiceResponseGenerator responseGenerator;

    private final ObjectMapper objectMapper;

    private static final long SESSION_DURATION_MINUTES = 30;

    // START VOICE SESSION

    @Override
    public VoiceSessionResponse startSession(
            Long shopId,
            VoiceSessionRequest request
    ) {

        Shop shop =
                securityUtils.getAuthorizedShop(shopId);

        Long userId =
                securityUtils.getCurrentUserId();

        User user =
                userRepository.findById(userId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "User not found"
                                )
                        );

        Language language =
                request.getLanguage() == null
                        ? user.getPreferredLanguage()
                        : request.getLanguage();

        VoiceSession session =
                new VoiceSession();

        session.setSessionId(
                UUID.randomUUID().toString()
        );

        session.setShop(shop);

        session.setUser(user);

        session.setLanguage(language);

        session.setCurrentIntent(
                VoiceIntent.UNKNOWN
        );

        session.setActive(true);

        session.setAwaitingConfirmation(false);

        session.setExpiresAt(
                LocalDateTime.now()
                        .plusMinutes(
                                SESSION_DURATION_MINUTES
                        )
        );

        if (request.getTransactionId() != null) {

            session.setTransaction(
                    findTransaction(
                            shopId,
                            request.getTransactionId()
                    )
            );
        }

        session.setLastResponse(
                responseGenerator.greeting(language)
        );

        return toSessionResponse(
                voiceSessionRepository.save(session)
        );
    }

    // GET VOICE SESSION

    @Override
    @Transactional(readOnly = true)
    public VoiceSessionResponse getSession(
            Long shopId,
            String sessionId
    ) {

        return toSessionResponse(
                findSession(shopId, sessionId)
        );
    }

    // GET ACTIVE SESSIONS

    @Override
    @Transactional(readOnly = true)
    public List<VoiceSessionResponse> getActiveSessions(
            Long shopId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        Long userId =
                securityUtils.getCurrentUserId();

        LocalDateTime now =
                LocalDateTime.now();

        return voiceSessionRepository
                .findByShopIdAndUserIdAndActiveTrue(
                        shopId,
                        userId
                )
                .stream()
                .filter(session ->
                        session.getExpiresAt()
                                .isAfter(now)
                )
                .map(this::toSessionResponse)
                .toList();
    }

    // PROCESS VOICE COMMAND

    @Override
    public VoiceCommandResponse processCommand(
            Long shopId,
            VoiceCommandRequest request
    ) {

        long startedAt = System.nanoTime();

        VoiceSession session =
                findSession(
                        shopId,
                        request.getSessionId()
                );

        validateRequestId(
                request.getRequestId()
        );

        if (
                request.getTranscript() == null

                        || request.getTranscript().isBlank()

                        || request.getTranscript().length() > 5000
        ) {

            throw new BadRequestException(
                    "A valid voice transcript is required"
            );
        }

        VoiceCommandResponse previous =
                findPreviousResponse(
                        session,
                        request.getRequestId()
                );

        if (previous != null) {

            if (!Objects.equals(
                    previous.getTranscript(),
                    request.getTranscript()
            )) {

                throw new DuplicateResourceException(
                        "Voice request ID is already in use"
                );
            }

            return previous;
        }

        Language language =
                request.getLanguage() == null
                        ? session.getLanguage()
                        : request.getLanguage();

        ParsedVoiceCommand command =
                commandParser.parse(
                        request.getTranscript(),
                        language
                );

        // HANDLE CONFIRMATION COMMAND

        if (command.getIntent()
                == VoiceIntent.CONFIRM) {

            return confirmPendingCommand(
                    session,
                    request.getRequestId(),
                    request.getTranscript(),
                    startedAt
            );
        }

        // HANDLE CANCELLATION COMMAND

        if (command.getIntent()
                == VoiceIntent.CANCEL) {

            return cancelPendingCommand(
                    session,
                    request.getRequestId(),
                    request.getTranscript(),
                    startedAt
            );
        }

        // DO NOT REPLACE A PENDING ACTION

        if (session.isAwaitingConfirmation()) {

            VoiceCommandResponse response =
                    baseResponse(
                            session,
                            request.getRequestId(),
                            request.getTranscript(),
                            command.getIntent()
                    )
                            .success(false)
                            .confirmationRequired(true)
                            .actionCompleted(false)
                            .assistantMessage(
                                    responseGenerator.pendingConfirmation(
                                            session.getLanguage()
                                    )
                            )
                            .build();

            return completeResponse(
                    session,
                    response,
                    startedAt
            );
        }

        session.setLanguage(language);

        // RESOLVE CURRENT BILL

        if (request.getTransactionId() != null) {

            session.setTransaction(
                    findTransaction(
                            shopId,
                            request.getTransactionId()
                    )
            );
        }

        if (session.getTransaction() != null) {

            command.setTransactionId(
                    session.getTransaction().getId()
            );
        }

        command.setCustomerId(
                request.getCustomerId()
        );

        session.setCurrentIntent(
                command.getIntent()
        );

        // CLARIFICATION REQUIRED

        if (command.isClarificationRequired()) {

            VoiceCommandResponse response =
                    baseResponse(
                            session,
                            request.getRequestId(),
                            request.getTranscript(),
                            command.getIntent()
                    )
                            .success(false)
                            .clarificationRequired(true)
                            .actionCompleted(false)
                            .confidenceScore(
                                    command.getConfidenceScore()
                            )
                            .extractedData(
                                    command.getExtractedData()
                            )
                            .assistantMessage(
                                    command.getClarificationMessage()
                            )
                            .suggestions(
                                    commandProcessor.supportedCommands(
                                            language
                                    )
                            )
                            .build();

            return completeResponse(
                    session,
                    response,
                    startedAt
            );
        }

        // PREPARE BUSINESS MODIFICATION

        if (command.isConfirmationRequired()) {

            String details =
                    commandProcessor.prepareCommand(
                            shopId,
                            command
                    );

            // PREVENT ACCIDENTAL BILL FINALIZATION

            if (
                    command.getIntent()
                            == VoiceIntent.RECORD_PAYMENT

                            && session.getTransaction() != null

                            && (
                            session.getTransaction()
                                    .getTransactionStatus()
                                    == TransactionStatus.DRAFT

                                    || session.getTransaction()
                                    .getTransactionStatus()
                                    == TransactionStatus.PENDING_CONFIRMATION
                    )
            ) {

                details +=
                        ". This will confirm the bill "
                                + "and deduct the sold stock.";
            }

            PendingCommand pending =
                    new PendingCommand(
                            request.getRequestId(),
                            command
                    );

            session.setContextData(
                    writeJson(pending)
            );

            session.setAwaitingConfirmation(true);

            String message =
                    responseGenerator.confirmation(
                            language,
                            details
                    );

            VoiceCommandResponse response =
                    baseResponse(
                            session,
                            request.getRequestId(),
                            request.getTranscript(),
                            command.getIntent()
                    )
                            .success(true)
                            .confirmationRequired(true)
                            .actionCompleted(false)
                            .confidenceScore(
                                    command.getConfidenceScore()
                            )
                            .extractedData(
                                    command.getExtractedData()
                            )
                            .assistantMessage(message)
                            .build();

            return completeResponse(
                    session,
                    response,
                    startedAt
            );
        }

        // EXECUTE READ-ONLY COMMAND

        VoiceCommandResponse response =
                commandProcessor.executeCommand(
                        shopId,
                        session.getSessionId(),
                        request.getRequestId(),
                        command
                );

        return completeResponse(
                session,
                response,
                startedAt
        );
    }

    // CONFIRM ACTION

    @Override
    public VoiceCommandResponse confirmAction(
            Long shopId,
            String sessionId,
            String requestId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        validateRequestId(requestId);

        return confirmPendingCommand(
                session,
                requestId,
                "confirm",
                System.nanoTime()
        );
    }

    // EXECUTE PENDING COMMAND

    private VoiceCommandResponse confirmPendingCommand(
            VoiceSession session,
            String requestId,
            String transcript,
            long startedAt
    ) {

        VoiceCommandResponse previous =
                findPreviousResponse(
                        session,
                        requestId
                );

        if (previous != null) {

            if (!Objects.equals(
                    previous.getTranscript(),
                    transcript
            )) {

                throw new DuplicateResourceException(
                        "Voice request ID is already in use"
                );
            }

            return previous;
        }

        if (
                !session.isAwaitingConfirmation()

                        || session.getContextData() == null

                        || session.getContextData().isBlank()
        ) {

            VoiceCommandResponse response =
                    baseResponse(
                            session,
                            requestId,
                            transcript,
                            VoiceIntent.CONFIRM
                    )
                            .success(false)
                            .actionCompleted(false)
                            .assistantMessage(
                                    responseGenerator.noPendingAction(
                                            session.getLanguage()
                                    )
                            )
                            .build();

            return completeResponse(
                    session,
                    response,
                    startedAt
            );
        }

        PendingCommand pending =
                readJson(
                        session.getContextData(),
                        PendingCommand.class
                );

        ParsedVoiceCommand command =
                pending.command();

        // GENERATE STABLE BUSINESS REQUEST ID

        String businessRequestId =
                UUID.nameUUIDFromBytes(
                        (
                                session.getSessionId()
                                        + ":"
                                        + pending.requestId()
                        ).getBytes(
                                java.nio.charset.StandardCharsets.UTF_8
                        )
                ).toString();

        // EXECUTE WITHIN THE SAME DATABASE TRANSACTION

        VoiceCommandResponse response =
                commandProcessor.executeCommand(
                        session.getShop().getId(),
                        session.getSessionId(),
                        businessRequestId,
                        command
                );

        if (!response.isSuccess()
                || !response.isActionCompleted()) {

            throw new BusinessException(
                    "The pending voice operation "
                            + "could not be completed"
            );
        }

        // KEEP THE NEWLY CREATED BILL IN SESSION

        if (response.getTransactionId() != null) {

            session.setTransaction(
                    findTransaction(
                            session.getShop().getId(),
                            response.getTransactionId()
                    )
            );
        }

        session.setAwaitingConfirmation(false);

        session.setContextData(null);

        session.setCurrentIntent(
                command.getIntent()
        );

        response.setRequestId(requestId);

        response.setTranscript(transcript);

        response.setConfirmationRequired(false);

        return completeResponse(
                session,
                response,
                startedAt
        );
    }

    // CANCEL ACTION

    @Override
    public VoiceCommandResponse cancelAction(
            Long shopId,
            String sessionId,
            String requestId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        validateRequestId(requestId);

        return cancelPendingCommand(
                session,
                requestId,
                "cancel",
                System.nanoTime()
        );
    }

    private VoiceCommandResponse cancelPendingCommand(
            VoiceSession session,
            String requestId,
            String transcript,
            long startedAt
    ) {

        VoiceCommandResponse previous =
                findPreviousResponse(
                        session,
                        requestId
                );

        if (previous != null) {

            if (!Objects.equals(
                    previous.getTranscript(),
                    transcript
            )) {

                throw new DuplicateResourceException(
                        "Voice request ID is already in use"
                );
            }

            return previous;
        }

        boolean hadPendingAction =
                session.isAwaitingConfirmation();

        session.setAwaitingConfirmation(false);

        session.setContextData(null);

        session.setCurrentIntent(
                VoiceIntent.CANCEL
        );

        String message =
                hadPendingAction

                        ? responseGenerator.cancelled(
                        session.getLanguage()
                )

                        : responseGenerator.noPendingAction(
                        session.getLanguage()
                );

        VoiceCommandResponse response =
                baseResponse(
                        session,
                        requestId,
                        transcript,
                        VoiceIntent.CANCEL
                )
                        .success(true)
                        .actionCompleted(hadPendingAction)
                        .assistantMessage(message)
                        .build();

        return completeResponse(
                session,
                response,
                startedAt
        );
    }

    // CHANGE LANGUAGE

    @Override
    public VoiceSessionResponse changeLanguage(
            Long shopId,
            String sessionId,
            Language language
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        if (language == null) {

            throw new BadRequestException(
                    "Language is required"
            );
        }

        ensureNoPendingAction(session);

        session.setLanguage(language);

        session.setLastResponse(
                responseGenerator.greeting(language)
        );

        refreshSession(session);

        return toSessionResponse(
                voiceSessionRepository.save(session)
        );
    }

    // ASSIGN TRANSACTION TO SESSION

    @Override
    public VoiceSessionResponse assignTransaction(
            Long shopId,
            String sessionId,
            Long transactionId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        ensureNoPendingAction(session);

        if (transactionId == null) {

            session.setTransaction(null);

        } else {

            session.setTransaction(
                    findTransaction(
                            shopId,
                            transactionId
                    )
            );
        }

        refreshSession(session);

        return toSessionResponse(
                voiceSessionRepository.save(session)
        );
    }

    // RESET SESSION

    @Override
    public VoiceSessionResponse resetSession(
            Long shopId,
            String sessionId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        session.setTransaction(null);

        session.setContextData(null);

        session.setLastTranscript(null);

        session.setAwaitingConfirmation(false);

        session.setCurrentIntent(
                VoiceIntent.UNKNOWN
        );

        session.setLastResponse(
                responseGenerator.greeting(
                        session.getLanguage()
                )
        );

        refreshSession(session);

        return toSessionResponse(
                voiceSessionRepository.save(session)
        );
    }

    // GET COMMAND HISTORY

    @Override
    @Transactional(readOnly = true)
    public List<VoiceCommandResponse> getCommandHistory(
            Long shopId,
            String sessionId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        return voiceCommandLogRepository
                .findByVoiceSessionIdOrderByCreatedAtDesc(
                        session.getId()
                )
                .stream()
                .map(this::toCommandResponse)
                .toList();
    }

    // GET SUPPORTED COMMANDS

    @Override
    @Transactional(readOnly = true)
    public List<String> getSupportedCommands(
            Language language
    ) {

        return commandProcessor.supportedCommands(
                language
        );
    }

    // END SESSION

    @Override
    public void endSession(
            Long shopId,
            String sessionId
    ) {

        VoiceSession session =
                findSession(shopId, sessionId);

        session.setActive(false);

        session.setAwaitingConfirmation(false);

        session.setContextData(null);

        session.setExpiresAt(
                LocalDateTime.now()
        );

        voiceSessionRepository.save(session);
    }

    // CLEANUP EXPIRED SESSIONS

    @Override
    public void cleanupExpiredSessions() {

        List<VoiceSession> sessions =
                voiceSessionRepository
                        .findByActiveTrueAndExpiresAtBefore(
                                LocalDateTime.now()
                        );

        for (VoiceSession session : sessions) {

            session.setActive(false);

            session.setAwaitingConfirmation(false);

            session.setContextData(null);
        }

        voiceSessionRepository.saveAll(sessions);
    }

    // COMPLETE RESPONSE AND STORE COMMAND LOG

    private VoiceCommandResponse completeResponse(
            VoiceSession session,
            VoiceCommandResponse response,
            long startedAt
    ) {

        long processingTime =
                (System.nanoTime() - startedAt)
                        / 1_000_000;

        response.setProcessingTimeMs(
                processingTime
        );

        if (response.getSpokenResponse() == null) {

            response.setSpokenResponse(
                    response.getAssistantMessage()
            );
        }

        session.setLastTranscript(
                response.getTranscript()
        );

        session.setLastResponse(
                response.getAssistantMessage()
        );

        refreshSession(session);

        voiceSessionRepository.saveAndFlush(
                session
        );

        VoiceCommandLog log =
                new VoiceCommandLog();

        log.setVoiceSession(session);

        log.setTranscript(
                response.getTranscript()
        );

        log.setLanguage(
                response.getLanguage()
        );

        log.setIntent(
                response.getIntent()
        );

        log.setExtractedData(
                writeJson(response)
        );

        log.setAssistantResponse(
                response.getAssistantMessage()
        );

        log.setConfidenceScore(
                response.getConfidenceScore() == null
                        ? 1.0
                        : response.getConfidenceScore()
        );

        log.setSuccessful(
                response.isSuccess()
        );

        log.setConfirmationRequired(
                response.isConfirmationRequired()
        );

        log.setErrorMessage(
                response.getErrorMessage()
        );

        log.setProcessingTimeMs(
                processingTime
        );

        voiceCommandLogRepository.save(log);

        return response;
    }

    // FIND PREVIOUS REQUEST RESPONSE

    private VoiceCommandResponse findPreviousResponse(
            VoiceSession session,
            String requestId
    ) {

        List<VoiceCommandLog> logs =
                voiceCommandLogRepository
                        .findByVoiceSessionIdOrderByCreatedAtDesc(
                                session.getId()
                        );

        for (VoiceCommandLog log : logs) {

            VoiceCommandResponse response =
                    toCommandResponse(log);

            if (Objects.equals(
                    response.getRequestId(),
                    requestId
            )) {

                return response;
            }
        }

        return null;
    }

    // FIND AUTHORIZED SESSION

    private VoiceSession findSession(
            Long shopId,
            String sessionId
    ) {

        securityUtils.getAuthorizedShop(shopId);

        Long userId =
                securityUtils.getCurrentUserId();

        VoiceSession session =
                voiceSessionRepository
                        .findBySessionIdAndShopIdAndUserIdAndActiveTrue(
                                sessionId,
                                shopId,
                                userId
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Voice session not found"
                                )
                        );

        if (!session.getExpiresAt()
                .isAfter(LocalDateTime.now())) {

            throw new BadRequestException(
                    "Voice session expired. "
                            + "Please start a new session."
            );
        }

        return session;
    }

    // FIND AUTHORIZED TRANSACTION

    private Transaction findTransaction(
            Long shopId,
            Long transactionId
    ) {

        return transactionRepository
                .findByIdAndShopId(
                        transactionId,
                        shopId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Transaction not found"
                        )
                );
    }

    // PREVENT CHANGING PENDING COMMAND CONTEXT

    private void ensureNoPendingAction(
            VoiceSession session
    ) {

        if (session.isAwaitingConfirmation()) {

            throw new BadRequestException(
                    "Confirm or cancel the pending "
                            + "voice command first"
            );
        }
    }

    // VALIDATE REQUEST ID

    private void validateRequestId(
            String requestId
    ) {

        if (
                requestId == null

                        || requestId.isBlank()

                        || requestId.length() > 100
        ) {

            throw new BadRequestException(
                    "A valid unique request ID is required"
            );
        }
    }

    // REFRESH SESSION EXPIRATION

    private void refreshSession(
            VoiceSession session
    ) {

        session.setExpiresAt(
                LocalDateTime.now()
                        .plusMinutes(
                                SESSION_DURATION_MINUTES
                        )
        );
    }

    // BUILD BASE RESPONSE

    private VoiceCommandResponse.VoiceCommandResponseBuilder
    baseResponse(
            VoiceSession session,
            String requestId,
            String transcript,
            VoiceIntent intent
    ) {

        return VoiceCommandResponse.builder()
                .requestId(requestId)
                .sessionId(session.getSessionId())
                .transcript(transcript)
                .language(session.getLanguage())
                .intent(intent)
                .transactionId(
                        session.getTransaction() == null
                                ? null
                                : session.getTransaction()
                                .getId()
                )
                .confirmationRequired(false)
                .clarificationRequired(false)
                .actionCompleted(false);
    }

    // MAP SESSION RESPONSE

    private VoiceSessionResponse toSessionResponse(
            VoiceSession session
    ) {

        return VoiceSessionResponse.builder()
                .sessionId(
                        session.getSessionId()
                )
                .shopId(
                        session.getShop().getId()
                )
                .userId(
                        session.getUser().getId()
                )
                .transactionId(
                        session.getTransaction() == null
                                ? null
                                : session.getTransaction()
                                .getId()
                )
                .language(
                        session.getLanguage()
                )
                .currentIntent(
                        session.getCurrentIntent()
                )
                .assistantMessage(
                        session.getLastResponse()
                )
                .awaitingConfirmation(
                        session.isAwaitingConfirmation()
                )
                .active(
                        session.isActive()
                )
                .expiresAt(
                        session.getExpiresAt()
                )
                .createdAt(
                        session.getCreatedAt()
                )
                .build();
    }

    // MAP STORED COMMAND RESPONSE

    private VoiceCommandResponse toCommandResponse(
            VoiceCommandLog log
    ) {

        if (log.getExtractedData() != null
                && !log.getExtractedData().isBlank()) {

            return readJson(
                    log.getExtractedData(),
                    VoiceCommandResponse.class
            );
        }

        return VoiceCommandResponse.builder()
                .sessionId(
                        log.getVoiceSession()
                                .getSessionId()
                )
                .transcript(
                        log.getTranscript()
                )
                .language(
                        log.getLanguage()
                )
                .intent(
                        log.getIntent()
                )
                .assistantMessage(
                        log.getAssistantResponse()
                )
                .spokenResponse(
                        log.getAssistantResponse()
                )
                .success(
                        log.isSuccessful()
                )
                .confirmationRequired(
                        log.isConfirmationRequired()
                )
                .confidenceScore(
                        log.getConfidenceScore()
                )
                .processingTimeMs(
                        log.getProcessingTimeMs()
                )
                .errorMessage(
                        log.getErrorMessage()
                )
                .build();
    }

    // SERIALIZE JSON

    private String writeJson(Object value) {

        try {

            return objectMapper.writeValueAsString(
                    value
            );

        } catch (Exception exception) {

            throw new BusinessException(
                    "Unable to save voice command data"
            );
        }
    }

    // DESERIALIZE JSON

    private <T> T readJson(
            String value,
            Class<T> type
    ) {

        try {

            return objectMapper.readValue(
                    value,
                    type
            );

        } catch (Exception exception) {

            throw new BusinessException(
                    "Unable to read voice command data"
            );
        }
    }

    // INTERNAL PENDING COMMAND STRUCTURE

    public record PendingCommand(
            String requestId,
            ParsedVoiceCommand command
    ) {
    }
}