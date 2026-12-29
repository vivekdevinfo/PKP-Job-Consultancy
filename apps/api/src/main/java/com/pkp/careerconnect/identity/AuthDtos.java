package com.pkp.careerconnect.identity;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Set;
import java.util.UUID;

/** Request and response bodies for /api/v1/auth and /api/v1/me. */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 128, message = "Use 8 to 128 characters") String password,
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @Pattern(regexp = "^\\+?[0-9 ]{10,15}$", message = "Enter a valid phone number") String phone,
            @NotNull Role role,
            @AssertTrue(message = "Please accept the terms") boolean acceptTerms,
            @AssertTrue(message = "Please accept the privacy notice") boolean acceptPrivacyNotice,
            boolean marketingOptIn) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
    }

    public record TokenRequest(@NotBlank @Size(max = 200) String token) {
    }

    public record EmailRequest(@NotBlank @Email String email) {
    }

    public record ResetPasswordRequest(
            @NotBlank @Size(max = 200) String token,
            @NotBlank @Size(min = 8, max = 128, message = "Use 8 to 128 characters") String password) {
    }

    public record MessageResponse(String message) {
    }

    public record MeResponse(UUID id, String email, String fullName, Set<Role> roles, boolean emailVerified) {
        static MeResponse of(User u) {
            return new MeResponse(u.getId(), u.getEmail(), u.getFullName(), u.getRoles(), u.getEmailVerifiedAt() != null);
        }
    }
}
