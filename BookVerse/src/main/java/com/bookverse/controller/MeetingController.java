package com.bookverse.controller;

import com.bookverse.model.Book;
import com.bookverse.model.Meeting;
import com.bookverse.model.Member;
import com.bookverse.service.BookService;
import com.bookverse.service.MeetingService;
import com.bookverse.service.MemberService;
import com.bookverse.util.AlertUtil;
import javafx.beans.property.SimpleStringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.*;

import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;

/**
 * Controller for MeetingsView.fxml managing meeting scheduling, cancellation,
 * member RSVP registration, and attendance tracking.
 */
public class MeetingController {

    @FXML private TableView<Meeting> meetingTable;
    @FXML private TableColumn<Meeting, String> colTitle;
    @FXML private TableColumn<Meeting, String> colBook;
    @FXML private TableColumn<Meeting, String> colDate;
    @FXML private TableColumn<Meeting, String> colLocation;
    @FXML private TableColumn<Meeting, String> colStatus;
    @FXML private TableColumn<Meeting, String> colAttendees;

    @FXML private ComboBox<Book> bookCombo;
    @FXML private TextField meetingTitleField;
    @FXML private DatePicker meetingDatePicker;
    @FXML private TextField meetingTimeField;
    @FXML private TextField locationField;
    @FXML private ComboBox<String> statusCombo;
    @FXML private TextArea descriptionArea;

    @FXML private ComboBox<Member> registerMemberCombo;
    @FXML private ListView<String> attendeesListView;

    private final MeetingService meetingService = new MeetingService();
    private final BookService bookService = new BookService();
    private final MemberService memberService = new MemberService();
    private final ObservableList<Meeting> meetingsData = FXCollections.observableArrayList();
    private Meeting selectedMeeting;

