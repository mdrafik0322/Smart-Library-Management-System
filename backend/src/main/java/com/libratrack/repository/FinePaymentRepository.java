package com.libratrack.repository;

import com.libratrack.entity.FinePayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FinePaymentRepository extends JpaRepository<FinePayment, Long> {
    List<FinePayment> findByUserUserId(Long userId);
    List<FinePayment> findByTransactionTransactionId(Long txnId);
}
