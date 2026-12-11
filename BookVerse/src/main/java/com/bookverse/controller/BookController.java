package com.bookverse.controller;

import com.bookverse.model.Book;
import com.bookverse.service.BookService;
import com.bookverse.util.AlertUtil;
import javafx.collections.FXCollections;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.scene.layout.FlowPane;
import javafx.scene.layout.VBox;

import java.sql.SQLException;
import java.util.List;

/**
 * Controller for BooksView.fxml rendering an editorial book cover gallery
 * with genre/status filters and complete CRUD management.
 */
public class BookController {

    @FXML private TextField searchField;
    @FXML private ComboBox<String> genreFilterCombo;
    @FXML private ComboBox<String> statusFilterCombo;
    @FXML private FlowPane booksGalleryPane;

    @FXML private TextField titleField;
    @FXML private TextField authorField;
    @FXML private TextField genreField;
    @FXML private TextField isbnField;
    @FXML private TextField yearField;
    @FXML private TextField pagesField;
    @FXML private TextField coverImageField;
    @FXML private ComboBox<String> readingStatusCombo;
    @FXML private TextArea descriptionArea;

    private final BookService bookService = new BookService();
    private Book selectedBook;

    @FXML
    public void initialize() {
        readingStatusCombo.setItems(FXCollections.observableArrayList("Not Started", "Currently Reading", "Completed"));
        readingStatusCombo.setValue("Not Started");
        statusFilterCombo.setItems(FXCollections.observableArrayList("All Statuses", "Not Started", "Currently Reading", "Completed"));
        statusFilterCombo.setValue("All Statuses");

        refreshGenres();
        loadBooks();
    }

    @FXML
    public void handleFilter() {
        loadBooks();
    }

    @FXML
    public void handleSaveBook() {
        try {
            Book book = selectedBook != null ? selectedBook : new Book();
            book.setTitle(titleField.getText());
            book.setAuthor(authorField.getText());
            book.setGenre(genreField.getText());
            book.setIsbn(isbnField.getText());
            book.setDescription(descriptionArea.getText());
            book.setCoverImage(coverImageField.getText());
            book.setReadingStatus(readingStatusCombo.getValue());
            book.setPublicationYear(parseInt(yearField.getText(), 2024));
            book.setTotalPages(parseInt(pagesField.getText(), 300));

            if (selectedBook == null) {
                bookService.addBook(book);
                AlertUtil.showInfo("Book Added", "\"" + book.getTitle() + "\" added to the BookVerse catalogue.");
            } else {
                bookService.updateBook(book);
                AlertUtil.showInfo("Book Updated", "\"" + book.getTitle() + "\" updated.");
            }
            handleClearForm();
            refreshGenres();
            loadBooks();
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Book Validation Error", ex.getMessage());
        }
    }

    @FXML
    public void handleDeleteBook() {
        if (selectedBook == null) {
            AlertUtil.showError("No Selection", "Click a book card first to delete it.");
            return;
        }
        if (AlertUtil.confirm("Delete Book", "Delete \"" + selectedBook.getTitle() + "\" from the catalogue?")) {
            try {
                bookService.deleteBook(selectedBook.getBookId());
                handleClearForm();
                refreshGenres();
                loadBooks();
            } catch (SQLException ex) {
                AlertUtil.showError("Delete Error", ex.getMessage());
            }
        }
    }

    @FXML
    public void handleClearForm() {
        selectedBook = null;
        titleField.clear();
        authorField.clear();
        genreField.clear();
        isbnField.clear();
        yearField.clear();
        pagesField.clear();
        coverImageField.clear();
        descriptionArea.clear();
        readingStatusCombo.setValue("Not Started");
    }

    private void refreshGenres() {
        try {
            List<String> genres = bookService.getGenres();
            genreFilterCombo.getItems().setAll("All Genres");
            genreFilterCombo.getItems().addAll(genres);
            genreFilterCombo.setValue("All Genres");
        } catch (SQLException ignored) {
        }
    }

    private void loadBooks() {
        try {
            List<Book> books = bookService.searchAndFilter(
                    searchField.getText(),
                    genreFilterCombo.getValue(),
                    statusFilterCombo.getValue()
            );
            booksGalleryPane.getChildren().clear();
            if (books.isEmpty()) {
                Label empty = new Label("No books match your search or genre filter.");
                empty.getStyleClass().add("empty-state-label");
                booksGalleryPane.getChildren().add(empty);
                return;
            }
            for (Book book : books) {
                booksGalleryPane.getChildren().add(buildBookCard(book));
            }
        } catch (SQLException ex) {
            AlertUtil.showError("Catalogue Load Error", ex.getMessage());
        }
    }

    private VBox buildBookCard(Book book) {
        VBox card = new VBox(8);
        card.getStyleClass().add("book-card");
        card.setPrefWidth(220);

        Label status = new Label(book.getReadingStatus());
        status.getStyleClass().add("book-status-text");

        Label title = new Label(book.getTitle());
        title.getStyleClass().add("book-card-title");
        title.setWrapText(true);

        Label author = new Label(book.getAuthor());
        author.getStyleClass().add("item-meta");

        Label meta = new Label(book.getGenre() + "  ·  " + book.getPublicationYear());
        meta.getStyleClass().add("item-meta");

        Label isbn = new Label("ISBN " + book.getIsbn());
        isbn.getStyleClass().add("mono-meta");

        card.getChildren().addAll(status, title, author, meta, isbn);
        card.setOnMouseClicked(e -> selectBook(book));
        return card;
    }

    private void selectBook(Book book) {
        selectedBook = book;
        titleField.setText(book.getTitle());
        authorField.setText(book.getAuthor());
        genreField.setText(book.getGenre());
        isbnField.setText(book.getIsbn());
        yearField.setText(String.valueOf(book.getPublicationYear()));
        pagesField.setText(String.valueOf(book.getTotalPages()));
        coverImageField.setText(book.getCoverImage() != null ? book.getCoverImage() : "");
        readingStatusCombo.setValue(book.getReadingStatus());
        descriptionArea.setText(book.getDescription());
    }

    private int parseInt(String text, int fallback) {
        try {
            return Integer.parseInt(text.trim());
        } catch (Exception e) {
            return fallback;
        }
    }
}
