package com.duanweb.duanweb.Entity;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "movie")
public class Movie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "movieid")
    private Integer movieID;

    @Column(name = "tieude", nullable = false)
    private String tieuDe;

    @Column(name = "dotuoi")
    private String doTuoi;

    @Column(name = "thoiluong")
    private Integer thoiLuong;

    @Column(name = "ngaykhoichieu")
    private LocalDate ngayKhoiChieu;

    @Column(name = "theloai")
    private String theLoai;

    @Column(name = "mieuta")
    private String mieuTa;

    @Column(name = "posterurl")
    private String posterUrl;

    @Column(name = "trailerid")
    private String trailerID;

    @Column(name = "ngonngu")
    private String ngonNgu;

    @Column(name = "giave")
    private BigDecimal giaVe;

    @Column(name = "daodien")
    private String daoDien;

    @Column(name = "dienvien")
    private String dienVien;

    public Movie() {
    }

    public Movie(Integer movieID, String tieuDe, String doTuoi, Integer thoiLuong,
                 LocalDate ngayKhoiChieu, String theLoai, String mieuTa, String posterUrl,
                 String trailerID, String ngonNgu, BigDecimal giaVe, String daoDien,
                 String dienVien) {
        this.movieID = movieID;
        this.tieuDe = tieuDe;
        this.doTuoi = doTuoi;
        this.thoiLuong = thoiLuong;
        this.ngayKhoiChieu = ngayKhoiChieu;
        this.theLoai = theLoai;
        this.mieuTa = mieuTa;
        this.posterUrl = posterUrl;
        this.trailerID = trailerID;
        this.ngonNgu = ngonNgu;
        this.giaVe = giaVe;
        this.daoDien = daoDien;
        this.dienVien = dienVien;
    }

    public Integer getMovieID() { return movieID; }
    public void setMovieID(Integer movieID) { this.movieID = movieID; }

    public String getTieuDe() { return tieuDe; }
    public void setTieuDe(String tieuDe) { this.tieuDe = tieuDe; }

    public String getDoTuoi() { return doTuoi; }
    public void setDoTuoi(String doTuoi) { this.doTuoi = doTuoi; }

    public Integer getThoiLuong() { return thoiLuong; }
    public void setThoiLuong(Integer thoiLuong) { this.thoiLuong = thoiLuong; }

    public LocalDate getNgayKhoiChieu() { return ngayKhoiChieu; }
    public void setNgayKhoiChieu(LocalDate ngayKhoiChieu) { this.ngayKhoiChieu = ngayKhoiChieu; }

    public String getTheLoai() { return theLoai; }
    public void setTheLoai(String theLoai) { this.theLoai = theLoai; }

    public String getMieuTa() { return mieuTa; }
    public void setMieuTa(String mieuTa) { this.mieuTa = mieuTa; }

    public String getPosterUrl() { return posterUrl; }
    public void setPosterUrl(String posterUrl) { this.posterUrl = posterUrl; }

    public String getTrailerID() { return trailerID; }
    public void setTrailerID(String trailerID) { this.trailerID = trailerID; }

    public String getNgonNgu() { return ngonNgu; }
    public void setNgonNgu(String ngonNgu) { this.ngonNgu = ngonNgu; }

    public BigDecimal getGiaVe() { return giaVe; }
    public void setGiaVe(BigDecimal giaVe) { this.giaVe = giaVe; }

    public String getDaoDien() { return daoDien; }
    public void setDaoDien(String daoDien) { this.daoDien = daoDien; }

    public String getDienVien() { return dienVien; }
    public void setDienVien(String dienVien) { this.dienVien = dienVien; }
}
