package com.bookverse.controller;

import com.bookverse.service.AuthService;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SceneRouter;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.scene.layout.VBox;

import java.sql.SQLException;

/**
 * Controller for LoginView.fxml supporting Member/Admin sign-in,
 * new member registration, and password visibility toggle.
 */
public class LoginController {

    @FXML private TextField emailField;
    @FXML private PasswordField passwordField;
    @FXML private TextField visiblePasswordField;
    @FXML private Button togglePasswordBtn;
    @FXML private Label errorLabel;

    @FXML private VBox loginFormBox;
    @FXML private VBox registerFormBox;

    @FXML private TextField regNameField;
    @FXML private TextField regEmailField;
    @FXML private TextField regPhoneField;
    @FXML private PasswordField regPasswordField;

    private final AuthService authService = new AuthService();
    private boolean passwordVisible = false;

    @FXML
    public void initialize() {
        visiblePasswordField.managedProperty().bind(visiblePasswordField.visibleProperty());
        passwordField.managedProperty().bind(passwordField.visibleProperty());
        visiblePasswordField.textProperty().bindBidirectional(passwordField.textProperty());
        visiblePasswordField.setVisible(false);
        passwordField.setVisible(true);

        if (registerFormBox != null) {
            registerFormBox.managedProperty().bind(registerFormBox.visibleProperty());
            loginFormBox.managedProperty().bind(loginFormBox.visibleProperty());
            registerFormBox.setVisible(false);
        }
        clearError();
    }

    @FXML
    public void handleTogglePassword() {
        passwordVisible = !passwordVisible;
        visiblePasswordField.setVisible(passwordVisible);
        passwordField.setVisible(!passwordVisible);
        togglePasswordBtn.setText(passwordVisible ? "Hide" : "Show");
    }

    @FXML
    public void handleLogin() {
        clearError();
        try {
            authService.login(emailField.getText(), passwordField.getText());
            SceneRouter.showMainLayout();
        } catch (IllegalArgumentException | IllegalStateException ex) {
            showError(ex.getMessage());
        } catch (SQLException ex) {
            showError("Database connection error: " + ex.getMessage());
        }
    }

    @FXML
    public void handleRegister() {
        clearError();
        try {
            authService.register(
                    regNameField.getText(),
                    regEmailField.getText(),
                    regPhoneField.getText(),
                    regPasswordField.getText()
            );
            AlertUtil.showInfo("Welcome to BookVerse", "Your membership account is active.");
            SceneRouter.showMainLayout();
        } catch (IllegalArgumentException ex) {
            showError(ex.getMessage());
        } catch (SQLException ex) {
            showError("Could not complete registration: " + ex.getMessage());
        }
    }

    @FXML
    public void switchToRegister() {
        clearError();
        loginFormBox.setVisible(false);
        registerFormBox.setVisible(true);
    }

    @FXML
    public void switchToLogin() {
        clearError();
        registerFormBox.setVisible(false);
        loginFormBox.setVisible(true);
    }

    private void showError(String message) {
        errorLabel.setText(message);
        errorLabel.setVisible(true);
    }

    private void clearError() {
        errorLabel.setText("");
        errorLabel.setVisible(false);
    }
}
