package com.libratrack.dto.response;

import com.libratrack.entity.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.*;

// ── Auth ──────────────────────────────────────────────────────────
@Data @Builder
public class AuthResponse {
    private String       token;
    private UserResponse user;
}
