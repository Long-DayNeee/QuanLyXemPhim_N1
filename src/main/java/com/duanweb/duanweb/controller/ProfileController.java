package com.duanweb.duanweb.controller;

import com.duanweb.duanweb.Service.AuthService;
import com.duanweb.duanweb.dto.ProfileResponse;
import com.duanweb.duanweb.model.AdminAccount;
import com.duanweb.duanweb.model.User;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final AuthService authService;

    public ProfileController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<?> getProfile(HttpSession session) {
        SessionAccount account = sessionAccount(session);
        if (account == null) return unauthorized(session);

        if (account.admin()) {
            AdminAccount admin = authService.getAdminById(account.id());
            return admin == null ? notFound() : ResponseEntity.ok(ProfileResponse.from(admin));
        }
        User user = authService.getUserById(account.id());
        return user == null ? notFound() : ResponseEntity.ok(ProfileResponse.from(user));
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Email @Size(max = 100) String email,
        @Pattern(regexp = "^$|^0\\d{9}$", message = "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0")
            String phone) {
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(@Valid @RequestBody UpdateProfileRequest body, HttpSession session) {
        SessionAccount account = sessionAccount(session);
        if (account == null) return unauthorized(session);
        String fullName = body.fullName().trim();
        String email = body.email().trim();

        try {
            if (account.admin()) {
                return authService.updateOwnAdminProfile(account.id(), fullName, email)
                        .<ResponseEntity<?>>map(value -> ResponseEntity.ok(ProfileResponse.from(value)))
                        .orElseGet(this::notFound);
            }
            String phone = body.phone() == null ? null : body.phone().trim();
            return authService.updateOwnUserProfile(account.id(), fullName, email, phone)
                    .<ResponseEntity<?>>map(value -> ResponseEntity.ok(ProfileResponse.from(value)))
                    .orElseGet(this::notFound);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", exception.getMessage()));
        }
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72) String newPassword,
            @NotBlank String confirmNewPassword) {
    }

    @PutMapping("/password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest body, HttpSession session) {
        SessionAccount account = sessionAccount(session);
        if (account == null) return unauthorized(session);
        if (!body.newPassword().equals(body.confirmNewPassword())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Xác nhận mật khẩu mới không khớp"));
        }
        boolean changed = account.admin()
                ? authService.changeAdminPassword(account.id(), body.currentPassword(), body.newPassword())
                : authService.changeUserPassword(account.id(), body.currentPassword(), body.newPassword());
        if (!changed) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Mật khẩu hiện tại không chính xác"));
        }
        return ResponseEntity.ok(Map.of("ok", true, "message", "Đổi mật khẩu thành công"));
    }

    private SessionAccount sessionAccount(HttpSession session) {
        if (session == null) return null;
        Object id = session.getAttribute("accountId");
        String type = (String) session.getAttribute("accountType");
        if (!(id instanceof Number) || !("USER".equalsIgnoreCase(type) || "ADMIN".equalsIgnoreCase(type))) {
            return null;
        }
        return new SessionAccount(((Number) id).intValue(), "ADMIN".equalsIgnoreCase(type));
    }

    private ResponseEntity<?> unauthorized(HttpSession session) {
        HttpStatus status = session == null || session.getAttribute("role") == null
                ? HttpStatus.UNAUTHORIZED : HttpStatus.FORBIDDEN;
        return ResponseEntity.status(status).body(Map.of("error", "Yêu cầu tài khoản đã đăng nhập"));
    }

    private ResponseEntity<?> notFound() {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Không tìm thấy tài khoản"));
    }

    private record SessionAccount(int id, boolean admin) {
    }
}
