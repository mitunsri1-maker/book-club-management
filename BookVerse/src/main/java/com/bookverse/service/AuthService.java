package com.bookverse.service;

import com.bookverse.dao.MemberDAO;
import com.bookverse.model.Member;
import com.bookverse.util.PasswordUtil;
import com.bookverse.util.SessionManager;
import com.bookverse.util.ValidationUtil;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.Optional;

/**
 * Handles member authentication, registration, and secure BCrypt password updates.
 */
public class AuthService {

    private final MemberDAO memberDAO = new MemberDAO();

    public Member login(String email, String plainPassword) throws SQLException {
        if (!ValidationUtil.isValidEmail(email)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (ValidationUtil.isNullOrBlank(plainPassword)) {
            throw new IllegalArgumentException("Password is required.");
        }

        Optional<Member> found = memberDAO.findByEmail(email.trim());
        if (found.isEmpty()) {
            throw new IllegalArgumentException("No BookVerse account found with that email.");
        }

        Member member = found.get();
        if (!"Active".equalsIgnoreCase(member.getMembershipStatus())) {
            throw new IllegalStateException("This membership is currently " + member.getMembershipStatus() + ".");
        }
        if (!PasswordUtil.verifyPassword(plainPassword, member.getPasswordHash())) {
            throw new IllegalArgumentException("Incorrect password. Please try again.");
        }

        SessionManager.login(member);
        return member;
    }

    public Member register(String fullName, String email, String phone, String plainPassword) throws SQLException {
        if (ValidationUtil.isNullOrBlank(fullName)) {
            throw new IllegalArgumentException("Full name is required.");
        }
        if (!ValidationUtil.isValidEmail(email)) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (!ValidationUtil.isValidPhone(phone)) {
            throw new IllegalArgumentException("Phone number format is invalid.");
        }
        if (plainPassword == null || plainPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        if (memberDAO.emailExists(email.trim(), null)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        Member newMember = new Member();
        newMember.setFullName(fullName.trim());
        newMember.setEmail(email.trim().toLowerCase());
        newMember.setPhone(phone == null ? "" : phone.trim());
        newMember.setPasswordHash(PasswordUtil.hashPassword(plainPassword));
        newMember.setRole("MEMBER");
        newMember.setMembershipDate(LocalDate.now());
        newMember.setMembershipStatus("Active");
        newMember.setBio("Joined the BookVerse reading salon.");

        Member saved = memberDAO.insert(newMember);
        SessionManager.login(saved);
        return saved;
    }

    public void changePassword(int memberId, String currentPassword, String newPassword) throws SQLException {
        if (newPassword == null || newPassword.length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters.");
        }
        Member member = memberDAO.findById(memberId)
                .orElseThrow(() -> new IllegalStateException("Member record not found."));
        if (!PasswordUtil.verifyPassword(currentPassword, member.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }
        memberDAO.updatePassword(memberId, PasswordUtil.hashPassword(newPassword));
    }
}
