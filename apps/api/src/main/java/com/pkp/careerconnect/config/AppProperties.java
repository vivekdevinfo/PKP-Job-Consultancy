package com.pkp.careerconnect.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Settings under {@code pkp.*}. Business details stay placeholders until the founder supplies them.
 */
@ConfigurationProperties(prefix = "pkp")
public record AppProperties(
        String webBaseUrl,
        String mailFrom,
        String privacyNoticeVersion,
        String termsVersion,
        Duration verifyEmailTtl,
        Duration resetPasswordTtl) {
}
