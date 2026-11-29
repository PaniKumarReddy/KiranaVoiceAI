package com.kiranavoice.repository;

import com.kiranavoice.entity.VoiceSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoiceSessionRepository
        extends JpaRepository<VoiceSession, Long> {

    Optional<VoiceSession> findBySessionId(String sessionId);

    Optional<VoiceSession> findBySessionIdAndActiveTrue(
            String sessionId
    );

    Optional<VoiceSession> findBySessionIdAndShopIdAndUserIdAndActiveTrue(
            String sessionId, Long shopId, Long userId
    );

    List<VoiceSession> findByShopIdAndUserIdAndActiveTrue(
            Long shopId, Long userId
    );

    List<VoiceSession> findByShopIdAndUserIdOrderByCreatedAtDesc(
            Long shopId, Long userId
    );

    List<VoiceSession> findByActiveTrueAndExpiresAtBefore(
            LocalDateTime dateTime
    );

    List<VoiceSession> findByShopIdAndUserIdAndAwaitingConfirmationTrueAndActiveTrue(
            Long shopId, Long userId
    );
}