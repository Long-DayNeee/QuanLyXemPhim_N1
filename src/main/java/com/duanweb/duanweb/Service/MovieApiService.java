package com.duanweb.duanweb.Service;

import com.duanweb.duanweb.Entity.Movie;
import com.duanweb.duanweb.Repository.MovieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
public class MovieApiService {

    private final MovieRepository movieRepository;

    public MovieApiService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public List<Map<String, Object>> findAllAsMap() {
        return movieRepository.findAllByOrderByMovieIDDesc().stream().map(this::toMap).toList();
    }

    public Optional<Map<String, Object>> findByIdAsMap(Integer id) {
        return movieRepository.findById(id).map(this::toMap);
    }

    public List<Map<String, Object>> findTopRevenueMovies() {
        final int limit = 5;
        List<Map<String, Object>> result = new ArrayList<>();
        Set<Integer> selectedIds = new HashSet<>();

        for (Map<String, Object> revenueRow : movieRepository.findMovieRevenueRanking()) {
            if (result.size() == limit) {
                break;
            }
            Integer movieId = ((Number) revenueRow.get("MovieID")).intValue();
            movieRepository.findById(movieId).ifPresent(movie -> {
                Map<String, Object> item = toMap(movie);
                item.put("DoanhThu", revenueRow.get("DoanhThu"));
                result.add(item);
                selectedIds.add(movieId);
            });
        }

        if (result.size() < limit) {
            List<Movie> fallback = new ArrayList<>(movieRepository.findAll());
            fallback.removeIf(movie -> selectedIds.contains(movie.getMovieID()));
            Collections.shuffle(fallback);
            fallback.stream().limit(limit - result.size()).forEach(movie -> {
                Map<String, Object> item = toMap(movie);
                item.put("DoanhThu", BigDecimal.ZERO);
                result.add(item);
            });
        }
        return result;
    }

    public List<Map<String, Object>> getRelatedMovies(Integer movieId) {

    Movie currentMovie = movieRepository.findById(movieId)
            .orElse(null);

    if (currentMovie == null) {
        return List.of();
    }

    Set<String> currentGenres = splitGenres(currentMovie.getTheLoai());

    if (currentGenres.isEmpty()) {
        return List.of();
    }

    List<Movie> allMovies = movieRepository.findAllByOrderByMovieIDDesc();

    return allMovies.stream()
            .filter(movie -> !movie.getMovieID().equals(movieId))
            .filter(movie -> {
                Set<String> movieGenres = splitGenres(movie.getTheLoai());

                return currentGenres.stream()
                        .anyMatch(movieGenres::contains);
            })
            .limit(5)
            .map(this::toMap)
            .toList();
    }

    private Set<String> splitGenres(String genreText) {

    if (genreText == null || genreText.isBlank()) {
        return Set.of();
    }

    Set<String> genres = new HashSet<>();

    for (String genre : genreText.split(",")) {
        String normalized = genre
                .trim()
                .toLowerCase(java.util.Locale.ROOT);

        if (!normalized.isBlank()) {
            genres.add(normalized);
        }
    }

    return genres;
}


    public String findPosterUrl(Integer id) {
        return movieRepository.findById(id).map(Movie::getPosterUrl).orElse("");
    }

    public Integer create(MovieData data) {
        Movie movie = new Movie();
        applyData(movie, data);
        return movieRepository.save(movie).getMovieID();
    }

    public void update(Integer id, MovieData data) {
        Movie movie = movieRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Movie not found"));
        applyData(movie, data);
        movieRepository.save(movie);
    }

    @Transactional
    public void delete(Integer id) {
        movieRepository.deleteBookingSeatsByMovieId(id);
        movieRepository.deleteBookingsByMovieId(id);
        movieRepository.deleteShowtimesByMovieId(id);
        movieRepository.deleteById(id);
    }

    private void applyData(Movie movie, MovieData data) {
        movie.setTieuDe(data.tieuDe());
        movie.setThoiLuong(data.thoiLuong());
        movie.setDoTuoi(data.doTuoi());
        movie.setNgayKhoiChieu(data.ngayKhoiChieu());
        movie.setTheLoai(data.theLoai());
        movie.setGiaVe(data.giaVe());
        movie.setNgonNgu(data.ngonNgu());
        movie.setDaoDien(data.daoDien());
        movie.setDienVien(data.cast());
        movie.setMieuTa(data.mieuTa());
        movie.setTrailerID(data.trailerID());
        movie.setPosterUrl(data.posterUrl());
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
        map.put("PosterUrl", movie.getPosterUrl());
        map.put("posterUrl", movie.getPosterUrl());
        return map;
    }

    public record MovieData(
            String tieuDe,
            Integer thoiLuong,
            String doTuoi,
            LocalDate ngayKhoiChieu,
            String theLoai,
            BigDecimal giaVe,
            String ngonNgu,
            String daoDien,
            String cast,
            String mieuTa,
            String trailerID,
            String posterUrl) {
    }
}
