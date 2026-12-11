package com.bookverse.database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Centralized JDBC Database Connection Manager for MySQL 8+.
 * Reads configuration from environment variables or system properties,
 * falling back to standard local development defaults.
 */
public final class DBConnection {

    private static final String DEFAULT_URL =
            "jdbc:mysql://localhost:3306/bookverse_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String DEFAULT_USER = "root";
    private static final String DEFAULT_PASSWORD = "password";

    private DBConnection() {
    }

    public static Connection getConnection() throws SQLException {
        String url = resolveConfig("BOOKVERSE_DB_URL", "bookverse.db.url", DEFAULT_URL);
        String user = resolveConfig("BOOKVERSE_DB_USER", "bookverse.db.user", DEFAULT_USER);
        String password = resolveConfig("BOOKVERSE_DB_PASSWORD", "bookverse.db.password", DEFAULT_PASSWORD);

        Properties props = new Properties();
        props.setProperty("user", user);
        props.setProperty("password", password);
        props.setProperty("useUnicode", "true");
        props.setProperty("characterEncoding", "UTF-8");

        return DriverManager.getConnection(url, props);
    }

    public static boolean testConnection() {
        try (Connection conn = getConnection()) {
            return conn != null && !conn.isClosed() && conn.isValid(3);
        } catch (SQLException e) {
            return false;
        }
    }

    public static void closePool() {
        // Direct DriverManager connections are closed per-operation via try-with-resources.
    }

    private static String resolveConfig(String envKey, String propKey, String fallback) {
        String envVal = System.getenv(envKey);
        if (envVal != null && !envVal.isBlank()) {
            return envVal.trim();
        }
        String propVal = System.getProperty(propKey);
        if (propVal != null && !propVal.isBlank()) {
            return propVal.trim();
        }
        return fallback;
    }
}
