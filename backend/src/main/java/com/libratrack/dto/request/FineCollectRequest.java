package com.libratrack.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class FineCollectRequest {
    @NotNull  private Long   transactionId;
    @NotBlank private String paymentMode;
    @Size(max=300) private String remarks;
}
