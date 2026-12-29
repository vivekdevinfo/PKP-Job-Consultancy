package com.pkp.careerconnect.common;

import jakarta.servlet.http.HttpServletRequest;

/** Caller details recorded in audit logs and used as rate-limit keys. */
public record ClientInfo(String ip, String userAgent) {

    public static ClientInfo from(HttpServletRequest request) {
        // Behind the load balancer, server.forward-headers-strategy resolves the real client address.
        String ua = request.getHeader("User-Agent");
        return new ClientInfo(request.getRemoteAddr(), ua == null ? null : ua.substring(0, Math.min(ua.length(), 300)));
    }
}
