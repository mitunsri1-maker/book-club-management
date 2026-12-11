package com.bookverse.controller;

import com.bookverse.model.Member;
import com.bookverse.model.ReadingActivity;
import com.bookverse.service.MemberService;
import com.bookverse.util.AlertUtil;
import javafx.beans.property.SimpleStringProperty;
import javafx.collections.FXCollections;
import javafx.collections.ObservableList;
import javafx.fxml.FXML;
import javafx.scene.control.*;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

/**
 * Controller for MembersView.fxml providing full CRUD, search,
 * duplicate email prevention, and member activity inspection.
 */
public class MemberController {

    @FXML private TextField searchField;
    @FXML private TableView<Member> memberTable;
    @FXML private TableColumn<Member, String> colId;
    @FXML private TableColumn<Member, String> colName;
    @FXML private TableColumn<Member, String> colEmail;
    @FXML private TableColumn<Member, String> colRole;
    @FXML private TableColumn<Member, String> colStatus;
    @FXML private TableColumn<Member, String> colJoined;

    @FXML private TextField nameField;
    @FXML private TextField emailField;
    @FXML private TextField phoneField;
    @FXML private PasswordField passwordField;
    @FXML private ComboBox<String> roleCombo;
    @FXML private ComboBox<String> statusCombo;
    @FXML private DatePicker joinDatePicker;
    @FXML private TextArea bioArea;
    @FXML private Label detailStatsLabel;

    private final MemberService memberService = new MemberService();
    private final ObservableList<Member> membersData = FXCollections.observableArrayList();
    private Member selectedMember;

    @FXML
    public void initialize() {
        roleCombo.setItems(FXCollections.observableArrayList("MEMBER", "ADMIN"));
        roleCombo.setValue("MEMBER");
        statusCombo.setItems(FXCollections.observableArrayList("Active", "Inactive", "Suspended"));
        statusCombo.setValue("Active");
        joinDatePicker.setValue(LocalDate.now());

        colId.setCellValueFactory(c -> new SimpleStringProperty("#" + c.getValue().getMemberId()));
        colName.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getFullName()));
        colEmail.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getEmail()));
        colRole.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getRole()));
        colStatus.setCellValueFactory(c -> new SimpleStringProperty(c.getValue().getMembershipStatus()));
        colJoined.setCellValueFactory(c -> new SimpleStringProperty(
                c.getValue().getMembershipDate() != null ? c.getValue().getMembershipDate().toString() : ""));

        memberTable.setItems(membersData);
        memberTable.getSelectionModel().selectedItemProperty().addListener((obs, oldVal, newVal) -> populateForm(newVal));

        loadMembers();
    }

    @FXML
    public void handleSearch() {
        try {
            membersData.setAll(memberService.searchMembers(searchField.getText()));
        } catch (SQLException ex) {
            AlertUtil.showError("Search Error", ex.getMessage());
        }
    }

    @FXML
    public void handleAddMember() {
        try {
            memberService.createMember(
                    nameField.getText(),
                    emailField.getText(),
                    phoneField.getText(),
                    passwordField.getText(),
                    roleCombo.getValue(),
                    joinDatePicker.getValue(),
                    statusCombo.getValue(),
                    bioArea.getText()
            );
            AlertUtil.showInfo("Member Added", "New club member registered successfully.");
            handleClearForm();
            loadMembers();
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Validation / Database Error", ex.getMessage());
        }
    }

    @FXML
    public void handleUpdateMember() {
        if (selectedMember == null) {
            AlertUtil.showError("No Selection", "Select a member row before updating.");
            return;
        }
        try {
            selectedMember.setFullName(nameField.getText().trim());
            selectedMember.setEmail(emailField.getText().trim());
            selectedMember.setPhone(phoneField.getText().trim());
            selectedMember.setRole(roleCombo.getValue());
            selectedMember.setMembershipStatus(statusCombo.getValue());
            selectedMember.setMembershipDate(joinDatePicker.getValue());
            selectedMember.setBio(bioArea.getText().trim());

            memberService.updateMember(selectedMember);
            AlertUtil.showInfo("Member Updated", "Member record saved.");
            loadMembers();
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Update Error", ex.getMessage());
        }
    }

    @FXML
    public void handleDeleteMember() {
        if (selectedMember == null) {
            AlertUtil.showError("No Selection", "Select a member to remove.");
            return;
        }
        if (AlertUtil.confirm("Delete Member", "Remove " + selectedMember.getFullName() + " from BookVerse?")) {
            try {
                memberService.deleteMember(selectedMember.getMemberId());
                handleClearForm();
                loadMembers();
            } catch (SQLException ex) {
                AlertUtil.showError("Delete Error", ex.getMessage());
            }
        }
    }

    @FXML
    public void handleClearForm() {
        selectedMember = null;
        nameField.clear();
        emailField.clear();
        phoneField.clear();
        passwordField.clear();
        bioArea.clear();
        roleCombo.setValue("MEMBER");
        statusCombo.setValue("Active");
        joinDatePicker.setValue(LocalDate.now());
        detailStatsLabel.setText("Select a member to inspect meetings attended & reading history.");
        memberTable.getSelectionModel().clearSelection();
    }

    private void loadMembers() {
        try {
            membersData.setAll(memberService.getAllMembers());
        } catch (SQLException ex) {
            AlertUtil.showError("Load Error", ex.getMessage());
        }
    }

    private void populateForm(Member member) {
        selectedMember = member;
        if (member == null) return;
        nameField.setText(member.getFullName());
        emailField.setText(member.getEmail());
        phoneField.setText(member.getPhone());
        roleCombo.setValue(member.getRole());
        statusCombo.setValue(member.getMembershipStatus());
        joinDatePicker.setValue(member.getMembershipDate());
        bioArea.setText(member.getBio());
        passwordField.clear();

        try {
            int attended = memberService.getMeetingsAttendedCount(member.getMemberId());
            List<ReadingActivity> history = memberService.getReadingHistory(member.getMemberId());
            detailStatsLabel.setText("Meetings attended: " + attended + "  ·  Books tracked: " + history.size());
        } catch (SQLException ex) {
            detailStatsLabel.setText("Unable to load member statistics.");
        }
    }
}
