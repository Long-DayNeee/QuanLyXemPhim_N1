package com.duanweb.duanweb.Service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Tự sinh sơ đồ ghế (bảng Seat) khớp đúng TongChoNgoi mỗi khi phòng chiếu
 * được tạo mới hoặc đổi sức chứa — không cần chạy tay script SQL nữa.
 *
 * Quy tắc chia ghế: tối đa {@link #SEATS_PER_ROW} ghế/hàng, đặt tên hàng
 * A, B, C... theo thứ tự. Số hàng cần dùng = ceil(TongChoNgoi /
 * SEATS_PER_ROW), sau đó CHIA ĐỀU TongChoNgoi cho đúng số hàng đó (chênh
 * lệch giữa hàng nhiều ghế nhất và ít ghế nhất tối đa 1 ghế) — KHÔNG dồn
 * hết phần dư vào riêng hàng cuối như bản cũ. Bản cũ dồn phần dư vào 1
 * hàng cuối nên phòng có TongChoNgoi không chia hết cho {@value
 * #SEATS_PER_ROW} sẽ luôn sinh ra 1 hàng cuối ngắn bất thường (thậm chí
 * có thể chỉ 1 ghế nếu phần dư nhỏ, ví dụ 13 ghế -> hàng A 12 ghế + hàng B
 * lẻ đúng 1 ghế) — hàng ngắn đó lại không đủ 7 ghế nên frontend
 * (getVisualBlocks/computeLockedSeatIds ở chon-ghe.js, buildVisualBlocks
 * ở BookingService.java) không chia lối đi/áp khoá được cho hàng đó,
 * nhìn lệch hẳn so với các hàng khác. Chia đều như bây giờ giúp mọi hàng
 * có số ghế xấp xỉ nhau, tránh hẳn tình trạng đó. Tổng số ghế sinh ra vẫn
 * luôn bằng đúng TongChoNgoi.
 */
@Service
public class SeatService {

    private static final int SEATS_PER_ROW = 12;
    private static final int MAX_ROWS = 26; // A..Z, đủ cho tới 260 ghế/phòng

    private final JdbcTemplate jdbcTemplate;

    public SeatService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /** Có ghế nào của phòng này đã được đặt (xuất hiện trong BookingSeat) hay chưa. */
    public boolean hasBookedSeats(Integer roomId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM bookingseat bs JOIN seat s ON bs.seatid = s.seatid WHERE s.roomid = ?",
                Integer.class, roomId);
        return count != null && count > 0;
    }

    /** Số ghế hiện có trong DB của phòng này. */
    public int countSeats(Integer roomId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM seat WHERE roomid = ?", Integer.class, roomId);
        return count == null ? 0 : count;
    }

    /**
     * Xoá toàn bộ ghế cũ của phòng (nếu có) rồi sinh lại đúng tongChoNgoi
     * ghế mới, CHIA ĐỀU cho các hàng (không dồn phần dư vào 1 hàng cuối).
     * Gọi khi TẠO phòng mới, hoặc khi SỬA tongChoNgoi của phòng chưa có
     * vé nào được đặt.
     */
    @Transactional
    public void regenerateSeatsForRoom(Integer roomId, int tongChoNgoi) {
        if (tongChoNgoi <= 0) {
            throw new IllegalArgumentException("Tổng chỗ ngồi phải lớn hơn 0!");
        }
        int totalRows = (tongChoNgoi + SEATS_PER_ROW - 1) / SEATS_PER_ROW;
        if (totalRows > MAX_ROWS) {
            throw new IllegalArgumentException(
                    "Tổng chỗ ngồi quá lớn (tối đa " + (MAX_ROWS * SEATS_PER_ROW) + " ghế/phòng)!");
        }

        jdbcTemplate.update("DELETE FROM seat WHERE roomid = ?", roomId);

        // Chia đều tongChoNgoi cho totalRows hàng: mỗi hàng ít nhất
        // baseSeats ghế, `extraRows` hàng ĐẦU TIÊN có thêm 1 ghế để bù
        // đúng phần dư (baseSeats*totalRows + extraRows == tongChoNgoi).
        // Nhờ vậy không hàng nào bị lẻ bất thường so với các hàng khác.
        int baseSeats = tongChoNgoi / totalRows;
        int extraRows = tongChoNgoi % totalRows;

        List<Object[]> batchArgs = new ArrayList<>();
        for (int rowIdx = 0; rowIdx < totalRows; rowIdx++) {
            char rowLabel = (char) ('A' + rowIdx);
            int seatsInThisRow = baseSeats + (rowIdx < extraRows ? 1 : 0);
            for (int seatNo = 1; seatNo <= seatsInThisRow; seatNo++) {
                batchArgs.add(new Object[]{roomId, String.valueOf(rowLabel), seatNo});
            }
        }
        jdbcTemplate.batchUpdate("INSERT INTO seat (roomid, hangghe, soghe) VALUES (?, ?, ?)", batchArgs);
    }
}