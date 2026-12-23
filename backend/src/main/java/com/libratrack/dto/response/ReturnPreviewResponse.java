package com.libratrack.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @Builder
public class ReturnPreviewResponse {
    private Long       transactionId;
    private String     memberName;
    private String     bookTitle;
    private LocalDate  issueDate;
    private LocalDate  dueDate;
    private LocalDate  today;
    private Integer    overdueDays;
    private BigDecimal fineAmount;
    private Boolean    hasFine;
}
