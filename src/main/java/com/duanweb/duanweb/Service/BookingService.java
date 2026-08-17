package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Entity.Booking;
import com.duanweb.duanweb.Entity.BookingSeat;
import com.duanweb.duanweb.Entity.Showtime;
import com.duanweb.duanweb.Repository.BookingRepository;
import com.duanweb.duanweb.Repository.BookingSeatRepository;
import com.duanweb.duanweb.Repository.SeatRepository;
import com.duanweb.duanweb.Repository.ShowtimeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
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

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);
    private static final int MAX_SEATS_PER_BOOKING = 8;

    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository;
    private final SeatRepository seatRepository;
    private final ShowtimeRepository showtimeRepository;

    public BookingService(BookingRepository bookingRepository, BookingSeatRepository bookingSeatRepository,
                          SeatRepository seatRepository, ShowtimeRepository showtimeRepository) {
        this.bookingRepository = bookingRepository;
        this.bookingSeatRepository = bookingSeatRepository;
        this.seatRepository = seatRepository;
        this.showtimeRepository = showtimeRepository;
    }

    public List<String> findBookedSeatCodes(Integer showtimeId) {
        return bookingRepository.findBookedSeatRows(showtimeId).stream().map(BookingService::seatCode).toList();
    }

    public BookingDetailResponse findBookingDetail(Long bookingId) {
        List<Map<String, Object>> headers = bookingRepository.findBookingHeader(bookingId);
        if (headers.isEmpty()) {
            return null;
        }

        Map<String, Object> header = headers.get(0);
        List<Map<String, Object>> seats = bookingRepository.findBookingSeatRows(bookingId);
        BigDecimal total = seats.stream()
                .map(row -> toBigDecimal(row.get("unitPrice")))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        List<String> seatCodes = seats.stream()
                .map(row -> stringValue(row.get("row")) + numberValue(row.get("seatNumber")))
                .toList();

        return new BookingDetailResponse(
                longValue(header.get("bookingId")),
                stringValue(header.get("customer")),
                stringValue(header.get("phone")),
                stringValue(header.get("email")),
                stringValue(header.get("bookingStatus")),
                toLocalDateTime(header.get("bookedAt")),
                stringValue(header.get("movieTitle")),
                toLocalDateTime(header.get("showtimeStart")),
                seatCodes,
                total);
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
        if (seatCodes == null || seatCodes.isEmpty() || seatCodes.size() > MAX_SEATS_PER_BOOKING) {
            throw new InvalidBookingException("Số lượng vé phải từ 1 đến " + MAX_SEATS_PER_BOOKING);
        }

        // This lock is deliberately acquired before checking occupied seats. A
        // BookingSeat-only lock misses the first concurrent booking for a seat.
        List<Map<String, Object>> infoRows = bookingRepository.findShowtimeBookingInfoForUpdate(showtimeId);
        if (infoRows.isEmpty()) {
            throw new InvalidBookingException("Suất chiếu không tồn tại");
        }
        Map<String, Object> info = infoRows.get(0);
        Integer roomId = numberValue(info.get("roomId"));
        BigDecimal price = toBigDecimal(info.get("price"));

        Map<String, Integer> seatsByCode = seatRepository.findSeatRowsByRoomId(roomId).stream()
                .collect(Collectors.toMap(BookingService::seatCode, row -> numberValue(row.get("seatId"))));

        List<String> normalizedCodes = seatCodes.stream()
                .map(code -> code == null ? "" : code.trim().toUpperCase())
                .toList();
        if (new HashSet<>(normalizedCodes).size() != normalizedCodes.size()) {
            throw new InvalidBookingException("Danh sách ghế có mã bị trùng lặp");
        }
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
            log.warn("Booking rejected because seats are already occupied: showtimeId={}, seats={}",
                    showtimeId, conflictSeats);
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
        log.info("Booking created: bookingId={}, showtimeId={}, seatCount={}, userId={}",
                savedBooking.getBookingID(), showtimeId, seatIds.size(), userId);
        return new BookingResult(savedBooking.getBookingID(), normalizedCodes, total);
    }

    @Transactional
    public CancellationResult cancelUserBooking(Long bookingId, Integer userId) {
        Booking booking = bookingRepository.findLockedBookingByBookingIDAndUserID(bookingId, userId).orElse(null);
        if (booking == null) {
            log.warn("Cancellation rejected because booking is not owned or does not exist: bookingId={}, userId={}",
                    bookingId, userId);
            return CancellationResult.NOT_FOUND;
        }
        if (isCancelled(booking.getTrangThai())) {
            log.info("Cancellation is idempotent because booking is already cancelled: bookingId={}", bookingId);
            return CancellationResult.ALREADY_CANCELLED;
        }
        if (!isCancellable(booking.getTrangThai())) {
            log.warn("Cancellation rejected because of booking status: bookingId={}, status={}",
                    bookingId, booking.getTrangThai());
            return CancellationResult.NOT_ALLOWED;
        }

        Showtime showtime = showtimeRepository.findById(booking.getShowTimeID()).orElse(null);
        if (showtime == null || showtime.getThoiGianBatDau() == null) {
            log.error("Cannot cancel booking because showtime is missing: bookingId={}, showtimeId={}",
                    bookingId, booking.getShowTimeID());
            return CancellationResult.NOT_ALLOWED;
        }
        LocalDateTime cancellationDeadline = showtime.getThoiGianBatDau().minusDays(1);
        if (LocalDateTime.now().isAfter(cancellationDeadline)) {
            log.warn("Cancellation rejected after deadline: bookingId={}, deadline={}", bookingId, cancellationDeadline);
            return CancellationResult.TOO_LATE;
        }
        booking.setTrangThai("DaHuy");
        bookingRepository.save(booking);
        log.info("Booking cancelled: bookingId={}, userId={}", bookingId, userId);
        return CancellationResult.CANCELLED;
    }

    // Lịch sử đặt vé cho Admin, dùng để hiển thị bảng vé + tính doanh thu.
    // Mỗi phần tử trả về: BookingID, Phone, MovieTitle, ThoiGianBatDau, Seats (chuỗi "A1,A2"), Total (tổng tiền booking)
    public List<Map<String, Object>> findAdminBookingHistory(Integer movieId) {
        return bookingRepository.findAdminBookingHistoryRows(movieId);
    }

    private static String seatCode(Map<String, Object> row) {
        return stringValue(row.get("row")) + numberValue(row.get("seatNumber"));
    }

    private static boolean isCancellable(String status) {
        return "DaDat".equals(status) || "PENDING".equals(status) || "SUCCESS".equals(status);
    }

    private static boolean isCancelled(String status) {
        return "DaHuy".equals(status) || "CANCELLED".equals(status);
    }

    private static String stringValue(Object value) {
        return value == null ? "" : String.valueOf(value);
    }

    private static long longValue(Object value) {
        return value instanceof Number number ? number.longValue() : Long.parseLong(String.valueOf(value));
    }

    private static int numberValue(Object value) {
        return value instanceof Number number ? number.intValue() : Integer.parseInt(String.valueOf(value));
    }

    private static BigDecimal toBigDecimal(Object value) {
        if (value == null) return BigDecimal.ZERO;
        if (value instanceof BigDecimal decimal) return decimal;
        if (value instanceof Number number) return new BigDecimal(number.toString());
        return new BigDecimal(String.valueOf(value));
    }

    private static LocalDateTime toLocalDateTime(Object value) {
        if (value == null) return null;
        if (value instanceof LocalDateTime dateTime) return dateTime;
        if (value instanceof Timestamp timestamp) return timestamp.toLocalDateTime();
        return LocalDateTime.parse(String.valueOf(value));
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
            String hang = stringValue(r.get("row"));
            int soGhe = numberValue(r.get("seatNumber"));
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
            String hang = stringValue(r.get("row"));
            int soGhe = numberValue(r.get("seatNumber"));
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

    public record BookingDetailResponse(Long bookingId, String customer, String phone, String email,
                                        String bookingStatus, LocalDateTime bookedAt, String movieTitle,
                                        LocalDateTime showtimeStart, List<String> seats, BigDecimal total) {
    }

    public enum CancellationResult {
        CANCELLED, ALREADY_CANCELLED, NOT_FOUND, NOT_ALLOWED, TOO_LATE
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
