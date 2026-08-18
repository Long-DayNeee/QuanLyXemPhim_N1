package com.duanweb.duanweb.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Table;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class BookingMappingTest {

    @Test
    void mapsBookingFieldsToTheRequiredLegacyColumns() throws NoSuchFieldException {
        assertEquals("booking", Booking.class.getAnnotation(Table.class).name());
        assertEquals("showtimeid", columnName(Booking.class, "showTimeID"));
        assertEquals("tenkhachhang", columnName(Booking.class, "tenKhachHang"));
        assertEquals("trangthai", columnName(Booking.class, "trangThai"));
        assertEquals("ngaydat", columnName(Booking.class, "ngayDat"));
    }

    @Test
    void mapsBookingSeatsToTheSameTableUsedBySeatAvailabilityQueries() throws NoSuchFieldException {
        assertEquals("bookingseat", BookingSeat.class.getAnnotation(Table.class).name());
        assertEquals("bookingid", columnName(BookingSeat.class, "bookingID"));
        assertEquals("seatid", columnName(BookingSeat.class, "seatID"));
        assertEquals("dongia", columnName(BookingSeat.class, "donGia"));
    }

    private String columnName(Class<?> type, String field) throws NoSuchFieldException {
        return type.getDeclaredField(field).getAnnotation(Column.class).name();
    }
}