    @FXML
    public void initialize() {
        statusCombo.setItems(FXCollections.observableArrayList("Upcoming", "Completed", "Cancelled"));
        statusCombo.setValue("Upcoming");
        meetingDatePicker.setValue(LocalDate.now().plusDays(7));
        meetingTimeField.setText("18:30");

        colTitle.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getMeetingTitle()));
        colBook.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getBookTitle()));
        colDate.setCellValueFactory(c -> new SimpleStringProperty(
                c.getValue().getMeetingDate() + " " + c.getValue().getMeetingTime()));
        colLocation.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getLocation()));
        colStatus.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getStatus()));
        colAttendees.setCellValueFactory(c -> new SimpleStringProperty(String.valueOf(c.getValue().getAttendeeCount())));

        meetingTable.setItems(meetingsData);
        meetingTable.getSelectionModel().selectedItemProperty().addListener((obs, oldVal, newVal) -> selectMeeting(newVal));

        loadReferenceData();
        loadMeetings();
    }

    @FXML
    public void handleSaveMeeting() {
        try {
            Book selectedBook = bookCombo.getValue();
            if (selectedBook == null) {
                throw new IllegalArgumentException("Please select a book for this meeting.");
            }
            LocalTime parsedTime;
            try {
                parsedTime = LocalTime.parse(meetingTimeField.getText().trim());
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("Time must be formatted as HH:mm (e.g., 18:30).");
            }

            Meeting m = selectedMeeting != null ? selectedMeeting : new Meeting();
            m.setBookId(selectedBook.getBookId());
            m.setMeetingTitle(meetingTitleField.getText());
            m.setMeetingDate(meetingDatePicker.getValue());
            m.setMeetingTime(parsedTime);
            m.setLocation(locationField.getText());
            m.setStatus(statusCombo.getValue());
            m.setDescription(descriptionArea.getText());

            if (selectedMeeting == null) {
                meetingService.scheduleMeeting(m);
                AlertUtil.showInfo("Meeting Scheduled", "Book club meeting created.");
            } else {
                meetingService.updateMeeting(m);
                AlertUtil.showInfo("Meeting Updated", "Meeting details saved.");
            }
            handleClearForm();
            loadMeetings();
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Meeting Error", ex.getMessage());
        }
    }

    @FXML
    public void handleCancelMeeting() {
        if (selectedMeeting == null) {
            AlertUtil.showError("No Selection", "Select a meeting to cancel.");
            return;
        }
        try {
            meetingService.cancelMeeting(selectedMeeting);
            loadMeetings();
        } catch (SQLException ex) {
            AlertUtil.showError("Cancel Error", ex.getMessage());
        }
    }

    @FXML
    public void handleDeleteMeeting() {
        if (selectedMeeting == null) {
            AlertUtil.showError("No Selection", "Select a meeting to delete.");
            return;
        }
        if (AlertUtil.confirm("Delete Meeting", "Delete \"" + selectedMeeting.getMeetingTitle() + "\"?")) {
            try {
                meetingService.deleteMeeting(selectedMeeting.getMeetingId());
                handleClearForm();
                loadMeetings();
            } catch (SQLException ex) {
                AlertUtil.showError("Delete Error", ex.getMessage());
            }
        }
    }

    @FXML
    public void handleRegisterMember() {
        if (selectedMeeting == null || registerMemberCombo.getValue() == null) {
            AlertUtil.showError("Selection Required", "Select both a meeting and a member.");
            return;
        }
        try {
            meetingService.registerMember(selectedMeeting.getMeetingId(), registerMemberCombo.getValue().getMemberId());
            refreshAttendees(selectedMeeting.getMeetingId());
            loadMeetings();
        } catch (SQLException ex) {
            AlertUtil.showError("Registration Error", ex.getMessage());
        }
    }

    @FXML
    public void handleMarkAttended() {
        if (selectedMeeting == null || attendeesListView.getSelectionModel().getSelectedItem() == null) {
            AlertUtil.showError("Selection Required", "Select an attendee row in the roster.");
            return;
        }
        String row = attendeesListView.getSelectionModel().getSelectedItem();
        int memberId = Integer.parseInt(row.split(" ")[0].replace("#", ""));
        try {
            meetingService.markAttendance(selectedMeeting.getMeetingId(), memberId, true);
            refreshAttendees(selectedMeeting.getMeetingId());
        } catch (SQLException ex) {
            AlertUtil.showError("Attendance Error", ex.getMessage());
        }
    }

    @FXML
    public void handleClearForm() {
        selectedMeeting = null;
        meetingTitleField.clear();
        locationField.clear();
        descriptionArea.clear();
        meetingDatePicker.setValue(LocalDate.now().plusDays(7));
        meetingTimeField.setText("18:30");
        statusCombo.setValue("Upcoming");
        attendeesListView.getItems().clear();
    }

    private void loadReferenceData() {
        try {
            bookCombo.setItems(FXCollections.observableArrayList(bookService.getAllBooks()));
            registerMemberCombo.setItems(FXCollections.observableArrayList(memberService.getAllMembers()));
        } catch (SQLException ignored) {
        }
    }

    private void loadMeetings() {
        try {
            meetingsData.setAll(meetingService.getAllMeetings());
        } catch (SQLException ex) {
            AlertUtil.showError("Load Error", ex.getMessage());
        }
    }

    private void selectMeeting(Meeting m) {
        selectedMeeting = m;
        if (m == null) return;
        meetingTitleField.setText(m.getMeetingTitle());
        meetingDatePicker.setValue(m.getMeetingDate());
        meetingTimeField.setText(m.getMeetingTime().toString());
        locationField.setText(m.getLocation());
        statusCombo.setValue(m.getStatus());
        descriptionArea.setText(m.getDescription());
        bookCombo.getItems().stream()
                .filter(b -> b.getBookId() == m.getBookId())
                .findFirst()
                .ifPresent(bookCombo::setValue);
        refreshAttendees(m.getMeetingId());
    }

    private void refreshAttendees(int meetingId) {
        try {
            attendeesListView.getItems().clear();
            for (String[] row : meetingService.getAttendees(meetingId)) {
                attendeesListView.getItems().add("#" + row[0] + " " + row[1] + " (" + row[3] + ")");
            }
        } catch (SQLException ignored) {
        }
    }
}
