package com.bookverse.service;

import com.bookverse.dao.BookDAO;
import com.bookverse.model.Book;
import com.bookverse.util.ValidationUtil;

import java.sql.SQLException;
import java.time.Year;
import java.util.List;

/**
 * Business logic layer for Book Catalogue management, ISBN validation, and genre filtering.
 */
public class BookService {

    private final BookDAO bookDAO = new BookDAO();

    public List<Book> getAllBooks() throws SQLException {
        return bookDAO.findAll();
    }

    public List<Book> searchAndFilter(String query, String genre, String status) throws SQLException {
        return bookDAO.searchAndFilter(query, genre, status);
    }

    public List<String> getGenres() throws SQLException {
        return bookDAO.findDistinctGenres();
    }

    public Book addBook(Book book) throws SQLException {
        validateBook(book, null);
        return bookDAO.insert(book);
    }

    public boolean updateBook(Book book) throws SQLException {
        if (book == null || book.getBookId() <= 0) {
            throw new IllegalArgumentException("Valid book selection required.");
        }
        validateBook(book, book.getBookId());
        return bookDAO.update(book);
    }

    public boolean deleteBook(int bookId) throws SQLException {
        return bookDAO.delete(bookId);
    }

    private void validateBook(Book book, Integer excludeBookId) throws SQLException {
        if (ValidationUtil.isNullOrBlank(book.getTitle())) {
            throw new IllegalArgumentException("Book title is required.");
        }
        if (ValidationUtil.isNullOrBlank(book.getAuthor())) {
            throw new IllegalArgumentException("Author name is required.");
        }
        if (ValidationUtil.isNullOrBlank(book.getGenre())) {
            throw new IllegalArgumentException("Genre is required.");
        }
        if (!ValidationUtil.isValidIsbn(book.getIsbn())) {
            throw new IllegalArgumentException("ISBN format is invalid (use ISBN-10 or ISBN-13).");
        }
        if (bookDAO.isbnExists(book.getIsbn(), excludeBookId)) {
            throw new IllegalArgumentException("Duplicate ISBN detected: " + book.getIsbn());
        }
        int maxYear = Year.now().getValue() + 1;
        if (book.getPublicationYear() < 1400 || book.getPublicationYear() > maxYear) {
            throw new IllegalArgumentException("Publication year must be between 1400 and " + maxYear + ".");
        }
        if (book.getTotalPages() <= 0) {
            book.setTotalPages(280);
        }
        if (ValidationUtil.isNullOrBlank(book.getReadingStatus())) {
            book.setReadingStatus("Not Started");
        }
    }
}
