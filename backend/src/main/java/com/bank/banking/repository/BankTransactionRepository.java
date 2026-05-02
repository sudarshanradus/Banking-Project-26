package com.bank.banking.repository;

import com.bank.banking.entity.BankTransaction;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BankTransactionRepository extends JpaRepository<BankTransaction, Long> {
    List<BankTransaction> findByAccountNumberOrderByTransactionDateDesc(String accountNumber);
    BankTransaction save(BankTransaction transaction);
}
