package com.bookverse.model;

import java.time.LocalDateTime;

/**
 * Domain model representing a book in the BookVerse reading catalogue.
 */
public class Book {
    private int bookId;
    private String title;
    private String author;
    private String genre;
    private String isbn;
    private String description;
    private int publicationYear;
    private String coverImage;
    private String readingStatus; // "Not Started", "Currently Reading", "Completed"
    private int totalPages;
    private LocalDateTime createdAt;

    public Book() {
    }

    public Book(int bookId, String title, String author, String genre, String isbn,
                String description, int publicationYear, String coverImage, String readingStatus, int totalPages) {
        this.bookId = bookId;
        this.title = title;
        this.author = author;
        this.genre = genre;
        this.isbn = isbn;
        this.description = description;
        this.publicationYear = publicationYear;
        this.coverImage = coverImage;
        this.readingStatus = readingStatus;
        this.totalPages = totalPages;
    }

    public int getBookId() { return bookId; }
    public void setBookId(int bookId) { this.bookId = bookId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getGenre() { return genre; }
    public void setGenre(String genre) { this.genre = genre; }

    public String getIsbn() { return isbn; }
    public void setIsbn(String isbn) { this.isbn = isbn; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getPublicationYear() { return publicationYear; }
    public void setPublicationYear(int publicationYear) { this.publicationYear = publicationYear; }

    public String getCoverImage() { return coverImage; }
    public void setCoverImage(String coverImage) { this.coverImage = coverImage; }

    public String getReadingStatus() { return readingStatus; }
    public void setReadingStatus(String readingStatus) { this.readingStatus = readingStatus; }

    public int getTotalPages() { return totalPages; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @Override
    public String toString() {
        return title + " — " + author;
    }
}
