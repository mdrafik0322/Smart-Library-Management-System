package com.libratrack.controller;

import com.libratrack.dto.request.ReservationRequest;
import com.libratrack.dto.response.ReservationResponse;
import com.libratrack.security.CustomUserDetails;
import com.libratrack.service.ReservationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@Tag(name = "Reservations")
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<List<ReservationResponse>> getAll() {
        return ResponseEntity.ok(reservationService.getAll());
    }

    @PostMapping
    public ResponseEntity<ReservationResponse> reserve(
        @Valid @RequestBody ReservationRequest req,
        @AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(reservationService.reserve(((CustomUserDetails) ud).getUserId(), req));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Void> cancel(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails ud) {
        reservationService.cancel(id, ((CustomUserDetails) ud).getUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReservationResponse>> my(@AuthenticationPrincipal UserDetails ud) {
        return ResponseEntity.ok(reservationService.getMy(((CustomUserDetails) ud).getUserId()));
    }
}
