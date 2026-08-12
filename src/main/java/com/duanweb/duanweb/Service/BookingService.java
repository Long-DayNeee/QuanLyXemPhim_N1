package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Entity.Booking;
import com.duanweb.duanweb.Entity.BookingSeat;
import com.duanweb.duanweb.Repository.BookingRepository;
import com.duanweb.duanweb.Repository.BookingSeatRepository;
import com.duanweb.duanweb.Repository.SeatRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final SeatRepository seatRepository;

    public BookingService(BookingRepository bookingRepository, BookingSeatRepository bookingSeatRepository, SeatRepository seatRepository) {
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.seatRepository = seatRepository;
    }

    public List<String> findBookedSeatCodes(Integer showtimeId) {
        return bookingRepository.findBookedSeatRows(showtimeId).stream().map(BookingService::seatCode).toList();
    }

    public Map<String, Object> findBookingDetail(Long bookingId) {
        List<Map<String, Object>> headers = bookingRepository.findBookingHeader(bookingId);
        if (headers.isEmpty()) {
            return null;
        }

        Map<String, Object> detail = new LinkedHashMap<>(headers.get(0));
        List<Map<String, Object>> seats = bookingRepository.findBookingSeatRows(bookingId);
        detail.put("seats", seats.stream().map(BookingService::seatCode).toList());
        BigDecimal total = seats.stream()
                .map(row -> (BigDecimal) row.get("DonGia"))
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        detail.put("total", total);
        return detail;
    }

    public boolean isOwnedBy(Long bookingId, Integer userId) {
        return userId != null && bookingRepository.findByBookingIDAndUserID(bookingId, userId).isPresent();
    }

    public List<Map<String, Object>> findUserBookingHistory(Integer userId) {
        return bookingRepository.findUserBookingHistoryRows(userId);
    }

    @Transactional
    public BookingResult createBooking(Integer showtimeId, List<String> seatCodes, String customer,
                                       String phone, String email, Integer userId) {
        List<Map<String, Object>> infoRows = bookingRepository.findShowtimeBookingInfo(showtimeId);
        if (infoRows.isEmpty()) {
            throw new InvalidBookingException("Suất chiếu không tồn tại");
        }
        Map<String, Object> info = infoRows.get(0);
        Integer roomId = ((Number) info.get("RoomID")).intValue();
        BigDecimal price = (BigDecimal) info.get("GiaVe");

        Map<String, Integer> seatsByCode = seatRepository.findSeatRowsByRoomId(roomId).stream()
                .collect(Collectors.toMap(BookingService::seatCode, row -> ((Number) row.get("SeatID")).intValue()));

        List<String> normalizedCodes = seatCodes.stream().map(code -> code == null ? "" : code.trim().toUpperCase()).toList();
        List<Integer> seatIds = new ArrayList<>();
        for (String code : normalizedCodes) {
            Integer seatId = seatsByCode.get(code);
            if (seatId == null) {
                throw new InvalidBookingException("Ghế không hợp lệ: " + code);
            }
            seatIds.add(seatId);
        }

        // Chặn đặt ghế đứt quãng tạo ra 1 ghế lẻ bị kẹp giữa 2 nhóm khách
        // (kể cả ghế đã bán), và cụm ghế đôi chọn lẻ 1 ghế. Kiểm tra lại
        // ở server (không chỉ dựa vào frontend) để tránh bị lách luật
        // bằng cách gọi thẳng API.
        validateSeatArrangement(roomId, showtimeId, normalizedCodes);

        List<String> conflictSeats = bookingSeatRepository.findTakenSeatRowsForUpdate(showtimeId, seatIds).stream()
                .map(BookingService::seatCode)
                .toList();
        if (!conflictSeats.isEmpty()) {
            throw new SeatTakenException("Ghế đã được đặt", conflictSeats);
        }

        Booking booking = new Booking();
        booking.setShowTimeID(showtimeId);
        booking.setUserID(userId);
        booking.setTenKhachHang(customer.trim());
        booking.setPhone(phone.trim());
        booking.setEmail(email == null ? "" : email.trim());
        booking.setTrangThai("DaDat");
        booking.setNgayDat(LocalDateTime.now());
        Booking savedBooking = bookingRepository.save(booking);

        for (Integer seatId : seatIds) {
            BookingSeat bookingSeat = new BookingSeat();
            bookingSeat.setBookingID(savedBooking.getBookingID());
            bookingSeat.setSeatID(seatId);
            bookingSeat.setDonGia(price);
            bookingSeatRepository.save(bookingSeat);
        }

        BigDecimal total = price.multiply(BigDecimal.valueOf(seatIds.size()));
        return new BookingResult(savedBooking.getBookingID(), normalizedCodes, total);
    }

    @Transactional
    public boolean cancelUserBooking(Long bookingId, Integer userId) {
        Booking booking = bookingRepository.findByBookingIDAndUserID(bookingId, userId).orElse(null);
        if (booking == null) {
            return false;
        }
        booking.setTrangThai("DaHuy");
        bookingRepository.save(booking);
        return true;
    }

    // Lịch sử đặt vé cho Admin, dùng để hiển thị bảng vé + tính doanh thu.
    // Mỗi phần tử trả về: BookingID, Phone, MovieTitle, ThoiGianBatDau, Seats (chuỗi "A1,A2"), Total (tổng tiền booking)
    public List<Map<String, Object>> findAdminBookingHistory(Integer movieId) {
        return bookingRepository.findAdminBookingHistoryRows(movieId);
    }

    private static String seatCode(Map<String, Object> row) {
        return String.valueOf(row.get("HangGhe")) + row.get("SoGhe");
    }

    private static final Pattern SEAT_CODE_PATTERN = Pattern.compile("^([A-Za-z]+)(\\d+)$");

    /**
     * Kiểm tra sự hợp lệ của cách sắp xếp ghế đã chọn dựa trên đúng bố cục
     * ghế thật của phòng chiếu (bảng Seat) và tình trạng ghế đã bán của
     * chính suất chiếu này, đối xứng với luật ở frontend (chon-ghe.js) —
     * giống cách các rạp thật (CGV, Lotte...) áp dụng:
     *  1. Cụm ghế dùng để xét luật bên dưới là các KHỐI HIỂN THỊ 2-4-4-2
     *     (buildVisualBlocks) chứ không phải khoảng trống thật trong
     *     SoGhe — nghĩa là lối đi vẽ trên màn hình chính là ranh giới
     *     thật: 2 ghế ở hai bên lối đi không được coi là liền nhau.
     *  2. Cụm chỉ có 2 ghế (ghế đôi bị lối đi/tường kẹp 2 bên) phải chọn
     *     trọn cả 2, không được chọn lẻ 1 ghế.
     *  3. Không được để trống 1 ghế lẻ bị kẹp giữa 2 ghế "đã có chủ" ở cả
     *     2 bên (đã có chủ = ghế bạn đang chọn HOẶC ghế đã có người mua) —
     *     vì thực tế sẽ không nhóm khách nào muốn/nên bị xếp ngồi tách lẻ
     *     một mình giữa 2 nhóm khác. Gap từ 2 ghế trống trở lên vẫn được
     *     phép để trống bình thường (nhóm khách sau vẫn đặt được).
     *  4. Đặt đúng 2 vé: bắt buộc 2 ghế phải liền kề nhau (cùng 1 khối
     *     hiển thị, 2 vị trí sát nhau) — không được chọn 2 ghế rời rạc.
     *  5. Đặt từ 3 vé trở lên: không được để bất kỳ ghế nào đứng lẻ 1
     *     mình (không liền ghế đã chọn nào khác) — luôn phải đi theo
     *     nhóm liền nhau cỡ 2-4 ghế, đối xứng đúng với các nút "chọn X
     *     ghế liền nhau" ở chon-ghe.js (BRUSH_MAX = 4, đã bỏ cỡ nhóm 5).
     */
    private void validateSeatArrangement(Integer roomId, Integer showtimeId, List<String> seatCodes) {
        Map<String, List<Integer>> rowSeatNumbers = new TreeMap<>();
        for (Map<String, Object> r : seatRepository.findSeatRowsByRoomId(roomId)) {
            String hang = String.valueOf(r.get("HangGhe"));
            int soGhe = ((Number) r.get("SoGhe")).intValue();
            rowSeatNumbers.computeIfAbsent(hang, k -> new ArrayList<>()).add(soGhe);
        }
        rowSeatNumbers.values().forEach(Collections::sort);

        Map<String, Set<Integer>> selectedByRow = new TreeMap<>();
        for (String code : seatCodes) {
            Matcher m = SEAT_CODE_PATTERN.matcher(code);
            if (!m.matches()) {
                continue; // mã ghế không hợp lệ đã bị chặn ở bước kiểm tra tồn tại phía trên
            }
            String hang = m.group(1).toUpperCase();
            int soGhe = Integer.parseInt(m.group(2));
            selectedByRow.computeIfAbsent(hang, k -> new HashSet<>()).add(soGhe);
        }

        Map<String, Set<Integer>> soldByRow = new TreeMap<>();
        for (Map<String, Object> r : bookingRepository.findBookedSeatRows(showtimeId)) {
            String hang = String.valueOf(r.get("HangGhe"));
            int soGhe = ((Number) r.get("SoGhe")).intValue();
            soldByRow.computeIfAbsent(hang, k -> new HashSet<>()).add(soGhe);
        }

        // Khoá ghế theo số người, mô phỏng đúng ảnh mẫu CGV thật:
        //  - Đi 1 người: khoá 2 cụm rìa + khoá 2 ghế giữa mỗi khối 4 ghế
        //    (chỉ chừa 2 ghế ngoài cùng của khối đó).
        //  - Đi 3 người: chỉ khoá 2 cụm rìa.
        //  - Đi 2 người hoặc từ 4 người trở lên: không khoá gì.
        // Dùng seatCodes.size() làm số người vì mỗi ghế trong 1 booking
        // tương ứng đúng 1 người.
        int headcount = seatCodes.size();
        if (headcount == 1 || headcount == 3) {
            for (Map.Entry<String, Set<Integer>> entry : selectedByRow.entrySet()) {
                String hang = entry.getKey();
                List<Integer> rowNumbers = rowSeatNumbers.getOrDefault(hang, List.of());
                Set<Integer> lockedNumbers = computeLockedSeatNumbers(rowNumbers, headcount);
                for (Integer soGhe : entry.getValue()) {
                    if (lockedNumbers.contains(soGhe)) {
                        throw new InvalidBookingException(
                                "Ghế " + hang + soGhe + " đang bị khoá với số người hiện tại (" + headcount + "). Vui lòng chọn ghế khác.");
                    }
                }
            }
        }

        // Đặt đúng 2 vé: bắt buộc 2 ghế phải liền kề nhau (cùng 1 khối hiển
        // thị 2-4-4-2, đứng sát nhau) — kiểm tra độc lập với vòng lặp cụm
        // bên dưới vì đây là luật riêng cho trường hợp headcount == 2, áp
        // dụng cả khi 2 ghế không tạo ra ghế lẻ nào (nên vòng lặp orphan
        // không tự bắt được lỗi này).
        // Từ 3 vé trở lên: tổng quát hơn — không bao giờ được để 1 ghế
        // đứng lẻ 1 mình (không liền ai) trong cùng 1 khối hiển thị, phải
        // luôn đi theo nhóm liền nhau cỡ 2-4 ghế (khớp isBrushLocked ở
        // chon-ghe.js). Đi 1 người thì bỏ qua (không ép nhóm).
        if (headcount == 2) {
            validateMandatoryAdjacentPair(rowSeatNumbers, selectedByRow);
        } else if (headcount >= 3) {
            validateNoSingletonRun(rowSeatNumbers, selectedByRow);
        }

        for (Map.Entry<String, Set<Integer>> entry : selectedByRow.entrySet()) {
            String hang = entry.getKey();
            Set<Integer> selected = entry.getValue();
            Set<Integer> sold = soldByRow.getOrDefault(hang, Set.of());
            List<List<Integer>> clusters = buildVisualBlocks(rowSeatNumbers.getOrDefault(hang, List.of()));

            for (List<Integer> cluster : clusters) {
                List<Integer> selInCluster = cluster.stream().filter(selected::contains).toList();
                if (selInCluster.isEmpty()) continue;

                if (cluster.size() == 2 && selInCluster.size() == 1) {
                    throw new InvalidBookingException("Cụm ghế đôi hàng " + hang + " phải chọn trọn cả 2 ghế, không được chọn lẻ 1 ghế");
                }

                for (int i = 0; i < cluster.size(); i++) {
                    int seatNo = cluster.get(i);
                    if (sold.contains(seatNo) || selected.contains(seatNo)) continue; // chỉ xét ghế còn trống

                    boolean leftSelected = i > 0 && selected.contains(cluster.get(i - 1));
                    boolean leftOccupied = i > 0 && (sold.contains(cluster.get(i - 1)) || leftSelected);
                    boolean rightSelected = i < cluster.size() - 1 && selected.contains(cluster.get(i + 1));
                    boolean rightOccupied = i < cluster.size() - 1 && (sold.contains(cluster.get(i + 1)) || rightSelected);

                    if (leftOccupied && rightOccupied && (leftSelected || rightSelected)) {
                        throw new InvalidBookingException(
                                "Không được để trống ghế " + hang + seatNo
                                        + " một mình giữa 2 nhóm khách, vui lòng chọn thêm ghế đó hoặc đổi vị trí khác");
                    }
                }
            }
        }
    }

    /**
     * Từ 3 vé trở lên: bất kỳ ghế trống nào được chọn cũng không được
     * đứng lẻ 1 mình (không liền kề ghế đã chọn nào khác) trong cùng 1
     * khối hiển thị — phải luôn đi theo dải liền nhau dài >= 2. Với các
     * cỡ nhóm cho phép mỗi lượt chọn ở frontend là {2,3,4} (không còn 5),
     * MỌI dải liền nhau có độ dài khác 1 đều luôn tách được thành các
     * nhóm 2/3/4 hợp lệ (2, 3, 4, 5=2+3, 6=2+2+2, 7=3+4, 8=4+4, ...) nên
     * chỉ cần chặn duy nhất trường hợp dải dài đúng 1 là đủ để đối xứng
     * với isBrushLocked()/placeBrush() ở chon-ghe.js.
     */
    private void validateNoSingletonRun(Map<String, List<Integer>> rowSeatNumbers,
                                         Map<String, Set<Integer>> selectedByRow) {
        for (Map.Entry<String, Set<Integer>> entry : selectedByRow.entrySet()) {
            String hang = entry.getKey();
            Set<Integer> selected = entry.getValue();
            List<List<Integer>> clusters = buildVisualBlocks(rowSeatNumbers.getOrDefault(hang, List.of()));

            for (List<Integer> cluster : clusters) {
                int i = 0;
                while (i < cluster.size()) {
                    if (!selected.contains(cluster.get(i))) {
                        i++;
                        continue;
                    }
                    int start = i;
                    while (i < cluster.size() && selected.contains(cluster.get(i))) i++;
                    if (i - start == 1) {
                        throw new InvalidBookingException(
                                "Ghế " + hang + cluster.get(start) + " đang được chọn lẻ 1 mình — từ 3 vé trở lên "
                                        + "phải chọn theo nhóm ghế liền nhau (2-4 ghế), vui lòng ghép thêm ghế bên cạnh hoặc đổi vị trí khác.");
                    }
                }
            }
        }
    }

    /**
     * Đặt đúng 2 vé (headcount == 2): bắt buộc 2 ghế đã chọn phải liền kề
     * nhau — cùng 1 hàng, cùng 1 khối hiển thị (buildVisualBlocks, ranh
     * giới là lối đi) và đứng ở 2 vị trí sát nhau trong khối đó. Đối xứng
     * với handleSeatClick/placeBrush ở chon-ghe.js (frontend đã ép luôn
     * chọn/bỏ theo cặp nên bình thường không lọt tới đây, hàm này chặn
     * trường hợp gọi thẳng API).
     */
    private void validateMandatoryAdjacentPair(Map<String, List<Integer>> rowSeatNumbers,
                                                Map<String, Set<Integer>> selectedByRow) {
        if (selectedByRow.size() != 1) {
            throw new InvalidBookingException("Đặt 2 vé bắt buộc chọn 2 ghế liền kề nhau trong cùng một hàng.");
        }
        Map.Entry<String, Set<Integer>> only = selectedByRow.entrySet().iterator().next();
        List<Integer> nums = new ArrayList<>(only.getValue());
        if (nums.size() != 2) {
            throw new InvalidBookingException("Đặt 2 vé bắt buộc chọn đúng 2 ghế.");
        }
        Collections.sort(nums);
        List<List<Integer>> blocks = buildVisualBlocks(rowSeatNumbers.getOrDefault(only.getKey(), List.of()));
        boolean adjacent = blocks.stream().anyMatch(block -> {
            int idxA = block.indexOf(nums.get(0));
            int idxB = block.indexOf(nums.get(1));
            return idxA >= 0 && idxB >= 0 && Math.abs(idxA - idxB) == 1;
        });
        if (!adjacent) {
            throw new InvalidBookingException(
                    "Đặt 2 vé bắt buộc chọn 2 ghế liền kề nhau, không được chọn 2 ghế cách nhau bởi lối đi hoặc ở vị trí rời rạc.");
        }
    }

    /**
     * Chia 1 hàng thành các khối hiển thị kiểu rạp thật: 2 ghế | 4 ghế | 4
     * ghế | 2 ghế (có lối đi giữa các khối) — PHẢI khớp tuyệt đối với
     * getVisualBlocks() ở chon-ghe.js. Hàng <=6 ghế thì không chia lối đi,
     * trả về nguyên 1 khối.
     */
    private static List<List<Integer>> buildVisualBlocks(List<Integer> sortedRowNumbers) {
        int n = sortedRowNumbers.size();
        int edge = 2;
        int remaining = n - edge * 2;
        int[] sizes;
        if (n <= 6 || remaining <= 0) {
            sizes = new int[]{n};
        } else {
            int half = (remaining + 1) / 2; // ceil(remaining/2)
            sizes = new int[]{edge, half, remaining - half, edge};
        }
        List<List<Integer>> blocks = new ArrayList<>();
        int idx = 0;
        for (int size : sizes) {
            if (size <= 0) continue;
            blocks.add(new ArrayList<>(sortedRowNumbers.subList(idx, idx + size)));
            idx += size;
        }
        return blocks;
    }

    /**
     * Tập SoGhe bị khoá của 1 hàng theo số người — PHẢI khớp tuyệt đối với
     * computeLockedSeatIds() ở chon-ghe.js:
     *  - 1 người: khoá 2 khối rìa + khoá 2 ghế giữa mỗi khối giữa (chỉ mở
     *    2 ghế ngoài cùng của khối đó).
     *  - 3 người: chỉ khoá 2 khối rìa.
     *  - Số người khác: không khoá gì (hàm không được gọi tới trong các
     *    trường hợp này).
     * Hàng không chia đủ 4 khối (<=6 ghế) thì không khoá gì.
     */
    private static Set<Integer> computeLockedSeatNumbers(List<Integer> sortedRowNumbers, int headcount) {
        Set<Integer> locked = new HashSet<>();
        List<List<Integer>> blocks = buildVisualBlocks(sortedRowNumbers);
        if (blocks.size() < 4) return locked;

        locked.addAll(blocks.get(0));
        locked.addAll(blocks.get(blocks.size() - 1));

        if (headcount == 1) {
            for (int bi = 1; bi < blocks.size() - 1; bi++) {
                List<Integer> block = blocks.get(bi);
                for (int i = 1; i < block.size() - 1; i++) {
                    locked.add(block.get(i));
                }
            }
        }
        return locked;
    }

    public record BookingResult(Long bookingId, List<String> seats, BigDecimal total) {
    }

    public static class InvalidBookingException extends RuntimeException {
        public InvalidBookingException(String message) {
            super(message);
        }
    }

    public static class SeatTakenException extends RuntimeException {
        private final List<String> conflictSeats;

        public SeatTakenException(String message, List<String> conflictSeats) {
            super(message);
            this.conflictSeats = conflictSeats;
        }

        public List<String> getConflictSeats() {
            return conflictSeats;
        }
    }

    
}
