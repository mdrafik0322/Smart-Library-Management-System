package com.libratrack.repository;

import com.libratrack.entity.Transaction;
import com.libratrack.entity.TransactionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.user.userId = :uid AND t.status = 'ISSUED'")
    long countActiveByUser(@Param("uid") Long uid);

    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN TRUE ELSE FALSE END FROM Transaction t " +
           "WHERE t.user.userId = :uid AND t.fineAmount > 0 AND t.finePaid = FALSE")
    boolean existsUnpaidFine(@Param("uid") Long uid);

    @Query("""
        SELECT t FROM Transaction t JOIN FETCH t.user u JOIN FETCH t.book b
        WHERE (:status IS NULL OR t.status = :status)
          AND (:q IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%',:q,'%'))
                          OR LOWER(b.title) LIKE LOWER(CONCAT('%',:q,'%')))
        ORDER BY t.createdAt DESC
    """)
    Page<Transaction> findAllFiltered(@Param("status") TransactionStatus status,
                                      @Param("q") String q, Pageable pageable);

    @Query("""
        SELECT t FROM Transaction t JOIN FETCH t.user JOIN FETCH t.book
        WHERE t.fineAmount > 0
          AND (:paid = 'ALL'
               OR (:paid = 'UNPAID' AND t.finePaid = FALSE)
               OR (:paid = 'PAID'   AND t.finePaid = TRUE))
        ORDER BY t.fineAmount DESC
    """)
    List<Transaction> findFines(@Param("paid") String paid);

    @Query("SELECT t FROM Transaction t JOIN FETCH t.user JOIN FETCH t.book " +
           "WHERE t.dueDate BETWEEN :from AND :to AND t.fineAmount > 0 ORDER BY t.fineAmount DESC")
    List<Transaction> findOverdueBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT t FROM Transaction t JOIN FETCH t.book WHERE t.user.userId = :uid AND t.status = 'ISSUED' ORDER BY t.dueDate ASC")
    List<Transaction> findActiveByUser(@Param("uid") Long uid);

    @Query("SELECT t FROM Transaction t JOIN FETCH t.book WHERE t.user.userId = :uid ORDER BY t.createdAt DESC")
    List<Transaction> findByUserHistory(@Param("uid") Long uid);

    List<Transaction> findByStatusAndDueDateBefore(TransactionStatus status, LocalDate date);
    List<Transaction> findByStatusAndDueDate(TransactionStatus status, LocalDate date);

    long countByStatus(TransactionStatus status);

    @Query("SELECT COALESCE(SUM(t.fineAmount), 0) FROM Transaction t WHERE t.finePaid = TRUE")
    BigDecimal sumFinesPaid();

    @Query("SELECT COALESCE(SUM(t.fineAmount), 0) FROM Transaction t WHERE t.finePaid = FALSE AND t.fineAmount > 0")
    BigDecimal sumFinesPending();
}
