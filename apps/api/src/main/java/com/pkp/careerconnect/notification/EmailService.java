package com.pkp.careerconnect.notification;

import com.pkp.careerconnect.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Transactional email. Locally it delivers to Mailpit (see infra/docker-compose.yml);
 * in production it points at the chosen provider's SMTP endpoint.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mail;
    private final AppProperties props;
    private final boolean logOnly;

    /**
     * @param logOnly dev-only switch (local profile): print emails to the console instead of sending them.
     */
    public EmailService(ObjectProvider<JavaMailSender> mail, AppProperties props,
                        @Value("${pkp.mail.log-only:false}") boolean logOnly) {
        this.mail = mail.getIfAvailable();
        this.props = props;
        this.logOnly = logOnly;
    }

    public void sendVerification(String to, String name, String token) {
        send(to, "Verify your email for PKP Career Connect",
                "Hello " + name + ",\n\nPlease confirm your email address:\n"
                        + props.webBaseUrl() + "/verify-email?token=" + token
                        + "\n\nThis link expires in " + props.verifyEmailTtl().toHours() + " hours.\n\nPKP Career Connect");
    }

    public void sendPasswordReset(String to, String name, String token) {
        send(to, "Reset your PKP Career Connect password",
                "Hello " + name + ",\n\nUse this link to choose a new password:\n"
                        + props.webBaseUrl() + "/reset-password?token=" + token
                        + "\n\nThis link expires in " + props.resetPasswordTtl().toMinutes() + " minutes."
                        + " If you did not ask for this, you can ignore this email.\n\nPKP Career Connect");
    }

    private void send(String to, String subject, String body) {
        if (logOnly || mail == null) {
            log.warn("[DEV ONLY - email not sent] To: {} | Subject: {}\n{}", to, subject, body);
            return;
        }
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setFrom(props.mailFrom());
        msg.setTo(to);
        msg.setSubject(subject);
        msg.setText(body);
        try {
            mail.send(msg);
        } catch (MailException e) {
            // Do not fail sign-up when the mail provider is down; the user can ask for a resend.
            log.warn("Email delivery failed for subject '{}': {}", subject, e.getMessage());
        }
    }
}
