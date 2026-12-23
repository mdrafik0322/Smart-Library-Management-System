package com.libratrack.dto.response;

import com.libratrack.entity.Book;
import lombok.*;

@Data @Builder
public class BookResponse {
    private Long    id;
    private String  title;
    private String  author;
    private String  isbn;
    private String  category;
    private String  publisher;
    private Integer publishYear;
    private Integer totalCopies;
    private Integer availableCopies;
    private Boolean isDigital;
    private String  ebookUrl;
    private Integer downloadCount;
    private String  description;
    private String  coverImageUrl;

    public static BookResponse from(Book b) {
        return BookResponse.builder()
            .id(b.getBookId()).title(b.getTitle()).author(b.getAuthor())
            .isbn(b.getIsbn()).category(b.getCategory()).publisher(b.getPublisher())
            .publishYear(b.getPublishYear()).totalCopies(b.getTotalCopies())
            .availableCopies(b.getAvailableCopies()).isDigital(b.getIsDigital())
            .ebookUrl(b.getEbookUrl()).downloadCount(b.getDownloadCount())
            .description(b.getDescription()).coverImageUrl(b.getCoverImageUrl())
            .build();
    }
}
