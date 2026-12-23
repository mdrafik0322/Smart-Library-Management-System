package com.libratrack.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "BOOKS")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BOOK_ID")
    private Long bookId;

    @Column(name = "TITLE", nullable = false, length = 300)
    private String title;

    @Column(name = "AUTHOR", nullable = false, length = 200)
    private String author;

    @Column(name = "ISBN", unique = true, length = 20)
    private String isbn;

    @Column(name = "CATEGORY", length = 100)
    private String category;

    @Column(name = "PUBLISHER", length = 200)
    private String publisher;

    @Column(name = "PUBLISH_YEAR")
    private Integer publishYear;

    @Column(name = "TOTAL_COPIES", nullable = false)
    private Integer totalCopies = 1;

    @Column(name = "AVAILABLE_COPIES", nullable = false)
    private Integer availableCopies = 1;

    @Column(name = "IS_DIGITAL")
    private Boolean isDigital = false;

    @Column(name = "EBOOK_URL", length = 500)
    private String ebookUrl;

    @Column(name = "DOWNLOAD_COUNT")
    private Integer downloadCount = 0;

    @Lob
    @Column(name = "DESCRIPTION")
    private String description;

    @Column(name = "COVER_IMAGE_URL", length = 500)
    private String coverImageUrl;

    @CreationTimestamp
    @Column(name = "CREATED_AT", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt;
}
