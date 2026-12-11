package com.bookverse.util;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.regex.Pattern;

/**
 * Input validation rules enforced across Service and Controller layers.
 */
public final class ValidationUtil {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^[+()0-9\\s-]{7,20}$");
    private static final Pattern ISBN_PATTERN =
            Pattern.compile("^(?:97[89][-\\s]?)?[0-9]{1,5}[-\\s]?[0-9]+[-\\s]?[0-9]+[-\\s]?[0-9Xx]$");

    private ValidationUtil() {
    }

    public static boolean isNullOrBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    public static boolean isValidEmail(String email) {
        return !isNullOrBlank(email) && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    public static boolean isValidPhone(String phone) {
        return isNullOrBlank(phone) || PHONE_PATTERN.matcher(phone.trim()).matches();
    }

    public static boolean isValidIsbn(String isbn) {
        return !isNullOrBlank(isbn) && ISBN_PATTERN.matcher(isbn.trim()).matches();
    }

    public static boolean isValidDate(String dateText) {
        if (isNullOrBlank(dateText)) {
            return false;
        }
        try {
            LocalDate.parse(dateText.trim());
            return true;
        } catch (DateTimeParseException e) {
            return false;
        }
    }
}
