package com.bank.banking.controller;

import com.bank.banking.dto.Requests.*;
import com.bank.banking.dto.Responses.*;
import com.bank.banking.service.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;
    private final CustomerService customerService;
    private final JwtService jwtService;

    public AdminController(AdminService adminService, CustomerService customerService, JwtService jwtService) {
        this.adminService = adminService;
        this.customerService = customerService;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody AdminLogin request) {
        boolean success = adminService.login(request);
        if (!success) {
            throw new IllegalArgumentException("Invalid admin username or password");
        }
        String token = jwtService.generate(Map.of("role", "ADMIN", "username", request.username()));
        return new LoginResponse("Admin login successful", true, token);
    }

    @GetMapping("/customers")
    public List<CustomerResponse> allCustomers() {
        return customerService.findAll().stream().map(CustomerResponse::from).toList();
    }

    @PostMapping("/customers")
    public CustomerResponse createCustomer(@Valid @RequestBody CustomerCreate request) {
        return CustomerResponse.from(customerService.create(request));
    }

    @PutMapping("/customers/{id}")
    public CustomerResponse updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerUpdate request) {
        return CustomerResponse.from(customerService.update(id, request));
    }

    @DeleteMapping("/customers/{id}")
    public MessageResponse deleteCustomer(@PathVariable Long id) {
        customerService.delete(id);
        return new MessageResponse("Customer deleted");
    }

    @GetMapping("/customers/{accountNumber}")
    public CustomerResponse getCustomer(@PathVariable String accountNumber) {
        return CustomerResponse.from(customerService.findByAccountNumber(accountNumber));
    }
}
