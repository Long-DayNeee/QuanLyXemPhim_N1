package com.duanweb.duanweb.Repository;

import com.duanweb.duanweb.Entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface MovieRepository extends JpaRepository<Movie,Integer> {

    List<Movie> findAllByOrderByMovieIDDesc();

    @Query(value = "SELECT m.MovieID AS \"MovieID\", SUM(bs.DonGia) AS \"DoanhThu\" "
            + "FROM Movie m "
            + "JOIN Showtime sh ON sh.MovieID = m.MovieID "
            + "JOIN Booking b ON b.ShowTimeID = sh.ShowTimeID "
            + "JOIN BookingSeat bs ON bs.BookingID = b.BookingID "
            + "WHERE b.TrangThai IN ('DaDat', 'SUCCESS') "
            + "GROUP BY m.MovieID "
            + "HAVING SUM(bs.DonGia) > 0 "
            + "ORDER BY SUM(bs.DonGia) DESC, m.MovieID ASC", nativeQuery = true)
    List<Map<String, Object>> findMovieRevenueRanking();

    @Modifying
    @Query(value = "DELETE FROM BookingSeat WHERE BookingID IN ("
            + "SELECT b.BookingID FROM Booking b JOIN Showtime s ON b.ShowTimeID = s.ShowTimeID "
            + "WHERE s.MovieID = :movieId)", nativeQuery = true)
    void deleteBookingSeatsByMovieId(Integer movieId);

    @Modifying
    @Query(value = "DELETE FROM Booking WHERE ShowTimeID IN ("
            + "SELECT ShowTimeID FROM Showtime WHERE MovieID = :movieId)", nativeQuery = true)
    void deleteBookingsByMovieId(Integer movieId);

    @Modifying
    @Query(value = "DELETE FROM Showtime WHERE MovieID = :movieId", nativeQuery = true)
    void deleteShowtimesByMovieId(Integer movieId);
}
