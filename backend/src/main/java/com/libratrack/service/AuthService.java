package com.libratrack.service;

import com.libratrack.dto.request.*;
import com.libratrack.dto.response.*;
import com.libratrack.entity.User;
import com.libratrack.exception.CustomExceptions.*;
import com.libratrack.repository.UserRepository;
import com.libratrack.security.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository     userRepo;
    private final JwtService         jwtService;
    private final PasswordEncoder    encoder;
    private final AuthenticationManager authManager;

    public AuthResponse login(LoginRequest req) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));

        User user = userRepo.findByEmail(req.getEmail())
            .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (!Boolean.TRUE.equals(user.getIsActive()))
            throw new BusinessException("Account is deactivated. Contact admin.");

        CustomUserDetails ud = new CustomUserDetails(user);
        String token = jwtService.generateToken(ud, user.getRole().name());

        return AuthResponse.builder()
            .token(token)
            .user(UserResponse.from(user))
            .build();
    }

    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new BusinessException("Email already registered: " + req.getEmail());

        User user = User.builder()
            .name(req.getName()).email(req.getEmail())
            .passwordHash(encoder.encode(req.getPassword()))
            .role(req.getRole() != null ? req.getRole() : User.Role.MEMBER)
            .department(req.getDepartment()).phone(req.getPhone())
            .isActive(true)
            .build();

        userRepo.save(user);
        return login(new LoginRequest(req.getEmail(), req.getPassword()));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        return UserResponse.from(userRepo.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("User not found")));
    }
}
