package com.bank.banking.repository;

import com.bank.banking.entity.Customer;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByAccountNumber(String accountNumber);
    boolean existsByPhone(String phone);
    boolean existsByEmail(String email);
    Optional<Customer> findByAccountNumber(String accountNumber);
    Optional<Customer> findByNameIgnoreCaseAndAccountNumberAndPhone(String name, String accountNumber, String phone);
    @Query("SELECT c FROM Customer c JOIN FETCH c.account WHERE c.accountNumber = :accountNumber")
    Optional<Customer> findByAccountNumberWithAccount(@Param("accountNumber") String accountNumber);
}