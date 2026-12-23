package com.libratrack.controller;

import com.libratrack.dto.request.FineCollectRequest;
import com.libratrack.dto.response.FineResponse;
import com.libratrack.security.CustomUserDetails;
import com.libratrack.service.*;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
@Tag(name = "Fines")
public class FineController {

    private final FineService   fineService;
    private final ReportService reportService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<List<FineResponse>> getAll(@RequestParam(defaultValue="UNPAID") String paid) {
        return ResponseEntity.ok(fineService.getAll(paid));
    }

    @GetMapping("/my")
    public ResponseEntity<List<FineResponse>> getMy(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(fineService.getMy(((CustomUserDetails) ud).getUserId()));
    }

    @PostMapping("/{id}/waive")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Void> waive(@PathVariable Long id) {
        fineService.waiveFine(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/collect")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<Void> collect(
        @Valid @RequestBody FineCollectRequest req,
        @AuthenticationPrincipal UserDetails ud) {
        fineService.collectPayment(req, ((CustomUserDetails) ud).getUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/report/pdf")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<byte[]> downloadReport(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) throws IOException {
        byte[] pdf = reportService.generateFineReport(from, to);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"libratrack-fines-%s.pdf\"".formatted(LocalDate.now()))
            .contentType(MediaType.APPLICATION_PDF)
            .body(pdf);
    }
}
