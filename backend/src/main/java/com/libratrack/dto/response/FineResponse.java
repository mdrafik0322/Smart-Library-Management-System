package com.libratrack.dto.response;

import com.libratrack.entity.Transaction;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Data @Builder
public class FineResponse {
    private Long       transactionId;
    private String     memberName;
    private String     memberEmail;
    private String     bookTitle;
    private LocalDate  issueDate;
    private LocalDate  dueDate;
    private LocalDate  returnDate;
    private BigDecimal fineAmount;
    private Boolean    finePaid;
    private Integer    overdueDays;

    public static FineResponse from(Transaction t) {
        long overdue = t.getDueDate().until(
            t.getReturnDate() != null ? t.getReturnDate() : LocalDate.now(), ChronoUnit.DAYS);
        return FineResponse.builder()
            .transactionId(t.getTransactionId())
            .memberName(t.getUser().getName())
            .memberEmail(t.getUser().getEmail())
            .bookTitle(t.getBook().getTitle())
            .issueDate(t.getIssueDate()).dueDate(t.getDueDate())
            .returnDate(t.getReturnDate())
            .fineAmount(t.getFineAmount()).finePaid(t.getFinePaid())
            .overdueDays((int) Math.max(0, overdue))
            .build();
    }
}
