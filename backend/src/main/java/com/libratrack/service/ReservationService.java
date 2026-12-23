package com.libratrack.service;

import com.libratrack.dto.request.ReservationRequest;
import com.libratrack.dto.response.ReservationResponse;
import com.libratrack.entity.*;
import com.libratrack.exception.CustomExceptions.*;
import com.libratrack.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ReservationService {

    private final ReservationRepository resRepo;
    private final BookRepository        bookRepo;
    private final NotificationService   notificationService;

    public ReservationResponse reserve(Long userId, ReservationRequest req) {
        boolean exists = resRepo.existsByUserUserIdAndBookBookIdAndStatusIn(
            userId, req.getBookId(),
            List.of(Reservation.Status.PENDING, Reservation.Status.NOTIFIED));
        if (exists) throw new BusinessException("You already have an active reservation for this book");

        Book book = bookRepo.findById(req.getBookId())
            .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        if (book.getAvailableCopies() > 0)
            throw new BusinessException("Book is currently available — please issue directly");

        int queuePos = resRepo.countQueue(req.getBookId()) + 1;
        Reservation res = Reservation.builder()
            .user(User.builder().userId(userId).build())
            .book(book).status(Reservation.Status.PENDING)
            .queuePosition(queuePos)
            .build();
        return ReservationResponse.from(resRepo.save(res));
    }

    public void cancel(Long reservationId, Long requestingUserId) {
        Reservation res = resRepo.findById(reservationId)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));
        if (!res.getUser().getUserId().equals(requestingUserId))
            throw new AccessDeniedException("Not your reservation");
        res.setStatus(Reservation.Status.CANCELLED);
        resRepo.save(res);
    }

    public void notifyNextInQueue(Long bookId) {
        List<Reservation> queue = resRepo.findQueueByBook(bookId);
        if (queue.isEmpty()) return;
        Reservation next = queue.get(0);
        next.setStatus(Reservation.Status.NOTIFIED);
        next.setNotifiedAt(LocalDateTime.now());
        next.setExpiresAt(LocalDateTime.now().plusHours(48));
        resRepo.save(next);
        notificationService.sendReservationReadyEmail(
            next.getUser().getEmail(), next.getUser().getName(), next.getBook().getTitle());
    }

    public int getQueueSize(Long bookId) { return resRepo.countQueue(bookId); }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getAll() {
        return resRepo.findAllActive().stream().map(ReservationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getMy(Long userId) {
        return resRepo.findByUserUserId(userId).stream().map(ReservationResponse::from).toList();
    }
}
