-- Identity, consent and audit tables (blueprint section 5, Phase 1).

CREATE TABLE users (
    id                uuid PRIMARY KEY,
    email             text        NOT NULL CHECK (email = lower(email)),
    full_name         text        NOT NULL CHECK (length(full_name) BETWEEN 2 AND 120),
    phone             text,
    password_hash     text        NOT NULL,
    status            text        NOT NULL DEFAULT 'PENDING_VERIFICATION'
                      CHECK (status IN ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED')),
    email_verified_at timestamptz,
    last_login_at     timestamptz,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now()
);
-- Emails are stored lower-cased by the application; the index makes uniqueness case-insensitive.
CREATE UNIQUE INDEX users_email_uq ON users (lower(email));

CREATE TABLE roles (
    code        text PRIMARY KEY,
    description text NOT NULL
);

INSERT INTO roles (code, description) VALUES
    ('CANDIDATE',   'Job seeker'),
    ('EMPLOYER',    'Employer or company member'),
    ('RECRUITER',   'PKP recruiter'),
    ('CONSULTANT',  'PKP career consultant'),
    ('ADMIN',       'PKP administrator'),
    ('SUPER_ADMIN', 'PKP super administrator');

CREATE TABLE user_roles (
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role_code  text NOT NULL REFERENCES roles (code),
    granted_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, role_code)
);

-- Only a SHA-256 hash of each token is stored, never the token itself.
CREATE TABLE auth_tokens (
    id         uuid PRIMARY KEY,
    user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    purpose    text NOT NULL CHECK (purpose IN ('VERIFY_EMAIL', 'RESET_PASSWORD')),
    token_hash text NOT NULL UNIQUE,
    expires_at timestamptz NOT NULL,
    used_at    timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_tokens_user_idx ON auth_tokens (user_id, purpose);

CREATE TABLE consents (
    id             uuid PRIMARY KEY,
    user_id        uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    purpose        text NOT NULL
                   CHECK (purpose IN ('TERMS', 'PRIVACY_NOTICE', 'SHARE_PROFILE_WITH_EMPLOYER', 'MARKETING')),
    notice_version text NOT NULL,
    granted_at     timestamptz NOT NULL DEFAULT now(),
    withdrawn_at   timestamptz
);
CREATE INDEX consents_user_idx ON consents (user_id, purpose);

-- Append-only: the application never updates or deletes rows here.
CREATE TABLE audit_logs (
    id          bigserial PRIMARY KEY,
    actor_id    uuid,
    action      text        NOT NULL,
    entity_type text        NOT NULL,
    entity_id   text,
    details     jsonb,
    ip          text,
    user_agent  text,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_entity_idx ON audit_logs (entity_type, entity_id);
CREATE INDEX audit_logs_actor_idx  ON audit_logs (actor_id, created_at DESC);
