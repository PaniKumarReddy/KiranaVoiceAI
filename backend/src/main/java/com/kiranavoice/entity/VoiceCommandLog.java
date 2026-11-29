package com.kiranavoice.entity;

import com.kiranavoice.enums.Language;
import com.kiranavoice.enums.VoiceIntent;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "voice_command_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VoiceCommandLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "voice_session_id", nullable = false)
    private VoiceSession voiceSession;

    @Column(columnDefinition = "TEXT")
    private String transcript;

    @Enumerated(EnumType.STRING)
    private Language language;

    @Enumerated(EnumType.STRING)
    private VoiceIntent intent;

    @Column(columnDefinition = "TEXT")
    private String extractedData;

    @Column(columnDefinition = "TEXT")
    private String assistantResponse;

    private Double confidenceScore;

    @Builder.Default
    private boolean successful = false;

    @Builder.Default
    private boolean confirmationRequired = false;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    private Long processingTimeMs;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
    }
}