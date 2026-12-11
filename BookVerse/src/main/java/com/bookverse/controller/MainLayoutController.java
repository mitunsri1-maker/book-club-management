package com.bookverse.controller;

import com.bookverse.model.Member;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SceneRouter;
import com.bookverse.util.SessionManager;
import javafx.animation.FadeTransition;
import javafx.fxml.FXML;
import javafx.scene.Parent;
import javafx.scene.control.Button;
import javafx.scene.control.Label;
import javafx.scene.control.TextField;
import javafx.scene.layout.StackPane;
import javafx.util.Duration;

import java.io.IOException;
import java.util.List;

/**
 * Shell controller managing persistent left sidebar navigation,
 * top bar breadcrumb, global search routing, and active session display.
 */
public class MainLayoutController {

    @FXML private StackPane contentContainer;
    @FXML private Label breadcrumbLabel;
    @FXML private Label userNameLabel;
    @FXML private Label userRoleLabel;
    @FXML private Label avatarInitialsLabel;
    @FXML private TextField globalSearchField;

    @FXML private Button navDashboard;
    @FXML private Button navMembers;
    @FXML private Button navBooks;
    @FXML private Button navMeetings;
    @FXML private Button navDiscussions;
    @FXML private Button navReadingActivity;
    @FXML private Button navReports;
    @FXML private Button navSettings;

    private List<Button> navButtons;

    @FXML
    public void initialize() {
        navButtons = List.of(
                navDashboard, navMembers, navBooks, navMeetings,
                navDiscussions, navReadingActivity, navReports, navSettings
        );
        Member member = SessionManager.getCurrentMember();
        if (member != null) {
            userNameLabel.setText(member.getFullName());
            userRoleLabel.setText(member.getRole());
            avatarInitialsLabel.setText(member.getInitials());
        }
        showDashboard();
    }

    @FXML public void showDashboard() { navigate("Dashboard", "/fxml/DashboardView.fxml", navDashboard); }
    @FXML public void showMembers() { navigate("Members", "/fxml/MembersView.fxml", navMembers); }
    @FXML public void showBooks() { navigate("Books", "/fxml/BooksView.fxml", navBooks); }
    @FXML public void showMeetings() { navigate("Meetings", "/fxml/MeetingsView.fxml", navMeetings); }
    @FXML public void showDiscussions() { navigate("Discussions", "/fxml/DiscussionsView.fxml", navDiscussions); }
    @FXML public void showReadingActivity() { navigate("Reading Activity", "/fxml/ReadingActivityView.fxml", navReadingActivity); }
    @FXML public void showReports() { navigate("Reports", "/fxml/ReportsView.fxml", navReports); }
    @FXML public void showSettings() { navigate("Settings", "/fxml/SettingsView.fxml", navSettings); }

    @FXML
    public void handleGlobalSearch() {
        String query = globalSearchField.getText();
        if (query != null && !query.isBlank()) {
            showBooks();
        }
    }

    @FXML
    public void handleLogout() {
        if (AlertUtil.confirm("Sign Out", "Are you sure you want to log out of BookVerse?")) {
            SessionManager.logout();
            SceneRouter.showLogin();
        }
    }

    private void navigate(String title, String fxmlPath, Button activeButton) {
        try {
            Parent view = SceneRouter.loadView(fxmlPath);
            contentContainer.getChildren().setAll(view);
            FadeTransition fade = new FadeTransition(Duration.millis(180), view);
            fade.setFromValue(0.0);
            fade.setToValue(1.0);
            fade.play();

            breadcrumbLabel.setText("BookVerse  /  " + title);
            navButtons.forEach(btn -> btn.getStyleClass().remove("nav-btn-active"));
            if (!activeButton.getStyleClass().contains("nav-btn-active")) {
                activeButton.getStyleClass().add("nav-btn-active");
            }
        } catch (IOException ex) {
            AlertUtil.showError("Navigation Error", "Unable to open " + title + ": " + ex.getMessage());
        }
    }
}
