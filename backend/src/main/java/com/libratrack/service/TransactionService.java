package com.libratrack.service;

import com.libratrack.dto.request.IssueRequest;
import com.libratrack.dto.response.*;
import com.libratrack.entity.*;
import com.libratrack.exception.CustomExceptions.*;
import com.libratrack.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionService {

    private static final BigDecimal FINE_PER_DAY = new BigDecimal("5.00");
    private static final BigDecimal MAX_FINE     = new BigDecimal("500.00");
    private static final int        MAX_LIMIT    = 5;

    private final TransactionRepository txnRepo;
    private final BookRepository        bookRepo;
    private final UserRepository        userRepo;
    private final ReservationService    reservationService;

    public TransactionResponse issueBook(IssueRequest req, Long librarianId) {
        User member = userRepo.findById(req.getMemberId())
            .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + req.getMemberId()));
        Book book = bookRepo.findByIdWithLock(req.getBookId())
            .orElseThrow(() -> new ResourceNotFoundException("Book not found: " + req.getBookId()));

        if (book.getAvailableCopies() < 1)
            throw new BusinessException("No copies available for: " + book.getTitle());
        if (txnRepo.countActiveByUser(member.getUserId()) >= MAX_LIMIT)
            throw new BusinessException("Member has reached the maximum issue limit of " + MAX_LIMIT);
        if (txnRepo.existsUnpaidFine(member.getUserId()))
            throw new BusinessException("Pending fine must be cleared before issuing new books");

        Transaction txn = Transaction.builder()
            .user(member).book(book)
            .issuedBy(userRepo.getReferenceById(librarianId))
            .issueDate(LocalDate.now()).dueDate(req.getDueDate())
            .status(TransactionStatus.ISSUED)
            .fineAmount(BigDecimal.ZERO).finePaid(false)
            .build();

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepo.save(book);
        return TransactionResponse.from(txnRepo.save(txn));
    }

    public ReturnResponse returnBook(Long transactionId, Long librarianId) {
        Transaction txn = txnRepo.findById(transactionId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        if (txn.getStatus() == TransactionStatus.RETURNED)
            throw new BusinessException("Book already returned");

        LocalDate returnDate = LocalDate.now();
        BigDecimal fine = calculateFine(txn.getDueDate(), returnDate);

        txn.setReturnDate(returnDate);
        txn.setFineAmount(fine);
        txn.setStatus(TransactionStatus.RETURNED);
        txnRepo.save(txn);

        Book book = txn.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepo.save(book);

        reservationService.notifyNextInQueue(book.getBookId());

        long overdueDays = fine.compareTo(BigDecimal.ZERO) > 0
            ? txn.getDueDate().until(returnDate, java.time.temporal.ChronoUnit.DAYS) : 0;

        return ReturnResponse.builder()
            .transactionId(transactionId).bookTitle(book.getTitle())
            .memberName(txn.getUser().getName()).returnDate(returnDate)
            .fineAmount(fine).overdueDays((int) overdueDays).finePaid(false)
            .build();
    }

    @Transactional(readOnly = true)
    public ReturnPreviewResponse previewReturn(Long transactionId) {
        Transaction txn = txnRepo.findById(transactionId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        if (txn.getStatus() == TransactionStatus.RETURNED)
            throw new BusinessException("Transaction already returned");

        LocalDate today = LocalDate.now();
        BigDecimal fine = calculateFine(txn.getDueDate(), today);
        long overdue = Math.max(0, txn.getDueDate().until(today, java.time.temporal.ChronoUnit.DAYS));

        return ReturnPreviewResponse.builder()
            .transactionId(transactionId)
            .memberName(txn.getUser().getName())
            .bookTitle(txn.getBook().getTitle())
            .issueDate(txn.getIssueDate()).dueDate(txn.getDueDate()).today(today)
            .overdueDays((int) overdue).fineAmount(fine).hasFine(fine.compareTo(BigDecimal.ZERO) > 0)
            .build();
    }

    public BigDecimal calculateFine(LocalDate dueDate, LocalDate returnDate) {
        if (!returnDate.isAfter(dueDate)) return BigDecimal.ZERO;
        long overdueDays = dueDate.datesUntil(returnDate)
            .filter(d -> {
                DayOfWeek dow = d.getDayOfWeek();
                return dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY;
            }).count();
        return FINE_PER_DAY.multiply(BigDecimal.valueOf(overdueDays)).min(MAX_FINE);
    }

    @Transactional(readOnly = true)
    public Page<TransactionResponse> getAll(String q, TransactionStatus status, Pageable pageable) {
        return txnRepo.findAllFiltered(status, (q == null || q.isBlank()) ? null : q, pageable)
            .map(TransactionResponse::from);
    }

    @Transactional(readOnly = true)
    public MemberLookupResponse lookupMember(String query) {
        User user = userRepo.findByIdOrEmail(query)
            .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + query));
        long active  = txnRepo.countActiveByUser(user.getUserId());
        boolean fine = txnRepo.existsUnpaidFine(user.getUserId());
        BigDecimal pendingFine = fine ? txnRepo.sumFinesPending() : BigDecimal.ZERO;
        return MemberLookupResponse.builder()
            .userId(user.getUserId()).name(user.getName()).email(user.getEmail())
            .department(user.getDepartment()).activeBooksCount((int) active)
            .hasPendingFine(fine).pendingFineAmount(pendingFine.doubleValue())
            .eligible(!fine && active < MAX_LIMIT)
            .build();
    }
}
