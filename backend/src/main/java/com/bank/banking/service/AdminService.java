package com.bank.banking.service;

import com.bank.banking.dto.Requests.AdminLogin;
import com.bank.banking.repository.AdminRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AdminService {
    private final AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AdminService(AdminRepository adminRepository, BCryptPasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public boolean login(AdminLogin request) {
        return adminRepository.findByUsername(request.username())
                .map(admin -> passwordEncoder.matches(request.password(), admin.getPasswordHash()))
                .orElse(false);
    }
}
