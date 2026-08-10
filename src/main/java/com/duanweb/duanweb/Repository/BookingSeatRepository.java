package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.Entity.BookingSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface BookingSeatRepository extends JpaRepository<BookingSeat, Long> {

    // Hibernate 6 không cho phép @Lock trên native query nữa ("Illegal attempt to set
    // lock mode for a native query") nên khóa ghế bằng FOR UPDATE ngay trong SQL thay vì
    // dùng annotation @Lock(PESSIMISTIC_WRITE) như trước — cùng hiệu ứng khóa dòng.
    @Query(value = "SELECT s.HangGhe, s.SoGhe FROM BookingSeat bs "
            + "JOIN Booking b ON bs.BookingID = b.BookingID "
            + "JOIN Seat s ON bs.SeatID = s.SeatID "
            + "WHERE b.ShowTimeID = :showtimeId AND b.TrangThai <> 'DaHuy' AND bs.SeatID IN (:seatIds) "
            + "FOR UPDATE OF bs", nativeQuery = true)
    List<Map<String, Object>> findTakenSeatRowsForUpdate(Integer showtimeId, List<Integer> seatIds);
}