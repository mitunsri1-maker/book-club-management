package com.bookverse.service;

import com.bookverse.dao.DiscussionDAO;
import com.bookverse.datastructures.DiscussionLinkedList;
import com.bookverse.model.Discussion;
import com.bookverse.model.DiscussionReply;
import com.bookverse.util.ValidationUtil;

import java.sql.SQLException;
import java.time.LocalDateTime;

/**
 * Coordinates the custom DiscussionLinkedList with MySQL persistence via DiscussionDAO.
 *
 * <p>Workflow enforced:
 * 1. Load discussions from MySQL -> populate DiscussionLinkedList
 * 2. Create discussion -> insert node into DiscussionLinkedList + persist to MySQL
 * 3. Search discussions -> query DiscussionLinkedList.searchDiscussion()
 * 4. Delete discussion -> remove node via DiscussionLinkedList.deleteDiscussion() + delete from MySQL</p>
 */
public class DiscussionService {

    private final DiscussionDAO discussionDAO = new DiscussionDAO();
    private DiscussionLinkedList discussionList = new DiscussionLinkedList();

    public DiscussionLinkedList loadDiscussionsFromDatabase() throws SQLException {
        this.discussionList = discussionDAO.loadIntoLinkedList();
        return this.discussionList;
    }

    public DiscussionLinkedList getLinkedList() {
        return discussionList;
    }

    public Discussion createDiscussion(int memberId, String memberName, String memberRole,
                                       int meetingId, String meetingTitle, String bookTitle,
                                       String topic, String message, boolean insertAtBeginning) throws SQLException {
        if (ValidationUtil.isNullOrBlank(topic)) {
            throw new IllegalArgumentException("Discussion topic is required.");
        }
        if (ValidationUtil.isNullOrBlank(message)) {
            throw new IllegalArgumentException("Discussion message cannot be empty.");
        }
        if (meetingId <= 0) {
            throw new IllegalArgumentException("Please link this discussion to a book club meeting.");
        }

        Discussion discussion = new Discussion();
        discussion.setMemberId(memberId);
        discussion.setMemberName(memberName);
        discussion.setMemberRole(memberRole);
        discussion.setMeetingId(meetingId);
        discussion.setMeetingTitle(meetingTitle);
        discussion.setBookTitle(bookTitle);
        discussion.setTopic(topic.trim());
        discussion.setMessage(message.trim());
        discussion.setLikesCount(0);
        discussion.setCreatedAt(LocalDateTime.now());

        // Step 1: Persist to MySQL to obtain generated primary key
        Discussion saved = discussionDAO.insert(discussion);

        // Step 2: Insert node into the custom Singly Linked List
        if (insertAtBeginning) {
            discussionList.insertAtBeginning(saved);
        } else {
            discussionList.insertAtEnd(saved);
        }
        return saved;
    }

    public boolean updateDiscussion(Discussion discussion, String newTopic, String newMessage) throws SQLException {
        if (ValidationUtil.isNullOrBlank(newTopic) || ValidationUtil.isNullOrBlank(newMessage)) {
            throw new IllegalArgumentException("Topic and message cannot be empty.");
        }
        discussion.setTopic(newTopic.trim());
        discussion.setMessage(newMessage.trim());
        discussion.setUpdatedAt(LocalDateTime.now());

        boolean dbUpdated = discussionDAO.update(discussion);
        if (dbUpdated) {
            discussionList.updateDiscussion(discussion);
        }
        return dbUpdated;
    }

    public boolean deleteDiscussion(int discussionId) throws SQLException {
        // Synchronize both MySQL and the custom DiscussionLinkedList
        boolean dbDeleted = discussionDAO.delete(discussionId);
        if (dbDeleted) {
            discussionList.deleteDiscussion(discussionId);
        }
        return dbDeleted;
    }

    public DiscussionLinkedList searchDiscussions(String keyword) {
        return discussionList.searchDiscussion(keyword);
    }

    public DiscussionReply postReply(int discussionId, int memberId, String memberName, String replyText) throws SQLException {
        if (ValidationUtil.isNullOrBlank(replyText)) {
            throw new IllegalArgumentException("Reply text cannot be empty.");
        }
        DiscussionReply reply = new DiscussionReply();
        reply.setDiscussionId(discussionId);
        reply.setMemberId(memberId);
        reply.setMemberName(memberName);
        reply.setReplyText(replyText.trim());
        reply.setCreatedAt(LocalDateTime.now());

        DiscussionReply saved = discussionDAO.insertReply(reply);
        Discussion target = discussionList.findById(discussionId);
        if (target != null) {
            target.getReplies().add(saved);
        }
        return saved;
    }

    public void reactToDiscussion(int discussionId) throws SQLException {
        if (discussionDAO.incrementLikes(discussionId)) {
            Discussion target = discussionList.findById(discussionId);
            if (target != null) {
                target.setLikesCount(target.getLikesCount() + 1);
            }
        }
    }
}
