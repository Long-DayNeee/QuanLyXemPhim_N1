package com.duanweb.duanweb.dto;

import com.duanweb.duanweb.model.AdminAccount;

public record AdminAccountResponse(
        int accountID,
        String username,
        String fullName,
        String email,
        String role) {

    public static AdminAccountResponse from(AdminAccount account) {
        return new AdminAccountResponse(
                account.getAccountID(),
                account.getUsername(),
                account.getFullName(),
                account.getEmail(),
                account.getRole());
    }
}
