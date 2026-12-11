package com.bookverse.controller;

import com.bookverse.database.DBConnection;
import com.bookverse.model.Member;
import com.bookverse.service.AuthService;
import com.bookverse.service.MemberService;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SessionManager;
import javafx.fxml.FXML;
import javafx.scene.control.Label;
import javafx.scene.control.PasswordField;
import javafx.scene.control.TextArea;
import javafx.scene.control.TextField;

import java.sql.SQLException;

/**
 * Controller for SettingsView.fxml handling profile updates, password changes,
 * and MySQL connectivity verification.
 */
public class SettingsController {

    @FXML private TextField fullNameField;
    @FXML private TextField phoneField;
    @FXML private TextArea bioArea;
    @FXML private PasswordField currentPasswordField;
    @FXML private PasswordField newPasswordField;
    @FXML private Label dbStatusLabel;

    private final MemberService memberService = new MemberService();
    private final AuthService authService = new AuthService();

    @FXML
    public void initialize() {
        Member m = SessionManager.getCurrentMember();
        if (m != null) {
            fullNameField.setText(m.getFullName());
            phoneField.setText(m.getPhone());
            bioArea.setText(m.getBio());
        }
        handleTestConnection();
    }

    @FXML
    public void handleSaveProfile() {
        Member m = SessionManager.getCurrentMember();
        if (m == null) return;
        try {
            m.setFullName(fullNameField.getText().trim());
            m.setPhone(phoneField.getText().trim());
            m.setBio(bioArea.getText().trim());
            memberService.updateMember(m);
            AlertUtil.showInfo("Profile Saved", "Your BookVerse profile has been updated.");
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Update Error", ex.getMessage());
        }
    }

    @FXML
    public void handleChangePassword() {
        Member m = SessionManager.getCurrentMember();
        if (m == null) return;
        try {
            authService.changePassword(m.getMemberId(), currentPasswordField.getText(), newPasswordField.getText());
            currentPasswordField.clear();
            newPasswordField.clear();
            AlertUtil.showInfo("Password Updated", "Your password has been securely re-hashed and saved.");
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Password Error", ex.getMessage());
        }
    }

    @FXML
    public void handleTestConnection() {
        boolean ok = DBConnection.testConnection();
        dbStatusLabel.setText(ok
                ? "MySQL Connection: Connected to bookverse_db"
                : "MySQL Connection: Unable to reach database (verify BOOKVERSE_DB_URL / credentials)");
    }
}
