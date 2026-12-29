package com.pkp.careerconnect.privacy;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/** A record that a user accepted a specific version of a notice for a specific purpose. */
@Entity
@Table(name = "consents")
public class Consent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConsentPurpose purpose;

    @Column(name = "notice_version", nullable = false)
    private String noticeVersion;

    @Column(name = "granted_at", nullable = false)
    private Instant grantedAt = Instant.now();

    @Column(name = "withdrawn_at")
    private Instant withdrawnAt;

    protected Consent() {
    }

    public Consent(UUID userId, ConsentPurpose purpose, String noticeVersion) {
        this.userId = userId;
        this.purpose = purpose;
        this.noticeVersion = noticeVersion;
    }

    public void withdraw() {
        if (withdrawnAt == null) {
            withdrawnAt = Instant.now();
        }
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public ConsentPurpose getPurpose() { return purpose; }
    public String getNoticeVersion() { return noticeVersion; }
    public Instant getGrantedAt() { return grantedAt; }
    public Instant getWithdrawnAt() { return withdrawnAt; }
}
