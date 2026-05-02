package com.bank.banking.controller;

import com.bank.banking.dto.Requests.*;
import com.bank.banking.dto.Responses.*;
import com.bank.banking.service.AdminDeleteService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class DeleteRequestAdminController {
    private final AdminDeleteService adminDeleteService;

    public DeleteRequestAdminController(AdminDeleteService adminDeleteService) {
        this.adminDeleteService = adminDeleteService;
    }

    @GetMapping("/delete-requests/list")
    public List<DeleteRequestResponse> listPending() {
        return adminDeleteService.findPendingRequests().stream()
                .map(DeleteRequestResponse::from)
                .toList();
    }

    @PostMapping("/delete-requests/approve")
    public MessageResponse approve(@Valid @RequestBody DeleteRequestAction action) {
        adminDeleteService.approveRequest(action.requestId());
        return new MessageResponse("Request approved and account deleted");
    }

    @PostMapping("/delete-requests/reject")
    public MessageResponse reject(@Valid @RequestBody DeleteRequestAction action) {
        adminDeleteService.rejectRequest(action.requestId());
        return new MessageResponse("Request rejected");
    }
}