package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Repository.BookingRepository;
import com.duanweb.duanweb.Repository.BookingSeatRepository;
import com.duanweb.duanweb.Repository.SeatRepository;
import com.duanweb.duanweb.Repository.ShowtimeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private BookingSeatRepository bookingSeatRepository;
    @Mock
    private SeatRepository seatRepository;
    @Mock
    private ShowtimeRepository showtimeRepository;

    private BookingService bookingService;

    @BeforeEach
    void setUp() {
        bookingService = new BookingService(bookingRepository, bookingSeatRepository, seatRepository, showtimeRepository);
    }

    @Test
    void rejectsMoreThanEightSeatsBeforeAccessingTheDatabase() {
        List<String> seats = List.of("A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9");

        assertThrows(BookingService.InvalidBookingException.class,
                () -> bookingService.createBooking(10, seats, "Customer", "0123456789", "", 1));

        verifyNoInteractions(bookingRepository, bookingSeatRepository, seatRepository, showtimeRepository);
    }

    @Test
    void rejectsDuplicateSeatCodesAfterNormalizingInput() {
        when(bookingRepository.findShowtimeBookingInfoForUpdate(10))
                .thenReturn(List.of(Map.of("roomId", 3, "price", BigDecimal.valueOf(100_000))));
        when(seatRepository.findSeatRowsByRoomId(3))
                .thenReturn(List.of(Map.of("seatId", 1, "row", "A", "seatNumber", 1)));

        assertThrows(BookingService.InvalidBookingException.class,
                () -> bookingService.createBooking(10, List.of("A1", " a1 "), "Customer", "0123456789", "", 1));

        verify(bookingRepository, never()).save(org.mockito.ArgumentMatchers.any());
        verifyNoInteractions(bookingSeatRepository);
    }
}
