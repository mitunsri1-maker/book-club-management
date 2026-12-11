package com.bookverse.util;

import javafx.fxml.FXMLLoader;
import javafx.scene.Parent;
import javafx.scene.Scene;
import javafx.stage.Stage;

import java.io.IOException;
import java.net.URL;
import java.util.Objects;

/**
 * Manages top-level scene transitions (Login <-> Main Application Shell)
 * while preserving the dark editorial CSS theme.
 */
public final class SceneRouter {

    private static Stage primaryStage;
    private static final String CSS_PATH = "/css/bookverse.css";

    private SceneRouter() {
    }

    public static void init(Stage stage) {
        primaryStage = stage;
    }

    public static void showLogin() {
        loadScene("/fxml/LoginView.fxml");
    }

    public static void showMainLayout() {
        loadScene("/fxml/MainLayout.fxml");
    }

    public static Parent loadView(String fxmlPath) throws IOException {
        URL resource = Objects.requireNonNull(
                SceneRouter.class.getResource(fxmlPath),
                "FXML resource not found: " + fxmlPath
        );
        return FXMLLoader.load(resource);
    }

    private static void loadScene(String fxmlPath) {
        try {
            Parent root = loadView(fxmlPath);
            Scene scene = new Scene(root);
            URL cssUrl = SceneRouter.class.getResource(CSS_PATH);
            if (cssUrl != null) {
                scene.getStylesheets().add(cssUrl.toExternalForm());
            }
            primaryStage.setScene(scene);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to load scene: " + fxmlPath, ex);
        }
    }
}
