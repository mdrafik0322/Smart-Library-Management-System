package com.libratrack.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class IssueRequest {
    @NotNull private Long memberId;
    @NotNull private Long bookId;
    @NotNull @Future private LocalDate dueDate;
}
