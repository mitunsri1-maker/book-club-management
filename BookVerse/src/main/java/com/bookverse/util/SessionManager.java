package com.bookverse.util;

import com.bookverse.model.Member;

/**
 * Thread-safe singleton storing the currently authenticated BookVerse member session.
 */
public final class SessionManager {

    private static Member currentMember;

    private SessionManager() {
    }

    public static void login(Member member) {
        currentMember = member;
    }

    public static void logout() {
        currentMember = null;
    }

    public static Member getCurrentMember() {
        return currentMember;
    }

    public static boolean isAuthenticated() {
        return currentMember != null;
    }

    public static boolean isAdmin() {
        return currentMember != null && "ADMIN".equalsIgnoreCase(currentMember.getRole());
    }
}
