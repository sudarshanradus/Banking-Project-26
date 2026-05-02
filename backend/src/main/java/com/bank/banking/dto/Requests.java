package com.bank.banking.dto;

import com.bank.banking.entity.AccountType;
import com.bank.banking.entity.Gender;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class Requests {
    public record AdminLogin(
            @NotBlank String username,
            @NotBlank String password
    ) {}

    public record CustomerCreate(
            @NotBlank String name,
            @Min(0) Integer age,
            @NotNull Gender gender,
            @NotNull AccountType accountType,
            @NotBlank String address,
            @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone,
            @Email @NotBlank String email,
            @DecimalMin(value = "500.00", message = "Opening amount must be at least 500") BigDecimal openingAmount
    ) {}

    public record CustomerUpdate(
            @NotBlank String name,
            @Min(0) Integer age,
            @NotNull Gender gender,
            @NotNull AccountType accountType,
            @NotBlank String address,
            @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone,
            @Email @NotBlank String email
    ) {}

    public record FirstLoginVerify(
            @NotBlank String name,
            @NotBlank String accountNumber,
            @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone
    ) {}

    public record PasswordCreate(
            @NotBlank String accountNumber,
            @Size(min = 6, message = "Password must be at least 6 characters") String password,
            @NotBlank String confirmPassword
    ) {}

    public record CustomerLogin(
            @NotBlank String accountNumber,
            @NotBlank String password
    ) {}

    public record MoneyRequest(
            @NotBlank String accountNumber,
            @DecimalMin(value = "1.00", message = "Amount must be positive") BigDecimal amount
    ) {}

    public record TransferRequest(
            @NotBlank String fromAccountNumber,
            @NotBlank String toAccountNumber,
            @DecimalMin(value = "1.00", message = "Amount must be positive") BigDecimal amount
    ) {}

    public record GoalCreate(
            @NotBlank String name,
            @NotNull @DecimalMin(value = "1.00", message = "Target amount must be at least 1") BigDecimal targetAmount
    ) {}

    public record GoalAddMoney(
            @NotNull Long goalId,
            @NotNull @DecimalMin(value = "1.00", message = "Amount must be positive") BigDecimal amount
    ) {}

    public record GoalTransfer(
            @NotNull Long goalId,
            @NotNull @DecimalMin(value = "1.00", message = "Amount must be positive") BigDecimal amount,
            @NotBlank String accountNumber
    ) {}

    public record DeleteAccountRequest(
            String accountNumber,
            @NotBlank String reason
    ) {}

    public record DeleteRequestAction(
            @NotNull Long requestId,
            @NotBlank String action
    ) {}
}