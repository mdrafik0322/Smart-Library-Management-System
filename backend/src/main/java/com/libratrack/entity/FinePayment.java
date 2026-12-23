package com.libratrack.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "FINE_PAYMENTS")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FinePayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PAYMENT_ID")
    private Long paymentId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "TRANSACTION_ID", nullable = false)
    private Transaction transaction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    @Column(name = "AMOUNT_PAID", precision = 8, scale = 2, nullable = false)
    private BigDecimal amountPaid;

    @Enumerated(EnumType.STRING)
    @Column(name = "PAYMENT_MODE", length = 30)
    private PaymentMode paymentMode;

    @CreationTimestamp
    @Column(name = "PAID_AT")
    private LocalDateTime paidAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PROCESSED_BY")
    private User processedBy;

    @Column(name = "REMARKS", length = 300)
    private String remarks;

    public enum PaymentMode { CASH, UPI, CARD, WAIVED }
}
