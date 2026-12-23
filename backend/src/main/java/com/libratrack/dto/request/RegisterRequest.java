package com.libratrack.dto.request;

import com.libratrack.entity.User;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank @Size(min = 2, max = 120) private String name;
    @NotBlank @Email                    private String email;
    @NotBlank @Size(min = 6, max = 100) private String password;
    private User.Role role;
    @Size(max = 20)  private String phone;
    @Size(max = 100) private String department;
}
