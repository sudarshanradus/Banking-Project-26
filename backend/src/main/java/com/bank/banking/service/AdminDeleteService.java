package com.bank.banking.service;

import com.bank.banking.entity.*;
import com.bank.banking.repository.*;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdminDeleteService {
    private final AccountDeleteRequestRepository deleteRequestRepository;
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final GoalRepository goalRepository;

    public AdminDeleteService(
            AccountDeleteRequestRepository deleteRequestRepository,
            CustomerRepository customerRepository,
            AccountRepository accountRepository,
            GoalRepository goalRepository
    ) {
        this.deleteRequestRepository = deleteRequestRepository;
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.goalRepository = goalRepository;
    }

    public List<AccountDeleteRequest> findPendingRequests() {
        return deleteRequestRepository.findByStatusOrderByRequestedAtDesc(RequestStatus.PENDING);
    }

    @Transactional
    public void approveRequest(Long requestId) {
        AccountDeleteRequest request = deleteRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found"));

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Request is not pending");
        }

        Customer customer = request.getCustomer();

        List<Goal> goals = goalRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
        goalRepository.deleteAll(goals);

        accountRepository.findByAccountNumber(customer.getAccountNumber())
                .ifPresent(account -> accountRepository.delete(account));

        deleteRequestRepository.deleteAll(deleteRequestRepository.findByCustomerId(customer.getId()));
        customerRepository.delete(customer);
    }

    @Transactional
    public void rejectRequest(Long requestId) {
        AccountDeleteRequest request = deleteRequestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found"));

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Request is not pending");
        }

        request.setStatus(RequestStatus.REJECTED);
        request.setReviewedAt(LocalDateTime.now());
        deleteRequestRepository.save(request);
    }
}