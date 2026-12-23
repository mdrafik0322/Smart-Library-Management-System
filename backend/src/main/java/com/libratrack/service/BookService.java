package com.libratrack.service;

import com.libratrack.dto.request.BookRequest;
import com.libratrack.dto.response.*;
import com.libratrack.entity.Book;
import com.libratrack.exception.CustomExceptions.*;
import com.libratrack.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class BookService {

    private final BookRepository bookRepo;

    @Transactional(readOnly = true)
    public Page<BookResponse> search(String q, String category, Pageable pageable) {
        String sq = (q == null || q.isBlank()) ? null : q.trim();
        String sc = (category == null || category.isBlank()) ? null : category;
        return bookRepo.search(sq, sc, pageable).map(BookResponse::from);
    }

    @Transactional(readOnly = true)
    public BookResponse findById(Long id) {
        return BookResponse.from(bookRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + id)));
    }

    public BookResponse create(BookRequest req) {
        if (req.getIsbn() != null && bookRepo.findByIsbn(req.getIsbn()).isPresent())
            throw new BusinessException("ISBN already exists: " + req.getIsbn());

        Book book = Book.builder()
            .title(req.getTitle()).author(req.getAuthor()).isbn(req.getIsbn())
            .category(req.getCategory()).publisher(req.getPublisher())
            .publishYear(req.getPublishYear())
            .totalCopies(req.getTotalCopies()).availableCopies(req.getTotalCopies())
            .isDigital(req.getIsDigital()).ebookUrl(req.getEbookUrl())
            .description(req.getDescription()).coverImageUrl(req.getCoverImageUrl())
            .build();
        return BookResponse.from(bookRepo.save(book));
    }

    public BookResponse update(Long id, BookRequest req) {
        Book book = bookRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + id));

        int delta = req.getTotalCopies() - book.getTotalCopies();
        int newAvail = Math.max(0, book.getAvailableCopies() + delta);

        book.setTitle(req.getTitle()); book.setAuthor(req.getAuthor());
        book.setCategory(req.getCategory()); book.setPublisher(req.getPublisher());
        book.setPublishYear(req.getPublishYear()); book.setTotalCopies(req.getTotalCopies());
        book.setAvailableCopies(newAvail); book.setIsDigital(req.getIsDigital());
        book.setEbookUrl(req.getEbookUrl()); book.setDescription(req.getDescription());
        book.setCoverImageUrl(req.getCoverImageUrl());

        return BookResponse.from(bookRepo.save(book));
    }

    public void delete(Long id) {
        Book book = bookRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + id));
        if (!book.getAvailableCopies().equals(book.getTotalCopies()))
            throw new BusinessException("Cannot delete: copies are currently issued");
        bookRepo.delete(book);
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse checkAvailability(Long bookId) {
        Book b = bookRepo.findById(bookId)
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + bookId));
        return AvailabilityResponse.builder()
            .bookId(bookId).totalCopies(b.getTotalCopies())
            .availableCopies(b.getAvailableCopies())
            .available(b.getAvailableCopies() > 0)
            .build();
    }
}
