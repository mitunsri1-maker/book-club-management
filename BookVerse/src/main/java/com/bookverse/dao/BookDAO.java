package com.bookverse.dao;

import com.bookverse.database.DBConnection;
import com.bookverse.model.Book;

import java.sql.*;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Data Access Object for Book catalogue CRUD, filtering, and analytics.
 */
public class BookDAO {

    public Book insert(Book book) throws SQLException {
        String sql = "INSERT INTO books (title, author, genre, isbn, description, publication_year, cover_image, reading_status, total_pages) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, book.getTitle());
            ps.setString(2, book.getAuthor());
            ps.setString(3, book.getGenre());
            ps.setString(4, book.getIsbn());
            ps.setString(5, book.getDescription());
            ps.setInt(6, book.getPublicationYear());
            ps.setString(7, book.getCoverImage());
            ps.setString(8, book.getReadingStatus());
            ps.setInt(9, book.getTotalPages());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    book.setBookId(keys.getInt(1));
                }
            }
            return book;
        }
    }

    public boolean update(Book book) throws SQLException {
        String sql = "UPDATE books SET title = ?, author = ?, genre = ?, isbn = ?, description = ?, " +
                     "publication_year = ?, cover_image = ?, reading_status = ?, total_pages = ? WHERE book_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, book.getTitle());
            ps.setString(2, book.getAuthor());
            ps.setString(3, book.getGenre());
            ps.setString(4, book.getIsbn());
            ps.setString(5, book.getDescription());
            ps.setInt(6, book.getPublicationYear());
            ps.setString(7, book.getCoverImage());
            ps.setString(8, book.getReadingStatus());
            ps.setInt(9, book.getTotalPages());
            ps.setInt(10, book.getBookId());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean delete(int bookId) throws SQLException {
        String sql = "DELETE FROM books WHERE book_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, bookId);
            return ps.executeUpdate() > 0;
        }
    }

    public Optional<Book> findById(int bookId) throws SQLException {
        String sql = "SELECT * FROM books WHERE book_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, bookId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRow(rs));
                }
            }
        }
        return Optional.empty();
    }

    public boolean isbnExists(String isbn, Integer excludeBookId) throws SQLException {
        String sql = excludeBookId == null
                ? "SELECT COUNT(*) FROM books WHERE isbn = ?"
                : "SELECT COUNT(*) FROM books WHERE isbn = ? AND book_id <> ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, isbn.trim());
            if (excludeBookId != null) {
                ps.setInt(2, excludeBookId);
            }
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && rs.getInt(1) > 0;
            }
        }
    }

    public List<Book> findAll() throws SQLException {
        String sql = "SELECT * FROM books ORDER BY created_at DESC, book_id DESC";
        List<Book> books = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                books.add(mapRow(rs));
            }
        }
        return books;
    }

    public List<Book> searchAndFilter(String query, String genre, String status) throws SQLException {
        StringBuilder sql = new StringBuilder("SELECT * FROM books WHERE 1=1");
        List<Object> params = new ArrayList<>();

        if (query != null && !query.isBlank()) {
            sql.append(" AND (LOWER(title) LIKE ? OR LOWER(author) LIKE ? OR LOWER(isbn) LIKE ?)");
            String like = "%" + query.trim().toLowerCase() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (genre != null && !genre.isBlank() && !"All Genres".equalsIgnoreCase(genre)) {
            sql.append(" AND genre = ?");
            params.add(genre);
        }
        if (status != null && !status.isBlank() && !"All Statuses".equalsIgnoreCase(status)) {
            sql.append(" AND reading_status = ?");
            params.add(status);
        }
        sql.append(" ORDER BY created_at DESC, book_id DESC");

        List<Book> books = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    books.add(mapRow(rs));
                }
            }
        }
        return books;
    }

    public List<String> findDistinctGenres() throws SQLException {
        String sql = "SELECT DISTINCT genre FROM books ORDER BY genre ASC";
        List<String> genres = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                genres.add(rs.getString("genre"));
            }
        }
        return genres;
    }

    public Map<String, Integer> countByGenre() throws SQLException {
        String sql = "SELECT genre, COUNT(*) AS total FROM books GROUP BY genre ORDER BY total DESC";
        Map<String, Integer> counts = new LinkedHashMap<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                counts.put(rs.getString("genre"), rs.getInt("total"));
            }
        }
        return counts;
    }

    public int countAll() throws SQLException {
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM books");
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private Book mapRow(ResultSet rs) throws SQLException {
        Book b = new Book();
        b.setBookId(rs.getInt("book_id"));
        b.setTitle(rs.getString("title"));
        b.setAuthor(rs.getString("author"));
        b.setGenre(rs.getString("genre"));
        b.setIsbn(rs.getString("isbn"));
        b.setDescription(rs.getString("description"));
        b.setPublicationYear(rs.getInt("publication_year"));
        b.setCoverImage(rs.getString("cover_image"));
        b.setReadingStatus(rs.getString("reading_status"));
        b.setTotalPages(rs.getInt("total_pages"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) {
            b.setCreatedAt(ts.toLocalDateTime());
        }
        return b;
    }
}
