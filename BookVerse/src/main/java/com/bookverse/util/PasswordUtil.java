package com.bookverse.util;

import org.mindrot.jbcrypt.BCrypt;

/**
 * Cryptographic password utility backed by BCrypt with cost factor 12.
 * Ensures plaintext passwords are never stored in MySQL.
 */
public final class PasswordUtil {

    private static final int WORKLOAD = 12;

    private PasswordUtil() {
    }

    public static String hashPassword(String plainPassword) {
        if (plainPassword == null || plainPassword.isBlank()) {
            throw new IllegalArgumentException("Password cannot be empty.");
        }
        return BCrypt.hashpw(plainPassword, BCrypt.gensalt(WORKLOAD));
    }

    public static boolean verifyPassword(String plainPassword, String hashedPassword) {
        if (plainPassword == null || hashedPassword == null) {
            return false;
        }
        String normalized = hashedPassword;
        if (normalized.startsWith("$2b$") || normalized.startsWith("$2y$")) {
            normalized = "$2a$" + normalized.substring(4);
        }
        if (!normalized.startsWith("$2a$")) {
            return false;
        }
        try {
            return BCrypt.checkpw(plainPassword, normalized);
        } catch (IllegalArgumentException ex) {
            return false;
        }
    }
}
