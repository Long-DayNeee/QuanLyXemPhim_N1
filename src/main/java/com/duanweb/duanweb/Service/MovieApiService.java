package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Entity.Movie;
import com.duanweb.duanweb.Repository.MovieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
public class MovieApiService {

    private static final int TOP_REVENUE_LIMIT = 5;

    private final MovieRepository movieRepository;

    public MovieApiService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Map<String, Object>> findAllAsMap() {
        return movieRepository.findAllByOrderByMovieIDDesc().stream()
                .map(this::toMap)
                .toList();
    }

    public Optional<Map<String, Object>> findByIdAsMap(Integer id) {
        if (id == null || id <= 0) {
            return Optional.empty();
        }
        return movieRepository.findById(id).map(this::toMap);
    }

    public List<Map<String, Object>> findTopRevenueMovies() {
        List<Map<String, Object>> result = new ArrayList<>();
        Set<Integer> selectedIds = new HashSet<>();

        for (Map<String, Object> revenueRow : movieRepository.findMovieRevenueRanking()) {
            if (result.size() >= TOP_REVENUE_LIMIT) {
                break;
            }

            Integer movieId = toInteger(revenueRow.get("MovieID"));
            if (movieId == null || !selectedIds.add(movieId)) {
                continue;
            }

            movieRepository.findById(movieId).ifPresent(movie -> {
                Map<String, Object> item = toMap(movie);
                item.put("DoanhThu", revenueRow.getOrDefault("DoanhThu", BigDecimal.ZERO));
                result.add(item);
            });
        }

        if (result.size() < TOP_REVENUE_LIMIT) {
            List<Movie> fallback = new ArrayList<>(movieRepository.findAllByOrderByMovieIDDesc());
            fallback.removeIf(movie -> selectedIds.contains(movie.getMovieID()));
            Collections.shuffle(fallback);

            fallback.stream()
                    .limit(TOP_REVENUE_LIMIT - result.size())
                    .forEach(movie -> {
                        Map<String, Object> item = toMap(movie);
                        item.put("DoanhThu", BigDecimal.ZERO);
                        result.add(item);
                    });
        }

        return result;
    }

    public List<Map<String, Object>> getRelatedMovies(Integer movieId) {
        if (movieId == null || movieId <= 0) {
            return List.of();
        }

        Movie currentMovie = movieRepository.findById(movieId).orElse(null);
        if (currentMovie == null) {
            return List.of();
        }

        Set<String> currentGenres = splitGenres(currentMovie.getTheLoai());
        if (currentGenres.isEmpty()) {
            return List.of();
        }

        return movieRepository.findAllByOrderByMovieIDDesc().stream()
                .filter(movie -> !movieId.equals(movie.getMovieID()))
                .filter(movie -> currentGenres.stream()
                        .anyMatch(splitGenres(movie.getTheLoai())::contains))
                .limit(5)
                .map(this::toMap)
                .toList();
    }

    public String findPosterUrl(Integer id) {
        if (id == null || id <= 0) {
            return "";
        }
        return movieRepository.findById(id)
                .map(Movie::getPosterUrl)
                .orElse("");
    }

    public Integer create(MovieData data) {
        Movie movie = new Movie();
        applyData(movie, data);
        return movieRepository.save(movie).getMovieID();
    }

