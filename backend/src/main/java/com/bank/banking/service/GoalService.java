package com.bank.banking.service;

import com.bank.banking.dto.Requests.*;
import com.bank.banking.entity.*;
import com.bank.banking.repository.AccountRepository;
import com.bank.banking.repository.BankTransactionRepository;
import com.bank.banking.repository.CustomerRepository;
import com.bank.banking.repository.GoalRepository;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class GoalService {
    private final GoalRepository goalRepository;
    private final CustomerService customerService;
    private final AccountRepository accountRepository;
    private final BankTransactionRepository transactionRepository;

    public GoalService(GoalRepository goalRepository, CustomerService customerService,
            AccountRepository accountRepository, BankTransactionRepository transactionRepository) {
        this.goalRepository = goalRepository;
        this.customerService = customerService;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<Goal> findByCustomer(String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        return goalRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId());
    }

    public Goal findById(Long goalId, String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        return goalRepository.findByIdAndCustomerId(goalId, customer.getId())
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
    }

    @Transactional
    public Goal create(GoalCreate request, String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        
        if (goalRepository.existsByNameIgnoreCaseAndCustomerId(request.name(), customer.getId())) {
            throw new IllegalArgumentException("Goal with this name already exists");
        }
        
        Goal goal = new Goal();
        goal.setCustomer(customer);
        goal.setName(request.name().trim());
        goal.setTargetAmount(request.targetAmount());
        goal.setCurrentAmount(BigDecimal.ZERO);
        goal.setStatus(GoalStatus.ACTIVE);
        
        return goalRepository.save(goal);
    }

    @Transactional
    public Goal addMoney(GoalAddMoney request, String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        
        Goal goal = goalRepository.findByIdAndCustomerId(request.goalId(), customer.getId())
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        
        if (account.getBalance().compareTo(request.amount()) < 0) {
            throw new IllegalArgumentException("Insufficient balance");
        }
        
        BigDecimal newGoalAmount = goal.getCurrentAmount().add(request.amount());
        BigDecimal newAccountBalance = account.getBalance().subtract(request.amount());
        
        goal.setCurrentAmount(newGoalAmount);
        if (newGoalAmount.compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus(GoalStatus.COMPLETED);
        }
        
        account.setBalance(newAccountBalance);
        
        accountRepository.save(account);
        goalRepository.save(goal);
        
        saveTransaction(account.getAccountNumber(), TransactionType.GOAL_DEPOSIT, 
                request.amount(), newAccountBalance, "Saved to goal: " + goal.getName());
        
        return goal;
    }

    @Transactional
    public Goal withdraw(GoalAddMoney request, String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        
        Goal goal = goalRepository.findByIdAndCustomerId(request.goalId(), customer.getId())
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        
        if (goal.getCurrentAmount().compareTo(request.amount()) < 0) {
            throw new IllegalArgumentException("Goal has insufficient funds");
        }
        
        BigDecimal newGoalAmount = goal.getCurrentAmount().subtract(request.amount());
        BigDecimal newAccountBalance = account.getBalance().add(request.amount());
        
        goal.setCurrentAmount(newGoalAmount);
        if (goal.getStatus() == GoalStatus.COMPLETED && newGoalAmount.compareTo(goal.getTargetAmount()) < 0) {
            goal.setStatus(GoalStatus.ACTIVE);
        }
        
        account.setBalance(newAccountBalance);
        
        accountRepository.save(account);
        goalRepository.save(goal);
        
        saveTransaction(account.getAccountNumber(), TransactionType.GOAL_WITHDRAWAL, 
                request.amount(), newAccountBalance, "Withdrawn from goal: " + goal.getName());
        
        return goal;
    }

    @Transactional
    public void delete(Long goalId, String accountNumber) {
        Customer customer = customerService.findByAccountNumber(accountNumber);
        
        Goal goal = goalRepository.findByIdAndCustomerId(goalId, customer.getId())
                .orElseThrow(() -> new IllegalArgumentException("Goal not found"));
        
        if (goal.getCurrentAmount().compareTo(BigDecimal.ZERO) > 0) {
            Account account = accountRepository.findByAccountNumber(accountNumber)
                    .orElseThrow(() -> new IllegalArgumentException("Account not found"));
            BigDecimal newBalance = account.getBalance().add(goal.getCurrentAmount());
            account.setBalance(newBalance);
            accountRepository.save(account);
        }
        
        goalRepository.delete(goal);
    }

    private void saveTransaction(String accountNumber, TransactionType type, BigDecimal amount, 
            BigDecimal balanceAfter, String description) {
        BankTransaction transaction = new BankTransaction();
        transaction.setAccountNumber(accountNumber);
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setBalanceAfterTransaction(balanceAfter);
        transaction.setDescription(description);
        transactionRepository.save(transaction);
    }
}