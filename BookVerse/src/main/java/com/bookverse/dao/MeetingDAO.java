package com.bookverse.dao;

import com.bookverse.database.DBConnection;
import com.bookverse.model.Meeting;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Data Access Object for Meetings and transactional member registration/attendance.
 */
public class MeetingDAO {

    public Meeting insert(Meeting meeting) throws SQLException {
        String sql = "INSERT INTO meetings (book_id, meeting_title, meeting_date, meeting_time, location, description, status) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, meeting.getBookId());
            ps.setString(2, meeting.getMeetingTitle());
            ps.setDate(3, Date.valueOf(meeting.getMeetingDate()));
            ps.setTime(4, Time.valueOf(meeting.getMeetingTime()));
            ps.setString(5, meeting.getLocation());
            ps.setString(6, meeting.getDescription());
            ps.setString(7, meeting.getStatus());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    meeting.setMeetingId(keys.getInt(1));
                }
            }
            return meeting;
        }
    }

    public boolean update(Meeting meeting) throws SQLException {
        String sql = "UPDATE meetings SET book_id = ?, meeting_title = ?, meeting_date = ?, meeting_time = ?, " +
                     "location = ?, description = ?, status = ? WHERE meeting_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, meeting.getBookId());
            ps.setString(2, meeting.getMeetingTitle());
            ps.setDate(3, Date.valueOf(meeting.getMeetingDate()));
            ps.setTime(4, Time.valueOf(meeting.getMeetingTime()));
            ps.setString(5, meeting.getLocation());
            ps.setString(6, meeting.getDescription());
            ps.setString(7, meeting.getStatus());
            ps.setInt(8, meeting.getMeetingId());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean delete(int meetingId) throws SQLException {
        String sql = "DELETE FROM meetings WHERE meeting_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, meetingId);
            return ps.executeUpdate() > 0;
        }
    }

    public List<Meeting> findAll() throws SQLException {
        String sql = "SELECT m.*, b.title AS book_title, " +
                     "(SELECT COUNT(*) FROM meeting_members mm WHERE mm.meeting_id = m.meeting_id) AS attendee_count " +
                     "FROM meetings m JOIN books b ON m.book_id = b.book_id " +
                     "ORDER BY m.meeting_date ASC, m.meeting_time ASC";
        List<Meeting> meetings = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                meetings.add(mapRow(rs));
            }
        }
        return meetings;
    }

    public Optional<Meeting> findById(int meetingId) throws SQLException {
        String sql = "SELECT m.*, b.title AS book_title, " +
                     "(SELECT COUNT(*) FROM meeting_members mm WHERE mm.meeting_id = m.meeting_id) AS attendee_count " +
                     "FROM meetings m JOIN books b ON m.book_id = b.book_id WHERE m.meeting_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, meetingId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return Optional.of(mapRow(rs));
                }
            }
        }
        return Optional.empty();
    }

    /**
     * Registers a member for a meeting inside a transaction so duplicate checks and inserts are atomic.
     */
    public void registerMember(int meetingId, int memberId) throws SQLException {
        String checkSql = "SELECT COUNT(*) FROM meeting_members WHERE meeting_id = ? AND member_id = ?";
        String insertSql = "INSERT INTO meeting_members (meeting_id, member_id, attended) VALUES (?, ?, FALSE)";
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement checkPs = conn.prepareStatement(checkSql)) {
                    checkPs.setInt(1, meetingId);
                    checkPs.setInt(2, memberId);
                    try (ResultSet rs = checkPs.executeQuery()) {
                        if (rs.next() && rs.getInt(1) > 0) {
                            conn.rollback();
                            return;
                        }
                    }
                }
                try (PreparedStatement insertPs = conn.prepareStatement(insertSql)) {
                    insertPs.setInt(1, meetingId);
                    insertPs.setInt(2, memberId);
                    insertPs.executeUpdate();
                }
                conn.commit();
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public boolean markAttendance(int meetingId, int memberId, boolean attended) throws SQLException {
        String sql = "UPDATE meeting_members SET attended = ? WHERE meeting_id = ? AND member_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBoolean(1, attended);
            ps.setInt(2, meetingId);
            ps.setInt(3, memberId);
            return ps.executeUpdate() > 0;
        }
    }

    public List<String[]> findAttendees(int meetingId) throws SQLException {
        String sql = "SELECT mem.member_id, mem.full_name, mem.email, mm.attended " +
                     "FROM meeting_members mm JOIN members mem ON mm.member_id = mem.member_id " +
                     "WHERE mm.meeting_id = ? ORDER BY mem.full_name ASC";
        List<String[]> attendees = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, meetingId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    attendees.add(new String[]{
                            String.valueOf(rs.getInt("member_id")),
                            rs.getString("full_name"),
                            rs.getString("email"),
                            rs.getBoolean("attended") ? "Attended" : "Registered"
                    });
                }
            }
        }
        return attendees;
    }

    public int countMeetingsAttendedByMember(int memberId) throws SQLException {
        String sql = "SELECT COUNT(*) FROM meeting_members WHERE member_id = ? AND attended = TRUE";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, memberId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt(1) : 0;
            }
        }
    }

    public int countUpcoming() throws SQLException {
        String sql = "SELECT COUNT(*) FROM meetings WHERE status = 'Upcoming'";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private Meeting mapRow(ResultSet rs) throws SQLException {
        Meeting m = new Meeting();
        m.setMeetingId(rs.getInt("meeting_id"));
        m.setBookId(rs.getInt("book_id"));
        m.setBookTitle(rs.getString("book_title"));
        m.setMeetingTitle(rs.getString("meeting_title"));
        Date d = rs.getDate("meeting_date");
        if (d != null) m.setMeetingDate(d.toLocalDate());
        Time t = rs.getTime("meeting_time");
        if (t != null) m.setMeetingTime(t.toLocalTime());
        m.setLocation(rs.getString("location"));
        m.setDescription(rs.getString("description"));
        m.setStatus(rs.getString("status"));
        m.setAttendeeCount(rs.getInt("attendee_count"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) m.setCreatedAt(ts.toLocalDateTime());
        return m;
    }
}
