package com.libratrack.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "RESERVATIONS")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Reservation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RESERVATION_ID")
    private Long reservationId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BOOK_ID", nullable = false)
    private Book book;

    @CreationTimestamp
    @Column(name = "RESERVED_AT")
    private LocalDateTime reservedAt;

    @Column(name = "NOTIFIED_AT")
    private LocalDateTime notifiedAt;

    @Column(name = "EXPIRES_AT")
    private LocalDateTime expiresAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS", length = 20)
    private Status status = Status.PENDING;

    @Column(name = "QUEUE_POSITION", nullable = false)
    private Integer queuePosition;

    public enum Status { PENDING, NOTIFIED, FULFILLED, CANCELLED, EXPIRED }
}
