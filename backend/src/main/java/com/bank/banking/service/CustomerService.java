package com.bank.banking.service;

import com.bank.banking.dto.Requests.*;
import static com.bank.banking.dto.Requests.TransferRequest;
import com.bank.banking.entity.*;
import com.bank.banking.repository.*;
import jakarta.transaction.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CustomerService {
    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;
    private final BankTransactionRepository transactionRepository;
    private final AccountDeleteRequestRepository deleteRequestRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final Random random = new Random();

    public CustomerService(
            CustomerRepository customerRepository,
            AccountRepository accountRepository,
            BankTransactionRepository transactionRepository,
            AccountDeleteRequestRepository deleteRequestRepository,
            BCryptPasswordEncoder passwordEncoder
    ) {
        this.customerRepository = customerRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.deleteRequestRepository = deleteRequestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AccountDeleteRequest requestDeleteAccount(DeleteAccountRequest request) {
        Customer customer = findByAccountNumber(request.accountNumber());
        
        if (deleteRequestRepository.existsByCustomerIdAndStatus(customer.getId(), RequestStatus.PENDING)) {
            throw new IllegalArgumentException("You already have a pending delete request");
        }
        
        AccountDeleteRequest deleteRequest = new AccountDeleteRequest();
        deleteRequest.setCustomer(customer);
        deleteRequest.setReason(request.reason());
        deleteRequest.setStatus(RequestStatus.PENDING);
        
        return deleteRequestRepository.save(deleteRequest);
    }

    public AccountDeleteRequest getMyDeleteRequest(String accountNumber) {
        Customer customer = findByAccountNumber(accountNumber);
        return deleteRequestRepository.findByCustomerIdAndStatus(customer.getId(), RequestStatus.PENDING)
                .orElse(null);
    }

    public List<Customer> findAll() {
        return customerRepository.findAll();
    }

    public Customer findByAccountNumber(String accountNumber) {
        return customerRepository.findByAccountNumberWithAccount(accountNumber)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
    }

    @Transactional
    public Customer create(CustomerCreate request) {
        if (customerRepository.existsByPhone(request.phone())) {
            throw new IllegalArgumentException("Phone number already exists");
        }
        if (customerRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already exists");
        }

        String accountNumber = generateAccountNumber();
        Customer customer = new Customer();
        customer.setAccountNumber(accountNumber);
        applyCustomerFields(customer, request.name(), request.age(), request.gender(), request.address(), request.phone(), request.email());
        customer.setAccountType(request.accountType());
        customer.setMinor(request.age() < 18);

        Account account = new Account();
        account.setAccountNumber(accountNumber);
        account.setOpeningAmount(request.openingAmount());
        account.setBalance(request.openingAmount());
        account.setAccountType(request.accountType());
        account.setCustomer(customer);
        customer.setAccount(account);

        Customer saved = customerRepository.save(customer);
        saveTransaction(accountNumber, TransactionType.OPENING_BALANCE, request.openingAmount(), request.openingAmount(), "Account opened");
        return saved;
    }

    @Transactional
    public Customer update(Long id, CustomerUpdate request) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        applyCustomerFields(customer, request.name(), request.age(), request.gender(), request.address(), request.phone(), request.email());
        customer.setAccountType(request.accountType());
        customer.setMinor(request.age() < 18);

        if (customer.getAccount() != null) {
            customer.getAccount().setAccountType(request.accountType());
        }

        return customerRepository.save(customer);
    }

    @Transactional
    public void delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new IllegalArgumentException("Customer not found");
        }
        customerRepository.deleteById(id);
    }

    public Customer verifyFirstLogin(FirstLoginVerify request) {
        return customerRepository.findByNameIgnoreCaseAndAccountNumberAndPhone(
                        request.name(), request.accountNumber(), request.phone())
                .orElseThrow(() -> new IllegalArgumentException("Customer details do not match"));
    }

    @Transactional
    public void createPassword(PasswordCreate request) {
        if (!request.password().equals(request.confirmPassword())) {
            throw new IllegalArgumentException("Password and confirm password do not match");
        }
        Customer customer = findByAccountNumber(request.accountNumber());
        if (customer.isPasswordCreated()) {
            throw new IllegalArgumentException("Password is already created for this account");
        }
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setPasswordCreated(true);
        customerRepository.save(customer);
    }

    public Customer login(CustomerLogin request) {
        Customer customer = findByAccountNumber(request.accountNumber());
        if (!customer.isPasswordCreated() || customer.getPasswordHash() == null) {
            throw new IllegalArgumentException("Create your password first");
        }
        if (!passwordEncoder.matches(request.password(), customer.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid account number or password");
        }
        return customer;
    }

    @Transactional
    public Customer deposit(MoneyRequest request) {
        Account account = accountRepository.findByAccountNumber(request.accountNumber())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        requireActive(account);
        BigDecimal newBalance = account.getBalance().add(request.amount());
        account.setBalance(newBalance);
        saveTransaction(account.getAccountNumber(), TransactionType.DEPOSIT, request.amount(), newBalance, "Cash deposit");
        accountRepository.save(account);
        return findByAccountNumber(request.accountNumber());
    }

    @Transactional
    public Customer withdraw(MoneyRequest request) {
        Account account = accountRepository.findByAccountNumber(request.accountNumber())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        requireActive(account);
        
        Customer customer = account.getCustomer();
        if (customer.isMinor()) {
            throw new IllegalArgumentException("Minors cannot withdraw money. Must be 18 or older.");
        }
        
        if (account.getBalance().compareTo(request.amount()) < 0) {
            throw new IllegalArgumentException("Insufficient balance");
        }
        BigDecimal newBalance = account.getBalance().subtract(request.amount());
        account.setBalance(newBalance);
        saveTransaction(account.getAccountNumber(), TransactionType.WITHDRAW, request.amount(), newBalance, "Cash withdrawal");
        accountRepository.save(account);
        return findByAccountNumber(request.accountNumber());
    }

    @Transactional
    public Customer transfer(TransferRequest request) {
        Account fromAccount = accountRepository.findByAccountNumber(request.fromAccountNumber())
                .orElseThrow(() -> new IllegalArgumentException("Sender account not found"));
        
        Account toAccount = accountRepository.findByAccountNumber(request.toAccountNumber())
                .orElseThrow(() -> new IllegalArgumentException("Receiver account not found"));
        
        if (request.fromAccountNumber().equals(request.toAccountNumber())) {
            throw new IllegalArgumentException("Cannot transfer to your own account");
        }
        
        if (fromAccount.getBalance().compareTo(request.amount()) < 0) {
            throw new IllegalArgumentException("Insufficient balance");
        }
        
        Customer fromCustomer = fromAccount.getCustomer();
        if (fromCustomer.isMinor()) {
            throw new IllegalArgumentException("Minors cannot transfer money.");
        }
        
        BigDecimal fromNewBalance = fromAccount.getBalance().subtract(request.amount());
        BigDecimal toNewBalance = toAccount.getBalance().add(request.amount());
        
        fromAccount.setBalance(fromNewBalance);
        toAccount.setBalance(toNewBalance);
        
        String description = "Transfer to " + toAccount.getAccountNumber();
        String receiveDescription = "Received from " + fromAccount.getAccountNumber();
        
        saveTransaction(fromAccount.getAccountNumber(), TransactionType.TRANSFER_SENT, request.amount(), fromNewBalance, description);
        saveTransaction(toAccount.getAccountNumber(), TransactionType.TRANSFER_RECEIVED, request.amount(), toNewBalance, receiveDescription);
        
        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);
        
        return fromCustomer;
    }

    public Customer getCustomerByAccountNumber(String accountNumber) {
        return findByAccountNumber(accountNumber);
    }

    public List<BankTransaction> transactions(String accountNumber) {
        findByAccountNumber(accountNumber);
        return transactionRepository.findByAccountNumberOrderByTransactionDateDesc(accountNumber);
    }

    private void applyCustomerFields(Customer customer, String name, Integer age, Gender gender, String address, String phone, String email) {
        customer.setName(name.trim());
        customer.setAge(age);
        customer.setGender(gender);
        customer.setAddress(address.trim());
        customer.setPhone(phone.trim());
        customer.setEmail(email.trim().toLowerCase());
    }

    private String generateAccountNumber() {
        String accountNumber;
        do {
            accountNumber = "10" + (1000000000L + Math.abs(random.nextLong() % 9000000000L));
        } while (customerRepository.existsByAccountNumber(accountNumber));
        return accountNumber;
    }

    private void saveTransaction(String accountNumber, TransactionType type, BigDecimal amount, BigDecimal balanceAfter, String description) {
        BankTransaction transaction = new BankTransaction();
        transaction.setAccountNumber(accountNumber);
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setBalanceAfterTransaction(balanceAfter);
        transaction.setDescription(description + " on " + LocalDateTime.now().toLocalDate());
        transactionRepository.save(transaction);
    }

    private void requireActive(Account account) {
        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new IllegalArgumentException("Account is inactive");
        }
    }
}
