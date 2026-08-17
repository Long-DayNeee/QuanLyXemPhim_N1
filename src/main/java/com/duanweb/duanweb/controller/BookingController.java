package com.duanweb.duanweb.controller;

import com.duanweb.duanweb.Service.BookingService;
import com.duanweb.duanweb.Service.BookingService.BookingResult;
import com.duanweb.duanweb.Service.BookingService.InvalidBookingException;
import com.duanweb.duanweb.Service.BookingService.SeatTakenException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Chuyen doi tu BookingApiServlet.
 *  - POST /api/bookings  body JSON: {showtimeId, seats:["A1","A2"], customer, phone, email}
 *  - GET  /api/bookings?bookingId=123   -> chi tiet 1 booking (dung cho trang hoa don)
 *  - GET  /api/bookings?showtimeId=45   -> danh sach ma ghe da bi dat cua suat chieu do (ve so do ghe)
 */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private static final Pattern PHONE_PATTERN = Pattern.compile("^0\\d{9}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Logger log = LoggerFactory.getLogger(BookingController.class);

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public ResponseEntity<?> get(@RequestParam(value = "bookingId", required = false) Long bookingId,
                                  @RequestParam(value = "showtimeId", required = false) Integer showtimeId,
                                  HttpSession session) {
        if (bookingId != null) {
            if (!isAdmin(session) && !bookingService.isOwnedBy(bookingId, sessionAccountId(session))) {
                HttpStatus status = session.getAttribute("role") == null
                        ? HttpStatus.UNAUTHORIZED : HttpStatus.FORBIDDEN;
                return ResponseEntity.status(status).body(Map.of("error", "Không có quyền xem booking này"));
            }
            BookingService.BookingDetailResponse detail = bookingService.findBookingDetail(bookingId);
            if (detail == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Không tìm thấy booking"));
            }
            return ResponseEntity.ok(detail);
        }
        if (showtimeId != null) {
            List<String> booked = bookingService.findBookedSeatCodes(showtimeId);
            return ResponseEntity.ok(booked);
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Thiếu bookingId hoặc showtimeId"));
    }

    public record BookingRequest(Integer showtimeId, List<String> seats, String customer, String phone, String email) {
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody BookingRequest body, HttpSession session) {
        int showtimeId = body.showtimeId() == null ? 0 : body.showtimeId();
        List<String> seats = body.seats();
        String customer = body.customer();
        String phone = body.phone();
        String email = body.email();

        if (showtimeId <= 0) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Thiếu showtimeId"));
        }
        if (seats == null || seats.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Vui lòng chọn ghế"));
        }
        if (customer == null || customer.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Vui lòng nhập họ tên"));
        }
        if (customer.trim().length() > 100) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Customer name is too long"));
        }
        if (phone == null || !PHONE_PATTERN.matcher(phone.trim()).matches()) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Số điện thoại không hợp lệ"));
        }
        if (email != null && !email.isBlank() && (email.length() > 254 || !EMAIL_PATTERN.matcher(email.trim()).matches())) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Email is invalid"));
        }

        try {
            Integer userId = isUser(session) ? sessionAccountId(session) : null;
            BookingResult result = bookingService.createBooking(showtimeId, seats, customer, phone, email, userId);
            return ResponseEntity.ok(Map.of(
                    "ok", true,
                    "bookingId", result.bookingId(),
                    "seats", result.seats(),
                    "total", result.total()));
        } catch (InvalidBookingException e) {
            return ResponseEntity.badRequest().body(Map.of("ok", false, "error", e.getMessage()));
        } catch (SeatTakenException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "ok", false, "error", e.getMessage(), "conflictSeats", e.getConflictSeats()));
        }
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<?> handleMalformedRequest(HttpMessageNotReadableException exception) {
        log.warn("Rejected malformed booking request: {}", exception.getMostSpecificCause().getMessage());
        return ResponseEntity.badRequest().body(Map.of("ok", false, "error", "Booking request data is invalid"));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<?> handleDataIntegrityViolation(DataIntegrityViolationException exception) {
        log.error("Booking persistence failed because of a data integrity violation", exception);
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("ok", false, "error", "Unable to reserve the selected seats. Please reload the seat map."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleUnexpectedException(Exception exception) {
        log.error("Unexpected error in booking API", exception);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("ok", false, "error", "Unable to process the booking right now. Please try again."));
    }

    @GetMapping("/admin/bookings")
    public ResponseEntity<?> getAdminBookings(@RequestParam(value = "movieId", required = false) Integer movieId,
                                              HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(session == null ? HttpStatus.UNAUTHORIZED : HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Không có quyền truy cập dữ liệu Admin"));
        }
        try {
            // 1. Lấy danh sách booking chi tiết từ Service (truyền null nếu không lọc movieId)
            List<Map<String, Object>> bookingList = bookingService.findAdminBookingHistory(movieId);
            return ResponseEntity.ok(bookingList);
        } catch (Exception e) {
            log.error("Unable to load admin booking history", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi lấy dữ liệu lịch sử đặt vé"));
        }
    }

    private Integer sessionAccountId(HttpSession session) {
        if (session == null) return null;
        Object accountId = session.getAttribute("accountId");
        return accountId instanceof Number ? ((Number) accountId).intValue() : null;
    }

    private boolean isUser(HttpSession session) {
        return session != null && "USER".equalsIgnoreCase((String) session.getAttribute("accountType"))
                && sessionAccountId(session) != null;
    }

    private boolean isAdmin(HttpSession session) {
        return session != null && "ADMIN".equalsIgnoreCase((String) session.getAttribute("role"))
                && (session.getAttribute("accountType") == null
                || "ADMIN".equalsIgnoreCase((String) session.getAttribute("accountType")));
    }
}
