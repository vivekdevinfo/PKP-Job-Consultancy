package com.pkp.careerconnect.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.pkp.careerconnect.notification.EmailService;
import jakarta.servlet.http.Cookie;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

/**
 * Runs against a real PostgreSQL and Redis (local services, or the CI service containers).
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthFlowIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired StringRedisTemplate redis;
    @MockitoBean EmailService email;

    @BeforeEach
    void clearRateLimits() {
        Set<String> keys = redis.keys("rl:*");
        if (keys != null && !keys.isEmpty()) {
            redis.delete(keys);
        }
    }

    private static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    private static String registerBody(String email, String role, boolean acceptTerms) {
        return """
                {"email":"%s","password":"Str0ng-pass!","fullName":"Asha Test","phone":"+91 98765 43210",
                 "role":"%s","acceptTerms":%s,"acceptPrivacyNotice":true,"marketingOptIn":false}
                """.formatted(email, role, acceptTerms);
    }

    private void register(String email) throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody(email, "CANDIDATE", true)))
                .andExpect(status().isCreated());
    }

    private String capturedVerificationToken(String email) {
        ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(this.email).sendVerification(eq(email), anyString(), token.capture());
        return token.getValue();
    }

    private MvcResult login(String email, String password) throws Exception {
        return mvc.perform(post("/api/v1/auth/login").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)))
                .andReturn();
    }

    private void verifyEmail(String token) throws Exception {
        mvc.perform(post("/api/v1/auth/verify-email").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"token\":\"" + token + "\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void registerVerifyLoginMeLogout() throws Exception {
        String address = uniqueEmail();
        register(address);

        assertThat(login(address, "Str0ng-pass!").getResponse().getStatus()).isEqualTo(403);

        verifyEmail(capturedVerificationToken(address));

        MvcResult ok = login(address, "Str0ng-pass!");
        assertThat(ok.getResponse().getStatus()).isEqualTo(200);
        Cookie session = ok.getResponse().getCookie("PKP_SESSION");
        assertThat(session).isNotNull();
        assertThat(session.isHttpOnly()).isTrue();

        mvc.perform(get("/api/v1/me").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(address))
                .andExpect(jsonPath("$.roles[0]").value("CANDIDATE"))
                .andExpect(jsonPath("$.emailVerified").value(true));

        mvc.perform(post("/api/v1/auth/logout").with(csrf()).cookie(session))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/me").cookie(session))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void registrationRecordsConsentsAndAudit() throws Exception {
        String address = uniqueEmail();
        register(address);

        UUID userId = jdbc.queryForObject("select id from users where email = ?", UUID.class, address);
        assertThat(jdbc.queryForList("select purpose from consents where user_id = ?", String.class, userId))
                .containsExactlyInAnyOrder("TERMS", "PRIVACY_NOTICE");
        assertThat(jdbc.queryForObject(
                "select count(*) from audit_logs where actor_id = ? and action = 'USER_REGISTERED'", Integer.class, userId))
                .isEqualTo(1);
        String hash = jdbc.queryForObject("select password_hash from users where id = ?", String.class, userId);
        assertThat(hash).startsWith("$argon2id$");
    }

    @Test
    void duplicateEmailIsRejected() throws Exception {
        String address = uniqueEmail();
        register(address);
        mvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody(address.toUpperCase(), "CANDIDATE", true)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
    }

    @Test
    void validationErrorsAreReportedPerField() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody("not-an-email", "CANDIDATE", false)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.acceptTerms").value("Please accept the terms"));
    }

    @Test
    void staffRolesCannotSelfRegister() throws Exception {
        mvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody(uniqueEmail(), "ADMIN", true)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ROLE_NOT_ALLOWED"));
    }

    @Test
    void wrongPasswordIsUnauthorized() throws Exception {
        String address = uniqueEmail();
        register(address);
        verifyEmail(capturedVerificationToken(address));
        MvcResult bad = login(address, "wrong-password");
        assertThat(bad.getResponse().getStatus()).isEqualTo(401);
        assertThat(bad.getResponse().getContentAsString()).contains("INVALID_CREDENTIALS");
    }

    @Test
    void loginIsRateLimited() throws Exception {
        String address = uniqueEmail();
        register(address);
        verifyEmail(capturedVerificationToken(address));
        for (int i = 0; i < 5; i++) {
            login(address, "wrong-password");
        }
        assertThat(login(address, "Str0ng-pass!").getResponse().getStatus()).isEqualTo(429);
    }

    @Test
    void passwordResetFlowWorksOnceAndSignsOutOldSessions() throws Exception {
        String address = uniqueEmail();
        register(address);
        verifyEmail(capturedVerificationToken(address));
        Cookie oldSession = login(address, "Str0ng-pass!").getResponse().getCookie("PKP_SESSION");

        mvc.perform(post("/api/v1/auth/forgot-password").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + address + "\"}"))
                .andExpect(status().isAccepted());
        ArgumentCaptor<String> token = ArgumentCaptor.forClass(String.class);
        verify(email).sendPasswordReset(eq(address), anyString(), token.capture());

        String body = "{\"token\":\"%s\",\"password\":\"An0ther-pass!\"}".formatted(token.getValue());
        mvc.perform(post("/api/v1/auth/reset-password").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk());
        mvc.perform(post("/api/v1/auth/reset-password").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_TOKEN"));

        mvc.perform(get("/api/v1/me").cookie(oldSession)).andExpect(status().isUnauthorized());
        assertThat(login(address, "Str0ng-pass!").getResponse().getStatus()).isEqualTo(401);
        assertThat(login(address, "An0ther-pass!").getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    void forgotPasswordDoesNotRevealUnknownAccounts() throws Exception {
        mvc.perform(post("/api/v1/auth/forgot-password").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"" + uniqueEmail() + "\"}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.message").value("If an account exists for that email, we have sent a link to it."));
    }

    @Test
    void stateChangingRequestsNeedCsrfToken() throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON).content(registerBody(uniqueEmail(), "CANDIDATE", true)))
                .andExpect(status().isForbidden());
    }

    @Test
    void healthIsPublic() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk());
    }
}
