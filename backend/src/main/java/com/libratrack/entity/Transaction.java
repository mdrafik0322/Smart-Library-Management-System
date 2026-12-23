package com.libratrack.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "TRANSACTIONS")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TRANSACTION_ID")
    private Long transactionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BOOK_ID", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ISSUED_BY")
    private User issuedBy;

    @Column(name = "ISSUE_DATE", nullable = false)
    private LocalDate issueDate;

    @Column(name = "DUE_DATE", nullable = false)
    private LocalDate dueDate;

    @Column(name = "RETURN_DATE")
    private LocalDate returnDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "STATUS", length = 20)
    private TransactionStatus status = TransactionStatus.ISSUED;

    @Column(name = "FINE_AMOUNT", precision = 8, scale = 2)
    private BigDecimal fineAmount = BigDecimal.ZERO;

    @Column(name = "FINE_PAID")
    private Boolean finePaid = false;

    @Column(name = "REMARKS", length = 500)
    private String remarks;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;

    public boolean isOverdue() {
        return status == TransactionStatus.ISSUED && LocalDate.now().isAfter(dueDate);
    }
}
