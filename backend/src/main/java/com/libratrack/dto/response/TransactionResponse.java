package com.libratrack.dto.response;

import com.libratrack.entity.Transaction;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @Builder
public class TransactionResponse {
    private Long       transactionId;
    private Long       userId;
    private String     memberName;
    private String     memberEmail;
    private Long       bookId;
    private String     bookTitle;
    private String     isbn;
    private String     authorName;
    private LocalDate  issueDate;
    private LocalDate  dueDate;
    private LocalDate  returnDate;
    private String     status;
    private BigDecimal fineAmount;
    private Boolean    finePaid;
    private Boolean    isOverdue;

    public static TransactionResponse from(Transaction t) {
        return TransactionResponse.builder()
            .transactionId(t.getTransactionId())
            .userId(t.getUser().getUserId())
            .memberName(t.getUser().getName())
            .memberEmail(t.getUser().getEmail())
            .bookId(t.getBook().getBookId())
            .bookTitle(t.getBook().getTitle())
            .isbn(t.getBook().getIsbn())
            .authorName(t.getBook().getAuthor())
            .issueDate(t.getIssueDate()).dueDate(t.getDueDate())
            .returnDate(t.getReturnDate())
            .status(t.getStatus().name())
            .fineAmount(t.getFineAmount())
            .finePaid(t.getFinePaid())
            .isOverdue(t.isOverdue())
            .build();
    }
}
