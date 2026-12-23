package com.libratrack.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.*;
import io.swagger.v3.oas.annotations.security.*;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title       = "LibraTrack API",
        version     = "1.0.0",
        description = "Smart Library Management System — REST API",
        contact     = @Contact(name = "LibraTrack", email = "dev@libratrack.com")
    ),
    servers = { @Server(url = "http://localhost:8080", description = "Local Dev") },
    security  = @SecurityRequirement(name = "bearerAuth")
)
@SecurityScheme(
    name         = "bearerAuth",
    type         = SecuritySchemeType.HTTP,
    scheme       = "bearer",
    bearerFormat = "JWT"
)
public class SwaggerConfig {

    @Bean
    public GroupedOpenApi publicApi() {
        return GroupedOpenApi.builder().group("01-public")
            .pathsToMatch("/api/auth/**").build();
    }

    @Bean
    public GroupedOpenApi memberApi() {
        return GroupedOpenApi.builder().group("02-member")
            .pathsToMatch("/api/dashboard/**", "/api/transactions/my",
                          "/api/fines/my", "/api/reservations/my").build();
    }

    @Bean
    public GroupedOpenApi adminApi() {
        return GroupedOpenApi.builder().group("03-admin")
            .pathsToMatch("/api/books/**", "/api/transactions/**",
                          "/api/fines/**", "/api/reservations/**").build();
    }
}
