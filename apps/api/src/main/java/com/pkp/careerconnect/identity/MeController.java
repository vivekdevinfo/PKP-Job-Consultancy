package com.pkp.careerconnect.identity;

import com.pkp.careerconnect.identity.AuthDtos.MeResponse;
import java.security.Principal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/me")
public class MeController {

    private final AuthService auth;

    public MeController(AuthService auth) {
        this.auth = auth;
    }

    @GetMapping
    public MeResponse me(Principal principal) {
        return MeResponse.of(auth.current(principal.getName()));
    }
}
