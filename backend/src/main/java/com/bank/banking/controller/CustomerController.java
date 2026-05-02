package com.bank.banking.controller;

import com.bank.banking.dto.Requests.*;
import com.bank.banking.dto.Responses.*;
import com.bank.banking.entity.Customer;
import com.bank.banking.entity.AccountDeleteRequest;
import com.bank.banking.service.CustomerService;
import com.bank.banking.service.JwtService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {
    private final CustomerService customerService;
    private final JwtService jwtService;

    public CustomerController(CustomerService customerService, JwtService jwtService) {
        this.customerService = customerService;
        this.jwtService = jwtService;
    }

    @PostMapping("/verify")
    public FirstLoginResponse verify(@Valid @RequestBody FirstLoginVerify request) {
        Customer customer = customerService.verifyFirstLogin(request);
        return new FirstLoginResponse("Customer verified", true, customer.isPasswordCreated());
    }

    @PostMapping("/create-password")
    public MessageResponse createPassword(@Valid @RequestBody PasswordCreate request) {
        customerService.createPassword(request);
        return new MessageResponse("Password created successfully");
    }

    @PostMapping("/login")
    public CustomerLoginResponse customerLogin(@Valid @RequestBody CustomerLogin request) {
        Customer customer = customerService.login(request);
        String token = jwtService.generate(Map.of(
                "role", "CUSTOMER",
                "accountNumber", customer.getAccountNumber(),
                "name", customer.getName()
        ));
        return new CustomerLoginResponse("Customer login successful", true, token, CustomerResponse.from(customer));
    }

    @GetMapping("/{accountNumber}")
    public CustomerResponse profile(@PathVariable String accountNumber) {
        return CustomerResponse.from(customerService.findByAccountNumber(accountNumber));
    }

    @PostMapping("/deposit")
    public CustomerResponse deposit(@Valid @RequestBody MoneyRequest request) {
        customerService.deposit(request);
        return CustomerResponse.from(customerService.findByAccountNumber(request.accountNumber()));
    }

    @PostMapping("/withdraw")
    public CustomerResponse withdraw(@Valid @RequestBody MoneyRequest request) {
        customerService.withdraw(request);
        return CustomerResponse.from(customerService.findByAccountNumber(request.accountNumber()));
    }

    @GetMapping("/{accountNumber}/transactions")
    public List<TransactionResponse> transactions(@PathVariable String accountNumber) {
        return customerService.transactions(accountNumber).stream().map(TransactionResponse::from).toList();
    }

    @GetMapping("/search/{accountNumber}")
    public CustomerResponse lookup(@PathVariable String accountNumber) {
        return CustomerResponse.from(customerService.getCustomerByAccountNumber(accountNumber));
    }

    @PostMapping("/transfer")
    public CustomerResponse transfer(@Valid @RequestBody TransferRequest request) {
        Customer customer = customerService.transfer(request);
        return CustomerResponse.from(customerService.findByAccountNumber(request.fromAccountNumber()));
    }

    @PostMapping("/request-delete")
    public MessageResponse requestDelete(@Valid @RequestBody DeleteAccountRequest request) {
        customerService.requestDeleteAccount(request);
        return new MessageResponse("Delete request submitted");
    }

    @GetMapping("/my-delete-request")
    public DeleteRequestResponse myDeleteRequest(@PathVariable String accountNumber) {
        AccountDeleteRequest deleteRequest = customerService.getMyDeleteRequest(accountNumber);
        if (deleteRequest == null) return null;
        return DeleteRequestResponse.from(deleteRequest);
    }
}
