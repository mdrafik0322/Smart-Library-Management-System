package com.libratrack.service;

import com.libratrack.entity.*;
import com.libratrack.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ScheduledTaskService {

    private final TransactionRepository txnRepo;
    private final ReservationRepository resRepo;
    private final TransactionService    txnService;
    private final NotificationService   notificationService;

    /** Daily 08:00 — mark overdue and update fines */
    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public void markOverdueAndUpdateFines() {
        log.info("[SCHEDULER] Running daily overdue check...");
        List<Transaction> issued = txnRepo.findByStatusAndDueDateBefore(
            TransactionStatus.ISSUED, LocalDate.now());

        issued.forEach(t -> {
            t.setStatus(TransactionStatus.OVERDUE);
            t.setFineAmount(txnService.calculateFine(t.getDueDate(), LocalDate.now()));
        });
        txnRepo.saveAll(issued);
        log.info("[SCHEDULER] Marked {} transactions as OVERDUE", issued.size());
    }

    /** Daily 09:00 — send due-date reminders for books due in 2 days */
    @Scheduled(cron = "0 0 9 * * *")
    public void sendDueReminders() {
        log.info("[SCHEDULER] Sending due-date reminders...");
        txnRepo.findByStatusAndDueDate(TransactionStatus.ISSUED, LocalDate.now().plusDays(2))
            .forEach(t -> {
                try {
                    notificationService.sendDueReminderEmail(
                        t.getUser().getEmail(), t.getUser().getName(),
                        t.getBook().getTitle(), t.getDueDate());
                } catch (Exception e) {
                    log.error("Reminder failed for txn {}: {}", t.getTransactionId(), e.getMessage());
                }
            });
    }

    /** Every hour — expire NOTIFIED reservations after 48 hours */
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void expireStaleReservations() {
        log.info("[SCHEDULER] Checking expired reservations...");
        List<Reservation> stale = resRepo.findByStatusAndNotifiedAtBefore(
            Reservation.Status.NOTIFIED, LocalDateTime.now().minusHours(48));

        stale.forEach(r -> r.setStatus(Reservation.Status.EXPIRED));
        resRepo.saveAll(stale);

        stale.stream().map(r -> r.getBook().getBookId()).distinct().forEach(bookId -> {
            try { notifyNextReservation(bookId); }
            catch (Exception e) { log.error("Next-notify failed for book {}: {}", bookId, e.getMessage()); }
        });
    }

    private void notifyNextReservation(Long bookId) {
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
}
