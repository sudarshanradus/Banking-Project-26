package com.bank.banking.config;

import com.bank.banking.entity.Admin;
import com.bank.banking.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
    private final AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    @Value("${app.default-admin.username}")
    private String username;

    @Value("${app.default-admin.password}")
    private String password;

    public DataSeeder(AdminRepository adminRepository, BCryptPasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Always delete existing admin and create fresh from .env
        adminRepository.deleteAll();
        
        Admin admin = new Admin();
        admin.setUsername(username);
        admin.setPasswordHash(passwordEncoder.encode(password));
        adminRepository.save(admin);
        
        System.out.println("[SEEDER] Admin created: " + username);
    }
}