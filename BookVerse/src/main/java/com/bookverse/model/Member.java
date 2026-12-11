package com.bookverse.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Domain model representing a BookVerse community member or administrator.
 */
public class Member {
    private int memberId;
    private String fullName;
    private String email;
    private String phone;
    private String passwordHash;
    private String role; // "ADMIN" or "MEMBER"
    private LocalDate membershipDate;
    private String membershipStatus; // "Active", "Inactive", "Suspended"
    private String bio;
    private LocalDateTime createdAt;

    public Member() {
    }

    public Member(int memberId, String fullName, String email, String phone, String passwordHash,
                  String role, LocalDate membershipDate, String membershipStatus, String bio) {
        this.memberId = memberId;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.passwordHash = passwordHash;
        this.role = role;
        this.membershipDate = membershipDate;
        this.membershipStatus = membershipStatus;
        this.bio = bio;
    }

    public int getMemberId() { return memberId; }
    public void setMemberId(int memberId) { this.memberId = memberId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public LocalDate getMembershipDate() { return membershipDate; }
    public void setMembershipDate(LocalDate membershipDate) { this.membershipDate = membershipDate; }

    public String getMembershipStatus() { return membershipStatus; }
    public void setMembershipStatus(String membershipStatus) { this.membershipStatus = membershipStatus; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getInitials() {
        if (fullName == null || fullName.isBlank()) return "BV";
        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase();
        return ("" + parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }

    @Override
    public String toString() {
        return fullName + " (" + email + ")";
    }
}
