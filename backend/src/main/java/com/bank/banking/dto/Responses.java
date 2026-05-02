package com.bank.banking.dto;

import com.bank.banking.entity.Goal;
import com.bank.banking.entity.GoalStatus;
import com.bank.banking.entity.BankTransaction;
import com.bank.banking.entity.AccountDeleteRequest;
import com.bank.banking.entity.RequestStatus;
import com.bank.banking.entity.Customer;
import com.bank.banking.entity.Account;
import com.bank.banking.entity.Gender;
import com.bank.banking.entity.AccountStatus;
import com.bank.banking.entity.AccountType;
import com.bank.banking.entity.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class Responses {
    public record MessageResponse(String message) {}

    public record LoginResponse(String message, boolean success, String token) {}

    public record FirstLoginResponse(String message, boolean verified, boolean passwordCreated) {}

    public record CustomerLoginResponse(
            String message,
            boolean success,
            String token,
            CustomerResponse customer
    ) {}

    public record CustomerResponse(
            Long id,
            String accountNumber,
            String name,
            Integer age,
            Gender gender,
            AccountType accountType,
            boolean isMinor,
            String address,
            String phone,
            String email,
            boolean passwordCreated,
            BigDecimal balance,
            AccountStatus status,
            LocalDateTime createdAt
    ) {
        public static CustomerResponse from(Customer customer) {
            Account account = customer.getAccount();
            return new CustomerResponse(
                    customer.getId(),
                    customer.getAccountNumber(),
                    customer.getName(),
                    customer.getAge(),
                    customer.getGender(),
                    customer.getAccountType(),
                    customer.isMinor(),
                    customer.getAddress(),
                    customer.getPhone(),
                    customer.getEmail(),
                    customer.isPasswordCreated(),
                    account == null ? BigDecimal.ZERO : account.getBalance(),
                    account == null ? AccountStatus.INACTIVE : account.getStatus(),
                    customer.getCreatedAt()
            );
        }
    }

    public record TransactionResponse(
            Long id,
            String accountNumber,
            TransactionType type,
            BigDecimal amount,
            BigDecimal balanceAfterTransaction,
            LocalDateTime transactionDate,
            String description
    ) {
        public static TransactionResponse from(BankTransaction transaction) {
            return new TransactionResponse(
                    transaction.getId(),
                    transaction.getAccountNumber(),
                    transaction.getType(),
                    transaction.getAmount(),
                    transaction.getBalanceAfterTransaction(),
                    transaction.getTransactionDate(),
                    transaction.getDescription()
            );
        }
    }

    public record GoalResponse(
            Long id,
            String name,
            java.math.BigDecimal targetAmount,
            java.math.BigDecimal currentAmount,
            BigDecimal progress,
            GoalStatus status
    ) {
        public static GoalResponse from(Goal goal) {
            return new GoalResponse(
                    goal.getId(),
                    goal.getName(),
                    goal.getTargetAmount(),
                    goal.getCurrentAmount(),
                    goal.getProgress(),
                    goal.getStatus()
            );
        }
    }

    public record DeleteRequestResponse(
            Long id,
            String accountNumber,
            String customerName,
            String reason,
            RequestStatus status,
            java.time.LocalDateTime requestedAt
    ) {
        public static DeleteRequestResponse from(AccountDeleteRequest request) {
            return new DeleteRequestResponse(
                    request.getId(),
                    request.getCustomer().getAccountNumber(),
                    request.getCustomer().getName(),
                    request.getReason(),
                    request.getStatus(),
                    request.getRequestedAt()
            );
        }
    }
}