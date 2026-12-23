package com.libratrack.repository;

import com.libratrack.entity.Reservation;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    @Query("SELECT r FROM Reservation r JOIN FETCH r.user JOIN FETCH r.book " +
           "WHERE r.book.bookId = :bookId AND r.status = 'PENDING' ORDER BY r.queuePosition ASC")
    List<Reservation> findQueueByBook(@Param("bookId") Long bookId);

    @Query("SELECT COUNT(r) FROM Reservation r WHERE r.book.bookId = :bookId AND r.status = 'PENDING'")
    int countQueue(@Param("bookId") Long bookId);

    boolean existsByUserUserIdAndBookBookIdAndStatusIn(Long userId, Long bookId, List<Reservation.Status> statuses);

    @Query("SELECT r FROM Reservation r JOIN FETCH r.user JOIN FETCH r.book " +
           "WHERE r.status IN ('PENDING','NOTIFIED') ORDER BY r.book.bookId, r.queuePosition")
    List<Reservation> findAllActive();

    List<Reservation> findByUserUserId(Long userId);

    List<Reservation> findByStatusAndNotifiedAtBefore(Reservation.Status status, LocalDateTime cutoff);

    int countByUserUserIdAndStatusIn(Long userId, List<Reservation.Status> statuses);

    long countByStatusIn(List<Reservation.Status> statuses);
}
