package com.pkp.careerconnect.identity;

import com.pkp.careerconnect.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final AuthTokenRepository tokens;

    public TokenService(AuthTokenRepository tokens) {
        this.tokens = tokens;
    }

    /** Issues a new token, revoking earlier unused ones for the same purpose, and returns the raw value to email. */
    @Transactional
    public String issue(UUID userId, TokenPurpose purpose, Duration ttl) {
        tokens.invalidateAll(userId, purpose, Instant.now());
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokens.save(new AuthToken(userId, purpose, hash(raw), Instant.now().plus(ttl)));
        return raw;
    }

    /** Consumes a token and returns its user id, or fails with 400 if it is unknown, used or expired. */
    @Transactional
    public UUID consume(String raw, TokenPurpose purpose) {
        AuthToken token = tokens.findByTokenHashAndPurpose(hash(raw), purpose)
                .filter(t -> t.isUsable(Instant.now()))
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "INVALID_TOKEN",
                        "This link is invalid or has expired. Please request a new one."));
        token.markUsed();
        return token.getUserId();
    }

    static String hash(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
