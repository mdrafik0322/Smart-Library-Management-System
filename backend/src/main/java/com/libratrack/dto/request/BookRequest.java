package com.libratrack.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class BookRequest {
    @NotBlank @Size(max=300) private String title;
    @NotBlank @Size(max=200) private String author;
    @Size(max=20)  private String isbn;
    @Size(max=100) private String category;
    @Size(max=200) private String publisher;
    private Integer publishYear;
    @Min(1) @Max(1000) private Integer totalCopies = 1;
    private Boolean isDigital = false;
    @Size(max=500) private String ebookUrl;
    private String description;
    @Size(max=500) private String coverImageUrl;
}
