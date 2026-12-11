package com.bookverse.dao;

import com.bookverse.database.DBConnection;
import com.bookverse.model.Member;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Data Access Object for Member persistence and lookup via JDBC PreparedStatements.
 */
public class MemberDAO {

    public Member insert(Member member) throws SQLException {
        String sql = "INSERT INTO members (full_name, email, phone, password_hash, role, membership_date, membership_status, bio) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, member.getFullName());
            ps.setString(2, member.getEmail());
            ps.setString(3, member.getPhone());
            ps.setString(4, member.getPasswordHash());
            ps.setString(5, member.getRole());
            ps.setDate(6, Date.valueOf(member.getMembershipDate()));
            ps.setString(7, member.getMembershipStatus());
            ps.setString(8, member.getBio());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    member.setMemberId(keys.getInt(1));
                }
            }
            return member;
        }
    }

    public boolean update(Member member) throws SQLException {
        String sql = "UPDATE members SET full_name = ?, email = ?, phone = ?, role = ?, " +
                     "membership_date = ?, membership_status = ?, bio = ? WHERE member_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, member.getFullName());
            ps.setString(2, member.getEmail());
            ps.setString(3, member.getPhone());
            ps.setString(4, member.getRole());
            ps.setDate(5, Date.valueOf(member.getMembershipDate()));
            ps.setString(6, member.getMembershipStatus());
            ps.setString(7, member.getBio());
            ps.setInt(8, member.getMemberId());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean updatePassword(int memberId, String newPasswordHash) throws SQLException {
        String sql = "UPDATE members SET password_hash = ? WHERE member_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, newPasswordHash);
            ps.setInt(2, memberId);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean delete(int memberId) throws SQLException {
        String sql = "DELETE FROM members WHERE member_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, memberId);
            return ps.executeUpdate() > 0;
        }
    }

    public Optional<Member> findById(int memberId) throws SQLException {
        String sql = "SELECT * FROM members WHERE member_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, memberId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRow(rs));
                }
            }
        }
        return Optional.empty();
    }

    public Optional<Member> findByEmail(String email) throws SQLException {
        String sql = "SELECT * FROM members WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRow(rs));
                }
            }
        }
        return Optional.empty();
    }

    public boolean emailExists(String email, Integer excludeMemberId) throws SQLException {
        String sql = excludeMemberId == null
                ? "SELECT COUNT(*) FROM members WHERE LOWER(email) = LOWER(?)"
                : "SELECT COUNT(*) FROM members WHERE LOWER(email) = LOWER(?) AND member_id <> ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            if (excludeMemberId != null) {
                ps.setInt(2, excludeMemberId);
            }
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && rs.getInt(1) > 0;
            }
        }
    }

    public List<Member> findAll() throws SQLException {
        String sql = "SELECT * FROM members ORDER BY membership_date DESC, member_id DESC";
        List<Member> members = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                members.add(mapRow(rs));
            }
        }
        return members;
    }

    public List<Member> search(String query) throws SQLException {
        String sql = "SELECT * FROM members WHERE LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR phone LIKE ? ORDER BY full_name ASC";
        String like = "%" + query.trim().toLowerCase() + "%";
        List<Member> members = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, like);
            ps.setString(2, like);
            ps.setString(3, like);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    members.add(mapRow(rs));
                }
            }
        }
        return members;
    }

    public int countAll() throws SQLException {
        return countQuery("SELECT COUNT(*) FROM members");
    }

    public int countActive() throws SQLException {
        return countQuery("SELECT COUNT(*) FROM members WHERE membership_status = 'Active'");
    }

    public List<String[]> findMostActiveMembers(int limit) throws SQLException {
        String sql = "SELECT m.full_name, m.role, " +
                     "(SELECT COUNT(*) FROM discussions d WHERE d.member_id = m.member_id) + " +
                     "(SELECT COUNT(*) FROM discussion_replies r WHERE r.member_id = m.member_id) + " +
                     "(SELECT COUNT(*) FROM meeting_members mm WHERE mm.member_id = m.member_id AND mm.attended = 1) AS score " +
                     "FROM members m WHERE m.membership_status = 'Active' " +
                     "ORDER BY score DESC LIMIT ?";
        List<String[]> rows = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    rows.add(new String[]{
                            rs.getString("full_name"),
                            rs.getString("role"),
                            String.valueOf(rs.getInt("score"))
                    });
                }
            }
        }
        return rows;
    }

    private int countQuery(String sql) throws SQLException {
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private Member mapRow(ResultSet rs) throws SQLException {
        Member m = new Member();
        m.setMemberId(rs.getInt("member_id"));
        m.setFullName(rs.getString("full_name"));
        m.setEmail(rs.getString("email"));
        m.setPhone(rs.getString("phone"));
        m.setPasswordHash(rs.getString("password_hash"));
        m.setRole(rs.getString("role"));
        Date date = rs.getDate("membership_date");
        if (date != null) {
            m.setMembershipDate(date.toLocalDate());
        }
        m.setMembershipStatus(rs.getString("membership_status"));
        m.setBio(rs.getString("bio"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) {
            m.setCreatedAt(ts.toLocalDateTime());
        }
        return m;
    }
}
