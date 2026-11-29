package com.kiranavoice.entity;

import com.kiranavoice.enums.Language;
import com.kiranavoice.enums.VoiceIntent;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "voice_sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VoiceSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String sessionId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private Shop shop;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id")
    private Transaction transaction;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Language language = Language.ENGLISH;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private VoiceIntent currentIntent = VoiceIntent.UNKNOWN;

    @Column(columnDefinition = "TEXT")
    private String contextData;

    @Column(columnDefinition = "TEXT")
    private String lastTranscript;

    @Column(columnDefinition = "TEXT")
    private String lastResponse;

    @Builder.Default
    private boolean awaitingConfirmation = false;

    @Builder.Default
    private boolean active = true;

    private LocalDateTime expiresAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @Version
    private Long version;

    @PrePersist
    public void onCreate() {

        createdAt = LocalDateTime.now();
        updatedAt = createdAt;

        if (expiresAt == null) {
            expiresAt = createdAt.plusMinutes(30);
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}