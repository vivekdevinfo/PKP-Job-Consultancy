package com.pkp.careerconnect.audit;

import com.pkp.careerconnect.common.ClientInfo;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

/**
 * Writes append-only audit records. Never put passwords, tokens or full documents in {@code details}.
 */
@Service
public class AuditService {

    private final JdbcTemplate jdbc;
    private final JsonMapper json;

    public AuditService(JdbcTemplate jdbc, JsonMapper json) {
        this.jdbc = jdbc;
        this.json = json;
    }

    public void record(UUID actorId, String action, String entityType, Object entityId,
                       Map<String, ?> details, ClientInfo client) {
        jdbc.update("""
                INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, details, ip, user_agent)
                VALUES (?, ?, ?, ?, CAST(? AS jsonb), ?, ?)
                """,
                actorId, action, entityType, entityId == null ? null : entityId.toString(),
                details == null ? null : json.writeValueAsString(details),
                client == null ? null : client.ip(),
                client == null ? null : client.userAgent());
    }
}
