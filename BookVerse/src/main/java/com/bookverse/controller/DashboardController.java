package com.bookverse.controller;

import com.bookverse.datastructures.DiscussionLinkedList;
import com.bookverse.model.Book;
import com.bookverse.model.Discussion;
import com.bookverse.model.Meeting;
import com.bookverse.model.Member;
import com.bookverse.service.*;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SessionManager;
import javafx.fxml.FXML;
import javafx.scene.chart.BarChart;
import javafx.scene.chart.XYChart;
import javafx.scene.control.Label;
import javafx.scene.layout.VBox;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

/**
 * Controller for DashboardView.fxml rendering live MySQL KPI metrics,
 * featured book spotlight, upcoming meetings, recent discussions, and genre chart.
 */
public class DashboardController {

    @FXML private Label welcomeTitleLabel;
    @FXML private Label totalMembersLabel;
    @FXML private Label activeMembersLabel;
    @FXML private Label totalBooksLabel;
    @FXML private Label upcomingMeetingsLabel;
    @FXML private Label totalDiscussionsLabel;

    @FXML private Label featuredBookTitle;
    @FXML private Label featuredBookMeta;
    @FXML private Label featuredBookDesc;

    @FXML private VBox upcomingMeetingsBox;
    @FXML private VBox recentDiscussionsBox;
    @FXML private VBox activeMembersBox;
    @FXML private BarChart<String, Number> genreBarChart;

    private final ReportService reportService = new ReportService();
    private final BookService bookService = new BookService();
    private final MeetingService meetingService = new MeetingService();
    private final DiscussionService discussionService = new DiscussionService();

    @FXML
    public void initialize() {
        Member current = SessionManager.getCurrentMember();
        if (current != null) {
            welcomeTitleLabel.setText("Welcome back, " + current.getFullName());
        }
        loadDashboardData();
    }

    private void loadDashboardData() {
        try {
            ReportService.DashboardSummary summary = reportService.getDashboardSummary();
            totalMembersLabel.setText(String.valueOf(summary.totalMembers()));
            activeMembersLabel.setText(summary.activeMembers() + " active");
            totalBooksLabel.setText(String.valueOf(summary.totalBooks()));
            upcomingMeetingsLabel.setText(String.valueOf(summary.upcomingMeetings()));
            totalDiscussionsLabel.setText(String.valueOf(summary.totalDiscussions()));

            List<Book> books = bookService.getAllBooks();
            if (!books.isEmpty()) {
                Book featured = books.stream()
                        .filter(b -> "Currently Reading".equalsIgnoreCase(b.getReadingStatus()))
                        .findFirst()
                        .orElse(books.get(0));
                featuredBookTitle.setText(featured.getTitle());
                featuredBookMeta.setText(featured.getAuthor() + "  ·  " + featured.getGenre() + "  ·  " + featured.getPublicationYear());
                featuredBookDesc.setText(featured.getDescription());
            }

            upcomingMeetingsBox.getChildren().clear();
            meetingService.getAllMeetings().stream()
                    .filter(m -> "Upcoming".equalsIgnoreCase(m.getStatus()))
                    .limit(4)
                    .forEach(m -> upcomingMeetingsBox.getChildren().add(createMeetingRow(m)));

            recentDiscussionsBox.getChildren().clear();
            DiscussionLinkedList list = discussionService.loadDiscussionsFromDatabase();
            final int[] count = {0};
            list.forEachNode(d -> {
                if (count[0] < 4) {
                    recentDiscussionsBox.getChildren().add(createDiscussionRow(d));
                    count[0]++;
                }
            });

            activeMembersBox.getChildren().clear();
            for (String[] row : reportService.getMostActiveMembers(4)) {
                Label lbl = new Label(row[0] + "  (" + row[1] + ")  —  " + row[2] + " pts");
                lbl.getStyleClass().add("list-row-text");
                activeMembersBox.getChildren().add(lbl);
            }

            genreBarChart.getData().clear();
            XYChart.Series<String, Number> series = new XYChart.Series<>();
            series.setName("Books by Genre");
            for (Map.Entry<String, Integer> entry : reportService.getBooksByGenre().entrySet()) {
                series.getData().add(new XYChart.Data<>(entry.getKey(), entry.getValue()));
            }
            genreBarChart.getData().add(series);

        } catch (SQLException ex) {
            AlertUtil.showError("Database Error", "Failed to load dashboard metrics: " + ex.getMessage());
        }
    }

    private VBox createMeetingRow(Meeting m) {
        VBox box = new VBox(2);
        box.getStyleClass().add("compact-list-item");
        Label title = new Label(m.getMeetingTitle());
        title.getStyleClass().add("item-title");
        Label meta = new Label(m.getMeetingDate() + " at " + m.getMeetingTime() + "  ·  " + m.getLocation());
        meta.getStyleClass().add("item-meta");
        box.getChildren().addAll(title, meta);
        return box;
    }

    private VBox createDiscussionRow(Discussion d) {
        VBox box = new VBox(2);
        box.getStyleClass().add("compact-list-item");
        Label title = new Label(d.getTopic());
        title.getStyleClass().add("item-title");
        Label meta = new Label(d.getMemberName() + "  ·  " + d.getBookTitle());
        meta.getStyleClass().add("item-meta");
        box.getChildren().addAll(title, meta);
        return box;
    }
}
