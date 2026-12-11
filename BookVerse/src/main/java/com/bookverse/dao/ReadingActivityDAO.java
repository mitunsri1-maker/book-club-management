package com.bookverse.dao;

import com.bookverse.database.DBConnection;
import com.bookverse.model.ReadingActivity;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Data Access Object for member reading activity logs and progress updates.
 */
public class ReadingActivityDAO {

    public ReadingActivity upsert(ReadingActivity activity) throws SQLException {
        String sql = "INSERT INTO reading_activity (member_id, book_id, pages_read, status, notes) " +
                     "VALUES (?, ?, ?, ?, ?) " +
                     "ON DUPLICATE KEY UPDATE pages_read = VALUES(pages_read), status = VALUES(status), " +
                     "notes = VALUES(notes), updated_at = CURRENT_TIMESTAMP";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, activity.getMemberId());
            ps.setInt(2, activity.getBookId());
            ps.setInt(3, activity.getPagesRead());
            ps.setString(4, activity.getStatus());
            ps.setString(5, activity.getNotes());
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    activity.setActivityId(keys.getInt(1));
                }
            }
            return activity;
        }
    }

    public List<ReadingActivity> findAll() throws SQLException {
        String sql = "SELECT ra.*, m.full_name AS member_name, b.title AS book_title, b.author AS book_author, b.total_pages " +
                     "FROM reading_activity ra " +
                     "JOIN members m ON ra.member_id = m.member_id " +
                     "JOIN books b ON ra.book_id = b.book_id " +
                     "ORDER BY ra.updated_at DESC";
        List<ReadingActivity> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    public List<ReadingActivity> findByMember(int memberId) throws SQLException {
        String sql = "SELECT ra.*, m.full_name AS member_name, b.title AS book_title, b.author AS book_author, b.total_pages " +
                     "FROM reading_activity ra " +
                     "JOIN members m ON ra.member_id = m.member_id " +
                     "JOIN books b ON ra.book_id = b.book_id " +
                     "WHERE ra.member_id = ? ORDER BY ra.updated_at DESC";
        List<ReadingActivity> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, memberId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    private ReadingActivity mapRow(ResultSet rs) throws SQLException {
        ReadingActivity ra = new ReadingActivity();
        ra.setActivityId(rs.getInt("activity_id"));
        ra.setMemberId(rs.getInt("member_id"));
        ra.setMemberName(rs.getString("member_name"));
        ra.setBookId(rs.getInt("book_id"));
        ra.setBookTitle(rs.getString("book_title"));
        ra.setBookAuthor(rs.getString("book_author"));
        ra.setPagesRead(rs.getInt("pages_read"));
        ra.setTotalPages(rs.getInt("total_pages"));
        ra.setStatus(rs.getString("status"));
        ra.setNotes(rs.getString("notes"));
        Timestamp ts = rs.getTimestamp("updated_at");
        if (ts != null) ra.setUpdatedAt(ts.toLocalDateTime());
        return ra;
    }
}
