package com.bookverse.service;

import com.bookverse.dao.MeetingDAO;
import com.bookverse.dao.MemberDAO;
import com.bookverse.dao.ReadingActivityDAO;
import com.bookverse.model.Member;
import com.bookverse.model.ReadingActivity;
import com.bookverse.util.PasswordUtil;
import com.bookverse.util.ValidationUtil;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;

/**
 * Business logic layer for Member CRUD, duplicate email checks, and member activity summaries.
 */
public class MemberService {

    private final MemberDAO memberDAO = new MemberDAO();
    private final ReadingActivityDAO readingActivityDAO = new ReadingActivityDAO();
    private final MeetingDAO meetingDAO = new MeetingDAO();

    public List<Member> getAllMembers() throws SQLException {
        return memberDAO.findAll();
    }

    public List<Member> searchMembers(String query) throws SQLException {
        if (ValidationUtil.isNullOrBlank(query)) {
            return memberDAO.findAll();
        }
        return memberDAO.search(query);
    }

    public Member createMember(String fullName, String email, String phone, String plainPassword,
                               String role, LocalDate membershipDate, String status, String bio) throws SQLException {
        validateMemberFields(fullName, email, phone, membershipDate, null);
        if (plainPassword == null || plainPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        Member m = new Member();
        m.setFullName(fullName.trim());
        m.setEmail(email.trim().toLowerCase());
        m.setPhone(phone == null ? "" : phone.trim());
        m.setPasswordHash(PasswordUtil.hashPassword(plainPassword));
        m.setRole(ValidationUtil.isNullOrBlank(role) ? "MEMBER" : role.toUpperCase());
        m.setMembershipDate(membershipDate);
        m.setMembershipStatus(ValidationUtil.isNullOrBlank(status) ? "Active" : status);
        m.setBio(bio == null ? "" : bio.trim());
        return memberDAO.insert(m);
    }

    public boolean updateMember(Member member) throws SQLException {
        if (member == null || member.getMemberId() <= 0) {
            throw new IllegalArgumentException("Invalid member selected for update.");
        }
        validateMemberFields(member.getFullName(), member.getEmail(), member.getPhone(),
                member.getMembershipDate(), member.getMemberId());
        return memberDAO.update(member);
    }

    public boolean deleteMember(int memberId) throws SQLException {
        return memberDAO.delete(memberId);
    }

    public List<ReadingActivity> getReadingHistory(int memberId) throws SQLException {
        return readingActivityDAO.findByMember(memberId);
    }

    public int getMeetingsAttendedCount(int memberId) throws SQLException {
        return meetingDAO.countMeetingsAttendedByMember(memberId);
    }

    private void validateMemberFields(String fullName, String email, String phone,
                                      LocalDate membershipDate, Integer excludeId) throws SQLException {
        if (ValidationUtil.isNullOrBlank(fullName)) {
            throw new IllegalArgumentException("Full name is required.");
        }
        if (!ValidationUtil.isValidEmail(email)) {
            throw new IllegalArgumentException("Invalid email address format.");
        }
        if (!ValidationUtil.isValidPhone(phone)) {
            throw new IllegalArgumentException("Invalid phone number.");
        }
        if (membershipDate == null) {
            throw new IllegalArgumentException("Membership date is required.");
        }
        if (memberDAO.emailExists(email.trim(), excludeId)) {
            throw new IllegalArgumentException("Duplicate email detected: " + email.trim());
        }
    }
}
