package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.Entity.BookingSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Map;

@Repository
public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

    @Query(value = "SELECT s.HangGhe AS \"row\", s.SoGhe AS \"seatNumber\" FROM BookingSeat bs " +
               "JOIN Booking b ON bs.BookingID = b.BookingID " +
               "JOIN Seat s ON bs.SeatID = s.SeatID " +
               "WHERE b.ShowTimeID = :showtimeId AND bs.SeatID IN (:seatIds) " +
               "AND b.TrangThai IN ('DaDat', 'PENDING', 'SUCCESS') " +
               "FOR UPDATE", nativeQuery = true)
    List<Map<String, Object>> findTakenSeatRowsForUpdate(@Param("showtimeId") Integer showtimeId,
                                                           @Param("seatIds") List<Integer> seatIds);
}
