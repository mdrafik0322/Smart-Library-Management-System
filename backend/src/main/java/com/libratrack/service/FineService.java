package com.libratrack.service;

import com.libratrack.dto.request.FineCollectRequest;
import com.libratrack.dto.response.FineResponse;
import com.libratrack.entity.*;
import com.libratrack.exception.CustomExceptions.*;
import com.libratrack.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FineService {

    private final TransactionRepository txnRepo;
    private final FinePaymentRepository finePayRepo;

    @Transactional(readOnly = true)
    public List<FineResponse> getAll(String paid) {
        return txnRepo.findFines(paid != null ? paid : "ALL")
            .stream().map(FineResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<FineResponse> getMy(Long userId) {
        return txnRepo.findFines("ALL").stream()
            .filter(t -> t.getUser().getUserId().equals(userId) &&
                         t.getFineAmount().signum() > 0)
            .map(FineResponse::from).toList();
    }

    public void waiveFine(Long transactionId) {
        Transaction txn = txnRepo.findById(transactionId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        if (Boolean.TRUE.equals(txn.getFinePaid()))
            throw new BusinessException("Fine already settled");

        txn.setFinePaid(true);
        txnRepo.save(txn);

        finePayRepo.save(FinePayment.builder()
            .transaction(txn).user(txn.getUser())
            .amountPaid(txn.getFineAmount())
            .paymentMode(FinePayment.PaymentMode.WAIVED)
            .remarks("Waived by librarian/admin")
            .build());
    }

    public void collectPayment(FineCollectRequest req, Long processedById) {
        Transaction txn = txnRepo.findById(req.getTransactionId())
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
        if (Boolean.TRUE.equals(txn.getFinePaid()))
            throw new BusinessException("Fine already settled");

        txn.setFinePaid(true);
        txnRepo.save(txn);

        finePayRepo.save(FinePayment.builder()
            .transaction(txn).user(txn.getUser())
            .amountPaid(txn.getFineAmount())
            .paymentMode(FinePayment.PaymentMode.valueOf(req.getPaymentMode()))
            .processedBy(User.builder().userId(processedById).build())
            .remarks(req.getRemarks())
            .build());
    }
}
