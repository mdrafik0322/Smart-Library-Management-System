package com.libratrack.dto.response;

import com.libratrack.entity.User;
import lombok.*;

@Data @Builder
public class UserResponse {
    private Long    userId;
    private String  name;
    private String  email;
    private String  role;
    private String  phone;
    private String  department;
    private Boolean isActive;

    public static UserResponse from(User u) {
        return UserResponse.builder()
            .userId(u.getUserId()).name(u.getName()).email(u.getEmail())
            .role(u.getRole().name()).phone(u.getPhone())
            .department(u.getDepartment()).isActive(u.getIsActive())
            .build();
    }
}
