package com.libratrack.repository;

import com.libratrack.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {

    @Query("""
        SELECT b FROM Book b
        WHERE (:q IS NULL OR :q = ''
               OR UPPER(b.title)  LIKE UPPER(CONCAT('%',:q,'%'))
               OR UPPER(b.author) LIKE UPPER(CONCAT('%',:q,'%'))
               OR b.isbn LIKE CONCAT('%',:q,'%'))
          AND (:category IS NULL OR :category = '' OR b.category = :category)
        ORDER BY b.availableCopies DESC, b.title ASC
    """)
    Page<Book> search(@Param("q") String q, @Param("category") String category, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Book b WHERE b.bookId = :id")
    Optional<Book> findByIdWithLock(@Param("id") Long id);

    Optional<Book> findByIsbn(String isbn);

    @Query("SELECT COUNT(b) FROM Book b WHERE b.createdAt >= :since")
    long countAddedSince(@Param("since") LocalDateTime since);
}
