package com.libratrack.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @Builder
public class ReturnResponse {
    private Long       transactionId;
    private String     bookTitle;
    private String     memberName;
    private LocalDate  returnDate;
    private BigDecimal fineAmount;
    private Integer    overdueDays;
    private Boolean    finePaid;
}
