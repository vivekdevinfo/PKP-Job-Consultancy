package com.pkp.careerconnect.identity;

import com.pkp.careerconnect.common.ClientInfo;
import com.pkp.careerconnect.common.RateLimiter;
import com.pkp.careerconnect.identity.AuthDtos.EmailRequest;
import com.pkp.careerconnect.identity.AuthDtos.LoginRequest;
import com.pkp.careerconnect.identity.AuthDtos.MeResponse;
import com.pkp.careerconnect.identity.AuthDtos.MessageResponse;
import com.pkp.careerconnect.identity.AuthDtos.RegisterRequest;
import com.pkp.careerconnect.identity.AuthDtos.ResetPasswordRequest;
import com.pkp.careerconnect.identity.AuthDtos.TokenRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private static final MessageResponse CHECK_INBOX =
            new MessageResponse("If an account exists for that email, we have sent a link to it.");

    private final AuthService auth;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final RateLimiter limiter;
    private final ChangeSessionIdAuthenticationStrategy fixation = new ChangeSessionIdAuthenticationStrategy();

    public AuthController(AuthService auth, AuthenticationManager authenticationManager,
                          SecurityContextRepository contextRepository, RateLimiter limiter) {
        this.auth = auth;
        this.authenticationManager = authenticationManager;
        this.contextRepository = contextRepository;
        this.limiter = limiter;
    }

    /** Lets the browser obtain the XSRF-TOKEN cookie before its first state-changing call. */
    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse register(@Valid @RequestBody RegisterRequest req, HttpServletRequest http) {
        ClientInfo client = ClientInfo.from(http);
        limiter.check("register", client.ip(), 10, Duration.ofHours(1));
        auth.register(req, client);
        return new MessageResponse("Account created. Please check your email to verify your address.");
    }

    @PostMapping("/verify-email")
    public MessageResponse verifyEmail(@Valid @RequestBody TokenRequest req, HttpServletRequest http) {
        auth.verifyEmail(req.token(), ClientInfo.from(http));
        return new MessageResponse("Email verified. You can now sign in.");
    }

    @PostMapping("/resend-verification")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public MessageResponse resend(@Valid @RequestBody EmailRequest req, HttpServletRequest http) {
        ClientInfo client = ClientInfo.from(http);
        limiter.check("resend", client.ip(), 5, Duration.ofHours(1));
        auth.resendVerification(req.email(), client);
        return CHECK_INBOX;
    }

    @PostMapping("/forgot-password")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public MessageResponse forgot(@Valid @RequestBody EmailRequest req, HttpServletRequest http) {
        ClientInfo client = ClientInfo.from(http);
        limiter.check("forgot", client.ip(), 5, Duration.ofHours(1));
        auth.forgotPassword(req.email(), client);
        return CHECK_INBOX;
    }

    @PostMapping("/reset-password")
    public MessageResponse reset(@Valid @RequestBody ResetPasswordRequest req, HttpServletRequest http) {
        auth.resetPassword(req.token(), req.password(), ClientInfo.from(http));
        return new MessageResponse("Password updated. Please sign in with your new password.");
    }

    @PostMapping("/login")
    public MeResponse login(@Valid @RequestBody LoginRequest req, HttpServletRequest http, HttpServletResponse res) {
        ClientInfo client = ClientInfo.from(http);
        String email = req.email().trim().toLowerCase();
        limiter.check("login", client.ip() + ":" + email, 5, Duration.ofMinutes(15));

        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, req.password()));

        http.getSession(true);
        fixation.onAuthentication(authentication, http, res);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, http, res);

        auth.recordLogin(email, client);
        return MeResponse.of(auth.current(email));
    }
}
