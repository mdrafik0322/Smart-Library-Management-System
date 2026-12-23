package com.libratrack.dto.response;

import lombok.*;

@Data @Builder
public class AvailabilityResponse {
    private Long    bookId;
    private Integer totalCopies;
    private Integer availableCopies;
    private Boolean available;
    private Integer queueSize;
    private Integer estimatedWaitDays;
}
