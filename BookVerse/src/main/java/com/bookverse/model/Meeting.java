package com.bookverse.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Domain model representing a scheduled or completed BookVerse club meeting.
 */
public class Meeting {
    private int meetingId;
    private int bookId;
    private String bookTitle; // Joined convenience display field
    private String meetingTitle;
    private LocalDate meetingDate;
    private LocalTime meetingTime;
    private String location;
    private String description;
    private String status; // "Upcoming", "Completed", "Cancelled"
    private int attendeeCount;
    private LocalDateTime createdAt;

    public Meeting() {
    }

    public Meeting(int meetingId, int bookId, String meetingTitle, LocalDate meetingDate,
                   LocalTime meetingTime, String location, String description, String status) {
        this.meetingId = meetingId;
        this.bookId = bookId;
        this.meetingTitle = meetingTitle;
        this.meetingDate = meetingDate;
        this.meetingTime = meetingTime;
        this.location = location;
        this.description = description;
        this.status = status;
    }

    public int getMeetingId() { return meetingId; }
    public void setMeetingId(int meetingId) { this.meetingId = meetingId; }

    public int getBookId() { return bookId; }
    public void setBookId(int bookId) { this.bookId = bookId; }

    public String getBookTitle() { return bookTitle; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }

    public String getMeetingTitle() { return meetingTitle; }
    public void setMeetingTitle(String meetingTitle) { this.meetingTitle = meetingTitle; }

    public LocalDate getMeetingDate() { return meetingDate; }
    public void setMeetingDate(LocalDate meetingDate) { this.meetingDate = meetingDate; }

    public LocalTime getMeetingTime() { return meetingTime; }
    public void setMeetingTime(LocalTime meetingTime) { this.meetingTime = meetingTime; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getAttendeeCount() { return attendeeCount; }
    public void setAttendeeCount(int attendeeCount) { this.attendeeCount = attendeeCount; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    @Override
    public String toString() {
        return meetingTitle + " (" + meetingDate + ")";
    }
}
