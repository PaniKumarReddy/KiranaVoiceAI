package com.kiranavoice.repository;

import com.kiranavoice.entity.VoiceCommandLog;
import com.kiranavoice.enums.VoiceIntent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoiceCommandLogRepository
        extends JpaRepository<VoiceCommandLog, Long> {

    List<VoiceCommandLog> findByVoiceSessionIdOrderByCreatedAtDesc(
            Long voiceSessionId
    );

    List<VoiceCommandLog> findByVoiceSessionIdAndIntent(
            Long voiceSessionId, VoiceIntent intent
    );

    List<VoiceCommandLog> findByVoiceSessionIdAndSuccessfulTrue(
            Long voiceSessionId
    );

    List<VoiceCommandLog> findByVoiceSessionIdAndSuccessfulFalse(
            Long voiceSessionId
    );

    long countByVoiceSessionId(Long voiceSessionId);

    long countByVoiceSessionIdAndSuccessfulTrue(
            Long voiceSessionId
    );

    long countByVoiceSessionIdAndSuccessfulFalse(
            Long voiceSessionId
    );
}