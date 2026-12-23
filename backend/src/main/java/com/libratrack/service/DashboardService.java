package com.libratrack.service;

import com.libratrack.dto.response.*;
import com.libratrack.entity.*;
import com.libratrack.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final TransactionRepository txnRepo;
    private final BookRepository        bookRepo;
    private final UserRepository        userRepo;
    private final ReservationRepository resRepo;

    public DashboardStatsResponse getMemberStats(Long userId) {
        List<Transaction> active = txnRepo.findActiveByUser(userId);
        LocalDate soon = LocalDate.now().plusDays(3);
        return DashboardStatsResponse.builder()
            .issuedCount(active.size())
            .dueSoonCount((int) active.stream().filter(t -> !t.getDueDate().isAfter(soon)).count())
            .overdueCount((int) active.stream().filter(Transaction::isOverdue).count())
            .reservationCount(resRepo.countByUserUserIdAndStatusIn(userId,
                List.of(Reservation.Status.PENDING, Reservation.Status.NOTIFIED)))
            .build();
    }

    public DashboardStatsResponse getAdminStats() {
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        BigDecimal collected = txnRepo.sumFinesPaid();
        BigDecimal pending   = txnRepo.sumFinesPending();
        return DashboardStatsResponse.builder()
            .totalMembers(userRepo.countByRole(User.Role.MEMBER))
            .totalBooks(bookRepo.count())
            .issuedCount((int) txnRepo.countByStatus(TransactionStatus.ISSUED))
            .overdueCount((int) txnRepo.countByStatus(TransactionStatus.OVERDUE))
            .finesCollected(collected != null ? collected.longValue() : 0L)
            .finesPending(pending   != null ? pending.longValue()   : 0L)
            .reservationCount((int) resRepo.countByStatusIn(
                List.of(Reservation.Status.PENDING, Reservation.Status.NOTIFIED)))
            .newBooksThisMonth(bookRepo.countAddedSince(monthStart))
            .build();
    }

    public List<TransactionResponse> getIssuedBooks(Long userId) {
        return txnRepo.findActiveByUser(userId).stream()
            .map(TransactionResponse::from).toList();
    }
}
