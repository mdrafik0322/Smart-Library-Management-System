package com.libratrack.dto.response;

import lombok.*;

@Data @Builder
public class DashboardStatsResponse {
    private Integer issuedCount;
    private Integer dueSoonCount;
    private Integer overdueCount;
    private Integer reservationCount;
    private Long    totalMembers;
    private Long    totalBooks;
    private Long    finesCollected;
    private Long    finesPending;
    private Long    newBooksThisMonth;
}
