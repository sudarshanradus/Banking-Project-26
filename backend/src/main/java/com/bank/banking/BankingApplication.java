package com.bank.banking;

import com.bank.banking.config.EnvInitializer;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BankingApplication {
    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(BankingApplication.class);
        app.addInitializers(new EnvInitializer());
        app.run(args);
    }
}