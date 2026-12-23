package com.libratrack.dto.response;

import com.libratrack.entity.Reservation;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder
public class ReservationResponse {
    private Long          reservationId;
    private Long          userId;
    private String        memberName;
    private String        memberEmail;
    private Long          bookId;
    private String        bookTitle;
    private LocalDateTime reservedAt;
    private LocalDateTime notifiedAt;
    private LocalDateTime expiresAt;
    private String        status;
    private Integer       queuePosition;

    public static ReservationResponse from(Reservation r) {
        return ReservationResponse.builder()
            .reservationId(r.getReservationId())
            .userId(r.getUser().getUserId())
            .memberName(r.getUser().getName())
            .memberEmail(r.getUser().getEmail())
            .bookId(r.getBook().getBookId())
            .bookTitle(r.getBook().getTitle())
            .reservedAt(r.getReservedAt()).notifiedAt(r.getNotifiedAt())
            .expiresAt(r.getExpiresAt())
            .status(r.getStatus().name())
            .queuePosition(r.getQueuePosition())
            .build();
    }
}
