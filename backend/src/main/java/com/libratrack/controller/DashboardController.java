package com.libratrack.controller;

import com.libratrack.dto.response.*;
import com.libratrack.security.CustomUserDetails;
import com.libratrack.service.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> stats(@AuthenticationPrincipal UserDetails ud) {
        Long uid  = ((CustomUserDetails) ud).getUserId();
        boolean isAdmin = ud.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_LIBRARIAN"));
        return ResponseEntity.ok(isAdmin
            ? dashboardService.getAdminStats()
            : dashboardService.getMemberStats(uid));
    }

    @GetMapping("/issued-books")
    public ResponseEntity<List<TransactionResponse>> issuedBooks(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(dashboardService.getIssuedBooks(((CustomUserDetails) ud).getUserId()));
    }
}
