package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.Entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingIDAndUserID(Long bookingID, Integer userID);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.bookingID = ?1 AND b.userID = ?2")
    Optional<Booking> findLockedBookingByBookingIDAndUserID(Long bookingID, Integer userID);

    @Query(value = "SELECT s.RoomID AS \"roomId\", m.GiaVe AS \"price\" FROM Showtime s "
            + "JOIN Movie m ON s.MovieID = m.MovieID WHERE s.ShowTimeID = :showtimeId", nativeQuery = true)
    List<Map<String, Object>> findShowtimeBookingInfo(Integer showtimeId);

    /**
     * Serializes booking creation for one showtime.  Locking the showtime row also
     * covers the case where no BookingSeat row exists yet, which a lock on
     * BookingSeat alone cannot protect.
     */
    @Query(value = "SELECT s.RoomID AS \"roomId\", m.GiaVe AS \"price\" FROM Showtime s "
            + "JOIN Movie m ON s.MovieID = m.MovieID "
            + "WHERE s.ShowTimeID = :showtimeId FOR UPDATE OF s", nativeQuery = true)
    List<Map<String, Object>> findShowtimeBookingInfoForUpdate(Integer showtimeId);

    @Query(value = "SELECT s.HangGhe AS \"row\", s.SoGhe AS \"seatNumber\" FROM BookingSeat bs "
            + "JOIN Booking b ON bs.BookingID = b.BookingID "
            + "JOIN Seat s ON bs.SeatID = s.SeatID "
            + "WHERE b.ShowTimeID = :showtimeId "
            + "AND b.TrangThai IN ('DaDat', 'PENDING', 'SUCCESS')", nativeQuery = true)
    List<Map<String, Object>> findBookedSeatRows(Integer showtimeId);

    @Query(value = "SELECT b.BookingID AS \"bookingId\", b.TenKhachHang AS \"customer\", "
            + "b.Email AS \"email\", b.Phone AS \"phone\", b.TrangThai AS \"bookingStatus\", "
            + "b.NgayDat AS \"bookedAt\", b.ShowTimeID AS \"showtimeId\", "
            + "m.TieuDe AS \"movieTitle\", sh.ThoiGianBatDau AS \"showtimeStart\" "
            + "FROM Booking b "
            + "JOIN Showtime sh ON b.ShowTimeID = sh.ShowTimeID "
            + "JOIN Movie m ON sh.MovieID = m.MovieID "
            + "WHERE b.BookingID = :bookingId", nativeQuery = true)
    List<Map<String, Object>> findBookingHeader(Long bookingId);

    @Query(value = "SELECT s.HangGhe AS \"row\", s.SoGhe AS \"seatNumber\", "
            + "bs.DonGia AS \"unitPrice\" FROM BookingSeat bs "
            + "JOIN Seat s ON bs.SeatID = s.SeatID "
            + "WHERE bs.BookingID = :bookingId ORDER BY s.HangGhe, s.SoGhe", nativeQuery = true)
    List<Map<String, Object>> findBookingSeatRows(Long bookingId);

    @Query(value = "SELECT b.BookingID AS \"group\", m.TieuDe AS \"title\", "
            + "sh.ThoiGianBatDau AS \"startTime\", "
            + "string_agg(CONCAT(s.HangGhe, s.SoGhe), ',' ORDER BY s.HangGhe, s.SoGhe) AS \"seats\", "
            + "COUNT(bs.BookingSeatID) AS \"qty\", SUM(bs.DonGia) AS \"total\", b.TrangThai AS \"status\" "
            + "FROM Booking b "
            + "JOIN Showtime sh ON b.ShowTimeID = sh.ShowTimeID "
            + "JOIN Movie m ON sh.MovieID = m.MovieID "
            + "JOIN BookingSeat bs ON bs.BookingID = b.BookingID "
            + "JOIN Seat s ON bs.SeatID = s.SeatID "
            + "WHERE b.UserID = :userId "
            + "GROUP BY b.BookingID, m.TieuDe, sh.ThoiGianBatDau, b.TrangThai "
            + "ORDER BY sh.ThoiGianBatDau DESC", nativeQuery = true)
    List<Map<String, Object>> findUserBookingHistoryRows(Integer userId);

    // Dùng cho màn hình Admin: lịch sử đặt vé + doanh thu (mỗi dòng = 1 booking,
    // Seats là danh sách ghế nối chuỗi, Total là tổng DonGia thực tế của các ghế trong booking đó)
    @Query(value = "SELECT b.BookingID AS BookingID, b.Phone AS Phone, m.TieuDe AS MovieTitle, "
            + "sh.ThoiGianBatDau AS ThoiGianBatDau, "
            + "string_agg(CONCAT(s.HangGhe, s.SoGhe), ',' ORDER BY s.HangGhe, s.SoGhe) AS Seats, "
            + "SUM(bs.DonGia) AS Total "
            + "FROM Booking b "
            + "JOIN Showtime sh ON b.ShowTimeID = sh.ShowTimeID "
            + "JOIN Movie m ON sh.MovieID = m.MovieID "
            + "JOIN BookingSeat bs ON bs.BookingID = b.BookingID "
            + "JOIN Seat s ON bs.SeatID = s.SeatID "
            + "WHERE b.TrangThai IN ('DaDat', 'SUCCESS') "
            + "AND (CAST(:movieId AS INTEGER) IS NULL OR m.MovieID = :movieId) "
            + "GROUP BY b.BookingID, b.Phone, m.TieuDe, sh.ThoiGianBatDau "
            + "ORDER BY sh.ThoiGianBatDau DESC", nativeQuery = true)
    List<Map<String, Object>> findAdminBookingHistoryRows(Integer movieId);
}
