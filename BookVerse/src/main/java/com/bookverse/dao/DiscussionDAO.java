package com.bookverse.dao;

import com.bookverse.database.DBConnection;
import com.bookverse.datastructures.DiscussionLinkedList;
import com.bookverse.model.Discussion;
import com.bookverse.model.DiscussionReply;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Data Access Object for Discussion & DiscussionReply tables.
 * Hydrates directly into the custom DiscussionLinkedList data structure.
 */
public class DiscussionDAO {

    /**
     * Retrieves all discussions from MySQL and inserts each record into DiscussionLinkedList.
     */
    public DiscussionLinkedList loadIntoLinkedList() throws SQLException {
        DiscussionLinkedList list = new DiscussionLinkedList();
        String sql = "SELECT d.*, m.full_name AS member_name, m.role AS member_role, " +
                     "mt.meeting_title, b.book_id AS joined_book_id, b.title AS book_title " +
                     "FROM discussions d " +
                     "JOIN members m ON d.member_id = m.member_id " +
                     "JOIN meetings mt ON d.meeting_id = mt.meeting_id " +
                     "JOIN books b ON mt.book_id = b.book_id " +
                     "ORDER BY d.created_at DESC, d.discussion_id DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Discussion d = mapRow(rs);
                d.setReplies(findRepliesByDiscussion(conn, d.getDiscussionId()));
                list.insertAtEnd(d);
            }
        }
        return list;
    }

    public Discussion insert(Discussion discussion) throws SQLException {
        String sql = "INSERT INTO discussions (member_id, meeting_id, topic, message, likes_count) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, discussion.getMemberId());
            ps.setInt(2, discussion.getMeetingId());
            ps.setString(3, discussion.getTopic());
            ps.setString(4, discussion.getMessage());
            ps.setInt(5, discussion.getLikesCount());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    discussion.setDiscussionId(keys.getInt(1));
                }
            }
            return discussion;
        }
    }

    public boolean update(Discussion discussion) throws SQLException {
        String sql = "UPDATE discussions SET topic = ?, message = ?, updated_at = CURRENT_TIMESTAMP WHERE discussion_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, discussion.getTopic());
            ps.setString(2, discussion.getMessage());
            ps.setInt(3, discussion.getDiscussionId());
            return ps.executeUpdate() > 0;
        }
    }

    public boolean incrementLikes(int discussionId) throws SQLException {
        String sql = "UPDATE discussions SET likes_count = likes_count + 1 WHERE discussion_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, discussionId);
            return ps.executeUpdate() > 0;
        }
    }

    /**
     * Deletes a discussion and all its replies atomically inside a JDBC transaction.
     */
    public boolean delete(int discussionId) throws SQLException {
        String deleteReplies = "DELETE FROM discussion_replies WHERE discussion_id = ?";
        String deleteDiscussion = "DELETE FROM discussions WHERE discussion_id = ?";
        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement psReplies = conn.prepareStatement(deleteReplies)) {
                    psReplies.setInt(1, discussionId);
                    psReplies.executeUpdate();
                }
                int affected;
                try (PreparedStatement psDisc = conn.prepareStatement(deleteDiscussion)) {
                    psDisc.setInt(1, discussionId);
                    affected = psDisc.executeUpdate();
                }
                conn.commit();
                return affected > 0;
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            } finally {
                conn.setAutoCommit(true);
            }
        }
    }

    public DiscussionReply insertReply(DiscussionReply reply) throws SQLException {
        String sql = "INSERT INTO discussion_replies (discussion_id, member_id, reply_text) VALUES (?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, reply.getDiscussionId());
            ps.setInt(2, reply.getMemberId());
            ps.setString(3, reply.getReplyText());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    reply.setReplyId(keys.getInt(1));
                }
            }
            return reply;
        }
    }

    public int countAll() throws SQLException {
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM discussions");
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private List<DiscussionReply> findRepliesByDiscussion(Connection conn, int discussionId) throws SQLException {
        String sql = "SELECT r.*, m.full_name AS member_name FROM discussion_replies r " +
                     "JOIN members m ON r.member_id = m.member_id " +
                     "WHERE r.discussion_id = ? ORDER BY r.created_at ASC";
        List<DiscussionReply> replies = new ArrayList<>();
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, discussionId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    DiscussionReply reply = new DiscussionReply();
                    reply.setReplyId(rs.getInt("reply_id"));
                    reply.setDiscussionId(rs.getInt("discussion_id"));
                    reply.setMemberId(rs.getInt("member_id"));
                    reply.setMemberName(rs.getString("member_name"));
                    reply.setReplyText(rs.getString("reply_text"));
                    Timestamp ts = rs.getTimestamp("created_at");
                    if (ts != null) reply.setCreatedAt(ts.toLocalDateTime());
                    replies.add(reply);
                }
            }
        }
        return replies;
    }

    private Discussion mapRow(ResultSet rs) throws SQLException {
        Discussion d = new Discussion();
        d.setDiscussionId(rs.getInt("discussion_id"));
        d.setMemberId(rs.getInt("member_id"));
        d.setMemberName(rs.getString("member_name"));
        d.setMemberRole(rs.getString("member_role"));
        d.setMeetingId(rs.getInt("meeting_id"));
        d.setMeetingTitle(rs.getString("meeting_title"));
        d.setBookId(rs.getInt("joined_book_id"));
        d.setBookTitle(rs.getString("book_title"));
        d.setTopic(rs.getString("topic"));
        d.setMessage(rs.getString("message"));
        d.setLikesCount(rs.getInt("likes_count"));
        Timestamp created = rs.getTimestamp("created_at");
        if (created != null) d.setCreatedAt(created.toLocalDateTime());
        Timestamp updated = rs.getTimestamp("updated_at");
        if (updated != null) d.setUpdatedAt(updated.toLocalDateTime());
        return d;
    }
}
