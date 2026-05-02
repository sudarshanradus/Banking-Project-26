package com.bank.banking.repository;

import com.bank.banking.entity.AccountDeleteRequest;
import com.bank.banking.entity.RequestStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountDeleteRequestRepository extends JpaRepository<AccountDeleteRequest, Long> {
    List<AccountDeleteRequest> findByStatusOrderByRequestedAtDesc(RequestStatus status);
    Optional<AccountDeleteRequest> findByCustomerIdAndStatus(Long customerId, RequestStatus status);
    boolean existsByCustomerIdAndStatus(Long customerId, RequestStatus status);
    List<AccountDeleteRequest> findByCustomerId(Long customerId);
}