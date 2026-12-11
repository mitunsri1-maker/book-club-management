package com.bookverse;

import com.bookverse.database.DBConnection;
import com.bookverse.util.SceneRouter;
import javafx.application.Application;
import javafx.stage.Stage;

/**
 * Entry point for the BookVerse JavaFX Desktop Application.
 * Initializes the database connection configuration and launches the Login screen.
 */
public class Main extends Application {

    @Override
    public void start(Stage primaryStage) {
        SceneRouter.init(primaryStage);
        primaryStage.setTitle("BookVerse — Discover Books. Share Ideas. Build Communities.");
        primaryStage.setMinWidth(1180);
        primaryStage.setMinHeight(760);
        primaryStage.setWidth(1380);
        primaryStage.setHeight(860);

        SceneRouter.showLogin();
        primaryStage.show();
    }

    @Override
    public void stop() {
        DBConnection.closePool();
    }

    public static void main(String[] args) {
        launch(args);
    }
}
