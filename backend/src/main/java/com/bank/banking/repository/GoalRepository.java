package com.bank.banking.repository;

import com.bank.banking.entity.Goal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<Goal> findByIdAndCustomerId(Long id, Long customerId);
    boolean existsByNameIgnoreCaseAndCustomerId(String name, Long customerId);
}