package com.libratrack.controller;

import com.libratrack.dto.request.IssueRequest;
import com.libratrack.dto.response.*;
import com.libratrack.entity.TransactionStatus;
import com.libratrack.security.CustomUserDetails;
import com.libratrack.service.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transactions")
public class TransactionController {

    private final TransactionService txnService;
    private final DashboardService   dashboardService;

    @PostMapping("/issue")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<TransactionResponse> issue(
        @Valid @RequestBody IssueRequest req,
        @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(txnService.issueBook(req, ((CustomUserDetails) ud).getUserId()));
    }

    @PostMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<ReturnResponse> returnBook(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(txnService.returnBook(id, ((CustomUserDetails) ud).getUserId()));
    }

    @GetMapping("/{id}/return-preview")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<ReturnPreviewResponse> preview(@PathVariable Long id) {
        return ResponseEntity.ok(txnService.previewReturn(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Page<TransactionResponse>> getAll(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0")  int page,
        @RequestParam(defaultValue = "15") int size) {
        TransactionStatus ts = (status != null && !status.isBlank())
            ? TransactionStatus.valueOf(status) : null;
        return ResponseEntity.ok(txnService.getAll(q, ts, PageRequest.of(page, size)));
    }

    @GetMapping("/my")
    public ResponseEntity<List<TransactionResponse>> my(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(dashboardService.getIssuedBooks(((CustomUserDetails) ud).getUserId()));
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStatsResponse> adminStats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }
}
