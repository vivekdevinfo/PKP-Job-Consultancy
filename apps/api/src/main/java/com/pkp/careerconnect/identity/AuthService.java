package com.pkp.careerconnect.identity;

import com.pkp.careerconnect.audit.AuditService;
import com.pkp.careerconnect.common.ApiException;
import com.pkp.careerconnect.common.ClientInfo;
import com.pkp.careerconnect.config.AppProperties;
import com.pkp.careerconnect.identity.AuthDtos.RegisterRequest;
import com.pkp.careerconnect.notification.EmailService;
import com.pkp.careerconnect.privacy.Consent;
import com.pkp.careerconnect.privacy.ConsentPurpose;
import com.pkp.careerconnect.privacy.ConsentRepository;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.session.FindByIndexNameSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final ConsentRepository consents;
    private final TokenService tokens;
    private final PasswordEncoder encoder;
    private final EmailService email;
    private final AuditService audit;
    private final AppProperties props;
    private final ObjectProvider<FindByIndexNameSessionRepository<?>> sessions;

    public AuthService(UserRepository users, ConsentRepository consents, TokenService tokens,
                       PasswordEncoder encoder, EmailService email, AuditService audit, AppProperties props,
                       ObjectProvider<FindByIndexNameSessionRepository<?>> sessions) {
        this.users = users;
        this.consents = consents;
        this.tokens = tokens;
        this.encoder = encoder;
        this.email = email;
        this.audit = audit;
        this.props = props;
        this.sessions = sessions;
    }

    @Transactional
    public User register(RegisterRequest req, ClientInfo client) {
        if (!req.role().selfRegistrable()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "ROLE_NOT_ALLOWED", "Choose job seeker or employer.");
        }
        String normalised = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(normalised)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN",
                    "An account with this email already exists. Try signing in or resetting your password.");
        }
        User user = users.save(new User(normalised, req.fullName().trim(),
                req.phone() == null || req.phone().isBlank() ? null : req.phone().trim(),
                encoder.encode(req.password()), req.role()));

        consents.save(new Consent(user.getId(), ConsentPurpose.TERMS, props.termsVersion()));
        consents.save(new Consent(user.getId(), ConsentPurpose.PRIVACY_NOTICE, props.privacyNoticeVersion()));
        if (req.marketingOptIn()) {
            consents.save(new Consent(user.getId(), ConsentPurpose.MARKETING, props.privacyNoticeVersion()));
        }

        String token = tokens.issue(user.getId(), TokenPurpose.VERIFY_EMAIL, props.verifyEmailTtl());
        email.sendVerification(user.getEmail(), user.getFullName(), token);
        audit.record(user.getId(), "USER_REGISTERED", "user", user.getId(),
                Map.of("role", req.role().name(), "marketingOptIn", req.marketingOptIn()), client);
        return user;
    }

    @Transactional
    public void verifyEmail(String rawToken, ClientInfo client) {
        UUID userId = tokens.consume(rawToken, TokenPurpose.VERIFY_EMAIL);
        User user = users.findById(userId).orElseThrow();
        user.markEmailVerified();
        audit.record(userId, "EMAIL_VERIFIED", "user", userId, null, client);
    }

    /** Silent when the address is unknown or already verified, so the endpoint cannot be used to probe accounts. */
    @Transactional
    public void resendVerification(String address, ClientInfo client) {
        users.findByEmailIgnoreCase(address.trim())
                .filter(u -> u.getStatus() == UserStatus.PENDING_VERIFICATION)
                .ifPresent(u -> {
                    String token = tokens.issue(u.getId(), TokenPurpose.VERIFY_EMAIL, props.verifyEmailTtl());
                    email.sendVerification(u.getEmail(), u.getFullName(), token);
                    audit.record(u.getId(), "VERIFICATION_RESENT", "user", u.getId(), null, client);
                });
    }

    /** Silent when the address is unknown, for the same reason. */
    @Transactional
    public void forgotPassword(String address, ClientInfo client) {
        users.findByEmailIgnoreCase(address.trim())
                .filter(u -> u.getStatus() == UserStatus.ACTIVE || u.getStatus() == UserStatus.PENDING_VERIFICATION)
                .ifPresent(u -> {
                    String token = tokens.issue(u.getId(), TokenPurpose.RESET_PASSWORD, props.resetPasswordTtl());
                    email.sendPasswordReset(u.getEmail(), u.getFullName(), token);
                    audit.record(u.getId(), "PASSWORD_RESET_REQUESTED", "user", u.getId(), null, client);
                });
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword, ClientInfo client) {
        UUID userId = tokens.consume(rawToken, TokenPurpose.RESET_PASSWORD);
        User user = users.findById(userId).orElseThrow();
        if (user.getStatus() == UserStatus.SUSPENDED || user.getStatus() == UserStatus.DELETED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ACCOUNT_SUSPENDED", "This account cannot be reset. Please contact support.");
        }
        user.changePassword(encoder.encode(newPassword));
        // The emailed link proves control of the address.
        user.markEmailVerified();
        signOutEverywhere(user.getEmail());
        audit.record(userId, "PASSWORD_RESET", "user", userId, null, client);
    }

    @Transactional
    public void recordLogin(String address, ClientInfo client) {
        users.findByEmailIgnoreCase(address).ifPresent(u -> {
            u.recordLogin();
            audit.record(u.getId(), "LOGIN", "user", u.getId(), null, client);
        });
    }

    @Transactional(readOnly = true)
    public User current(String address) {
        return users.findByEmailIgnoreCase(address)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Please sign in."));
    }

    private void signOutEverywhere(String principal) {
        FindByIndexNameSessionRepository<?> repo = sessions.getIfAvailable();
        if (repo != null) {
            repo.findByPrincipalName(principal).keySet().forEach(repo::deleteById);
        }
    }
}