    public void update(Integer id, MovieData data) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Movie id is invalid");
        }

        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Movie not found"));
        applyData(movie, data);
        movieRepository.save(movie);
    }

    @Transactional
    public void delete(Integer id) {
        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Movie id is invalid");
        }
        movieRepository.deleteBookingSeatsByMovieId(id);
        movieRepository.deleteBookingsByMovieId(id);
        movieRepository.deleteShowtimesByMovieId(id);
        movieRepository.deleteById(id);
    }

    private void applyData(Movie movie, MovieData data) {
        if (data == null) {
            throw new IllegalArgumentException("Movie data is required");
        }

        movie.setTieuDe(data.getTieuDe());
        movie.setThoiLuong(data.getThoiLuong());
        movie.setDoTuoi(data.getDoTuoi());
        movie.setNgayKhoiChieu(data.getNgayKhoiChieu());
        movie.setTheLoai(data.getTheLoai());
        movie.setGiaVe(data.getGiaVe());
        movie.setNgonNgu(data.getNgonNgu());
        movie.setDaoDien(data.getDaoDien());
        movie.setDienVien(data.getCast());
        movie.setMieuTa(data.getMieuTa());
        movie.setTrailerID(data.getTrailerID());
        movie.setPosterUrl(data.getPosterUrl());
    }

    private Map<String, Object> toMap(Movie movie) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("MovieID", movie.getMovieID());
        map.put("movieId", movie.getMovieID());
        map.put("TieuDe", movie.getTieuDe());
        map.put("title", movie.getTieuDe());
        map.put("ThoiLuong", movie.getThoiLuong());
        map.put("duration", movie.getThoiLuong());
        map.put("DoTuoi", movie.getDoTuoi());
        map.put("ageRate", movie.getDoTuoi());
        map.put("NgayKhoiChieu", movie.getNgayKhoiChieu());
        map.put("NgayChieu", movie.getNgayKhoiChieu());
        map.put("premiere", movie.getNgayKhoiChieu());
        map.put("TheLoai", movie.getTheLoai());
        map.put("GiaVe", movie.getGiaVe());
        map.put("price", movie.getGiaVe());
        map.put("NgonNgu", movie.getNgonNgu());
        map.put("language", movie.getNgonNgu());
        map.put("DaoDien", movie.getDaoDien());
        map.put("director", movie.getDaoDien());
        map.put("DienVien", movie.getDienVien());
        map.put("cast", movie.getDienVien());
        map.put("MieuTa", movie.getMieuTa());
        map.put("description", movie.getMieuTa());
        map.put("TrailerID", movie.getTrailerID());
        map.put("Trailer_ID", movie.getTrailerID());
        map.put("trailerID", movie.getTrailerID());
        map.put("PosterUrl", movie.getPosterUrl());
        map.put("posterUrl", movie.getPosterUrl());
        return map;
    }

    private Set<String> splitGenres(String genreText) {
        if (genreText == null || genreText.isBlank()) {
            return Set.of();
        }

        Set<String> genres = new HashSet<>();
        for (String genre : genreText.split(",")) {
            String normalized = genre.trim().toLowerCase(Locale.ROOT);
            if (!normalized.isBlank()) {
                genres.add(normalized);
            }
        }
        return genres;
    }

    private Integer toInteger(Object value) {
        if (value instanceof Number number) {
            return number.intValue();
        }
        if (value == null) {
            return null;
        }
        try {
            return Integer.valueOf(value.toString());
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    /**
     * Explicit DTO rather than a Java record so every compiler/IDE can resolve
     * the accessors without relying on generated record bytecode.
     */
    public static final class MovieData {
        private final String tieuDe;
        private final Integer thoiLuong;
        private final String doTuoi;
        private final LocalDate ngayKhoiChieu;
        private final String theLoai;
        private final BigDecimal giaVe;
        private final String ngonNgu;
        private final String daoDien;
        private final String cast;
        private final String mieuTa;
        private final String trailerID;
        private final String posterUrl;

        public MovieData(String tieuDe, Integer thoiLuong, String doTuoi,
                         LocalDate ngayKhoiChieu, String theLoai, BigDecimal giaVe,
                         String ngonNgu, String daoDien, String cast, String mieuTa,
                         String trailerID, String posterUrl) {
            this.tieuDe = tieuDe;
            this.thoiLuong = thoiLuong;
            this.doTuoi = doTuoi;
            this.ngayKhoiChieu = ngayKhoiChieu;
            this.theLoai = theLoai;
            this.giaVe = giaVe;
            this.ngonNgu = ngonNgu;
            this.daoDien = daoDien;
            this.cast = cast;
            this.mieuTa = mieuTa;
            this.trailerID = trailerID;
            this.posterUrl = posterUrl;
        }

        public String getTieuDe() { return tieuDe; }
        public Integer getThoiLuong() { return thoiLuong; }
        public String getDoTuoi() { return doTuoi; }
        public LocalDate getNgayKhoiChieu() { return ngayKhoiChieu; }
        public String getTheLoai() { return theLoai; }
        public BigDecimal getGiaVe() { return giaVe; }
        public String getNgonNgu() { return ngonNgu; }
        public String getDaoDien() { return daoDien; }
        public String getCast() { return cast; }
        public String getMieuTa() { return mieuTa; }
        public String getTrailerID() { return trailerID; }
        public String getPosterUrl() { return posterUrl; }
    }
}
