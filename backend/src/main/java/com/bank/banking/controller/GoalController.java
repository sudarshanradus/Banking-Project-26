package com.bank.banking.controller;

import com.bank.banking.dto.Requests.*;
import com.bank.banking.dto.Responses.*;
import com.bank.banking.entity.Goal;
import com.bank.banking.service.GoalService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer/goals")
public class GoalController {
    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @GetMapping("/{accountNumber}")
    public List<GoalResponse> list(@PathVariable String accountNumber) {
        return goalService.findByCustomer(accountNumber).stream()
                .map(GoalResponse::from)
                .toList();
    }

    @PostMapping("/{accountNumber}")
    public GoalResponse create(@Valid @RequestBody GoalCreate request, @PathVariable String accountNumber) {
        Goal goal = goalService.create(request, accountNumber);
        return GoalResponse.from(goal);
    }

    @PostMapping("/{accountNumber}/add")
    public GoalResponse addMoney(@Valid @RequestBody GoalAddMoney request, @PathVariable String accountNumber) {
        Goal goal = goalService.addMoney(request, accountNumber);
        return GoalResponse.from(goal);
    }

    @PostMapping("/{accountNumber}/withdraw")
    public GoalResponse withdraw(@Valid @RequestBody GoalAddMoney request, @PathVariable String accountNumber) {
        Goal goal = goalService.withdraw(request, accountNumber);
        return GoalResponse.from(goal);
    }

    @DeleteMapping("/{accountNumber}/{goalId}")
    public MessageResponse delete(@PathVariable Long goalId, @PathVariable String accountNumber) {
        goalService.delete(goalId, accountNumber);
        return new MessageResponse("Goal deleted successfully");
    }
}