package com.bookverse.service;

import com.bookverse.dao.*;
import com.bookverse.model.Book;
import com.bookverse.model.Meeting;
import com.bookverse.model.ReadingActivity;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

/**
 * Aggregates real MySQL dashboard statistics, reading activity, and CSV report exports.
 */
public class ReportService {

    private final MemberDAO memberDAO = new MemberDAO();
    private final BookDAO bookDAO = new BookDAO();
    private final MeetingDAO meetingDAO = new MeetingDAO();
    private final DiscussionDAO discussionDAO = new DiscussionDAO();
    private final ReadingActivityDAO readingActivityDAO = new ReadingActivityDAO();

    public record DashboardSummary(
            int totalMembers,
            int activeMembers,
            int totalBooks,
            int upcomingMeetings,
            int totalDiscussions
    ) {}

    public DashboardSummary getDashboardSummary() throws SQLException {
        return new DashboardSummary(
                memberDAO.countAll(),
                memberDAO.countActive(),
                bookDAO.countAll(),
                meetingDAO.countUpcoming(),
                discussionDAO.countAll()
        );
    }

    public List<String[]> getMostActiveMembers(int limit) throws SQLException {
        return memberDAO.findMostActiveMembers(limit);
    }

    public Map<String, Integer> getBooksByGenre() throws SQLException {
        return bookDAO.countByGenre();
    }

    public List<ReadingActivity> getAllReadingActivity() throws SQLException {
        return readingActivityDAO.findAll();
    }

    public ReadingActivity logReadingActivity(ReadingActivity activity) throws SQLException {
        return readingActivityDAO.upsert(activity);
    }

    public void exportClubReportCsv(Path destination) throws SQLException, IOException {
        DashboardSummary summary = getDashboardSummary();
        List<Book> books = bookDAO.findAll();
        List<Meeting> meetings = meetingDAO.findAll();

        StringBuilder csv = new StringBuilder();
        csv.append("BookVerse Community Analytics Report\n");
        csv.append("Metric,Value\n");
        csv.append("Total Members,").append(summary.totalMembers()).append("\n");
        csv.append("Active Members,").append(summary.activeMembers()).append("\n");
        csv.append("Total Books,").append(summary.totalBooks()).append("\n");
        csv.append("Upcoming Meetings,").append(summary.upcomingMeetings()).append("\n");
        csv.append("Total Discussions,").append(summary.totalDiscussions()).append("\n\n");

        csv.append("Catalogue Books\n");
        csv.append("Book ID,Title,Author,Genre,ISBN,Year,Status\n");
        for (Book b : books) {
            csv.append(b.getBookId()).append(',')
               .append(escapeCsv(b.getTitle())).append(',')
               .append(escapeCsv(b.getAuthor())).append(',')
               .append(escapeCsv(b.getGenre())).append(',')
               .append(escapeCsv(b.getIsbn())).append(',')
               .append(b.getPublicationYear()).append(',')
               .append(escapeCsv(b.getReadingStatus())).append('\n');
        }

        csv.append("\nClub Meetings\n");
        csv.append("Meeting ID,Title,Book,Date,Location,Status,Attendees\n");
        for (Meeting m : meetings) {
            csv.append(m.getMeetingId()).append(',')
               .append(escapeCsv(m.getMeetingTitle())).append(',')
               .append(escapeCsv(m.getBookTitle())).append(',')
               .append(m.getMeetingDate()).append(',')
               .append(escapeCsv(m.getLocation())).append(',')
               .append(escapeCsv(m.getStatus())).append(',')
               .append(m.getAttendeeCount()).append('\n');
        }

        Files.writeString(destination, csv.toString(), StandardCharsets.UTF_8);
    }

    private String escapeCsv(String input) {
        if (input == null) return "\"\"";
        return "\"" + input.replace("\"", "\"\"") + "\"";
    }
}
