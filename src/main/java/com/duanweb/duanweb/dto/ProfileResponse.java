package com.duanweb.duanweb.dto;

import com.duanweb.duanweb.model.AdminAccount;
import com.duanweb.duanweb.model.User;

public record ProfileResponse(
        int id,
        String accountType,
        String username,
        String fullName,
        String email,
        String phone,
        String role) {

    public static ProfileResponse from(User user) {
        return new ProfileResponse(user.getId(), "USER", user.getUsername(), user.getFullName(),
                user.getEmail(), user.getPhone(), user.getRole());
    }

    public static ProfileResponse from(AdminAccount admin) {
        return new ProfileResponse(admin.getAccountID(), "ADMIN", admin.getUsername(), admin.getFullName(),
                admin.getEmail(), null, admin.getRole());
    }
}
