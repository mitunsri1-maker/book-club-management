package com.bookverse.controller;

import com.bookverse.model.Book;
import com.bookverse.model.Member;
import com.bookverse.model.ReadingActivity;
import com.bookverse.service.BookService;
import com.bookverse.service.ReportService;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SessionManager;
import javafx.beans.property.SimpleStringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.*;

import java.sql.SQLException;

/**
 * Controller for ReadingActivityView.fxml allowing members to log pages read,
 * track completion percentages, and view club-wide reading progress.
 */
public class ReadingActivityController {

    @FXML private TableView<ReadingActivity> activityTable;
    @FXML private TableColumn<ReadingActivity, String> colMember;
    @FXML private TableColumn<ReadingActivity, String> colBook;
    @FXML private TableColumn<ReadingActivity, String> colProgress;
    @FXML private TableColumn<ReadingActivity, String> colStatus;
    @FXML private TableColumn<ReadingActivity, String> colNotes;

    @FXML private ComboBox<Book> bookCombo;
    @FXML private TextField pagesReadField;
    @FXML private ComboBox<String> statusCombo;
    @FXML private TextArea notesArea;

    private final ReportService reportService = new ReportService();
    private final BookService bookService = new BookService();
    private final ObservableList<ReadingActivity> activityData = FXCollections.observableArrayList();

    @FXML
    public void initialize() {
        statusCombo.setItems(FXCollections.observableArrayList("Not Started", "Currently Reading", "Completed"));
        statusCombo.setValue("Currently Reading");

        colMember.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getMemberName()));
        colBook.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getBookTitle()));
        colProgress.setCellValueFactory(c -> new SimpleStringProperty(
                c.getValue().getPagesRead() + " / " + c.getValue().getTotalPages() +
                " (" + String.format("%.0f%%", c.getValue().getProgressPercent()) + ")"));
        colStatus.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getStatus()));
        colNotes.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getNotes()));

        activityTable.setItems(activityData);
        try {
            bookCombo.setItems(FXCollections.observableArrayList(bookService.getAllBooks()));
        } catch (SQLException ignored) {
        }
        loadActivity();
    }

    @FXML
    public void handleLogProgress() {
        Member current = SessionManager.getCurrentMember();
        Book book = bookCombo.getValue();
        if (current == null || book == null) {
            AlertUtil.showError("Selection Required", "Please choose a book to log progress.");
            return;
        }
        try {
            int pages = Integer.parseInt(pagesReadField.getText().trim());
            if (pages < 0 || pages > book.getTotalPages()) {
                throw new IllegalArgumentException("Pages read must be between 0 and " + book.getTotalPages() + ".");
            }
            ReadingActivity ra = new ReadingActivity();
            ra.setMemberId(current.getMemberId());
            ra.setBookId(book.getBookId());
            ra.setPagesRead(pages);
            ra.setStatus(statusCombo.getValue());
            ra.setNotes(notesArea.getText().trim());

            reportService.logReadingActivity(ra);
            AlertUtil.showInfo("Progress Saved", "Reading log updated for \"" + book.getTitle() + "\".");
            pagesReadField.clear();
            notesArea.clear();
            loadActivity();
        } catch (NumberFormatException ex) {
            AlertUtil.showError("Invalid Number", "Enter a valid numeric page count.");
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Save Error", ex.getMessage());
        }
    }

    private void loadActivity() {
        try {
            activityData.setAll(reportService.getAllReadingActivity());
        } catch (SQLException ex) {
            AlertUtil.showError("Load Error", ex.getMessage());
        }
    }
}
