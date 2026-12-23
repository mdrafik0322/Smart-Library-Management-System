package com.libratrack.dto.response;

import lombok.*;

@Data @Builder
public class MemberLookupResponse {
    private Long    userId;
    private String  name;
    private String  email;
    private String  department;
    private Integer activeBooksCount;
    private Boolean hasPendingFine;
    private Double  pendingFineAmount;
    private Boolean eligible;
}
