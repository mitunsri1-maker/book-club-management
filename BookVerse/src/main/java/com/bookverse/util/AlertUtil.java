package com.bookverse.util;

import javafx.scene.control.Alert;
import javafx.scene.control.ButtonType;
import javafx.scene.control.DialogPane;

import java.net.URL;
import java.util.Optional;

/**
 * Styled JavaFX dialog helper for error, success, and confirmation prompts.
 */
public final class AlertUtil {

    private AlertUtil() {
    }

    public static void showError(String title, String message) {
        show(Alert.AlertType.ERROR, title, message);
    }

    public static void showInfo(String title, String message) {
        show(Alert.AlertType.INFORMATION, title, message);
    }

    public static boolean confirm(String title, String message) {
        Alert alert = new Alert(Alert.AlertType.CONFIRMATION);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        applyTheme(alert.getDialogPane());
        Optional<ButtonType> result = alert.showAndWait();
        return result.isPresent() && result.get() == ButtonType.OK;
    }

    private static void show(Alert.AlertType type, String title, String message) {
        Alert alert = new Alert(type);
        alert.setTitle(title);
        alert.setHeaderText(null);
        alert.setContentText(message);
        applyTheme(alert.getDialogPane());
        alert.showAndWait();
    }

    private static void applyTheme(DialogPane pane) {
        URL cssUrl = AlertUtil.class.getResource("/css/bookverse.css");
        if (cssUrl != null) {
            pane.getStylesheets().add(cssUrl.toExternalForm());
            pane.getStyleClass().add("bv-dialog");
        }
    }
}
