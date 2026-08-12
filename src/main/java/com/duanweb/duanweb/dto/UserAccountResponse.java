package com.duanweb.duanweb.dto;

import com.duanweb.duanweb.model.User;

public record UserAccountResponse(
        int id,
        String username,
        String fullName,
        String email,
        String role) {

    public static UserAccountResponse from(User user) {
        return new UserAccountResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole());
    }
}
