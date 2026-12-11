package com.bookverse.model;

import java.time.LocalDateTime;

/**
 * Domain model tracking a member's reading progress and reflections on a specific book.
 */
public class ReadingActivity {
    private int activityId;
    private int memberId;
    private String memberName;
    private int bookId;
    private String bookTitle;
    private String bookAuthor;
    private int pagesRead;
    private int totalPages;
    private String status; // "Not Started", "Currently Reading", "Completed"
    private String notes;
    private LocalDateTime updatedAt;

    public ReadingActivity() {
    }

    public int getActivityId() { return activityId; }
    public void setActivityId(int activityId) { this.activityId = activityId; }

    public int getMemberId() { return memberId; }
    public void setMemberId(int memberId) { this.memberId = memberId; }

    public String getMemberName() { return memberName; }
    public void setMemberName(String memberName) { this.memberName = memberName; }

    public int getBookId() { return bookId; }
    public void setBookId(int bookId) { this.bookId = bookId; }

    public String getBookTitle() { return bookTitle; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }

    public String getBookAuthor() { return bookAuthor; }
    public void setBookAuthor(String bookAuthor) { this.bookAuthor = bookAuthor; }

    public int getPagesRead() { return pagesRead; }
    public void setPagesRead(int pagesRead) { this.pagesRead = pagesRead; }

    public int getTotalPages() { return totalPages; }
    public void setTotalPages(int totalPages) { this.totalPages = totalPages; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public double getProgressPercent() {
        if (totalPages <= 0) return 0.0;
        return Math.min(100.0, (pagesRead * 100.0) / totalPages);
    }
}
