package com.libratrack.controller;

import com.libratrack.dto.response.MemberLookupResponse;
import com.libratrack.service.TransactionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users")
public class UserController {

    private final TransactionService txnService;

    @GetMapping("/lookup")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public ResponseEntity<MemberLookupResponse> lookup(@RequestParam String q) {
        return ResponseEntity.ok(txnService.lookupMember(q));
    }
}
