package com.duanweb.duanweb.controller;

import com.duanweb.duanweb.Service.BookingService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class UserBookingController {

    private final BookingService bookingService;

    public UserBookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/api/history")
    public ResponseEntity<?> history(HttpSession session) {
        Integer userId = requireUserId(session);
        if (userId == null) {
            return unauthorized(session);
        }
        return ResponseEntity.ok(bookingService.findUserBookingHistory(userId));
    }

    @PostMapping("/api/cancel_booking")
    public ResponseEntity<?> cancel(@RequestParam("group") Long bookingId, HttpSession session) {
        Integer userId = requireUserId(session);
        if (userId == null) {
            return unauthorized(session);
        }
        if (!bookingService.cancelUserBooking(bookingId, userId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("ok", false, "error", "Không tìm thấy booking thuộc tài khoản này"));
        }
        return ResponseEntity.ok(Map.of("ok", true));
    }

    private Integer requireUserId(HttpSession session) {
        if (session == null || !"USER".equalsIgnoreCase((String) session.getAttribute("accountType"))) {
            return null;
        }
        Object accountId = session.getAttribute("accountId");
        return accountId instanceof Number ? ((Number) accountId).intValue() : null;
    }

    private ResponseEntity<?> unauthorized(HttpSession session) {
        HttpStatus status = session == null || session.getAttribute("role") == null
                ? HttpStatus.UNAUTHORIZED : HttpStatus.FORBIDDEN;
        return ResponseEntity.status(status).body(Map.of("error", "Yêu cầu tài khoản USER đã đăng nhập"));
    }
}
