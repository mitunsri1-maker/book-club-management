package com.bookverse.model;

import java.time.LocalDateTime;

/**
 * Domain model representing a threaded reply attached to a Discussion.
 */
public class DiscussionReply {
    private int replyId;
    private int discussionId;
    private int memberId;
    private String memberName;
    private String replyText;
    private LocalDateTime createdAt;

    public DiscussionReply() {
    }

    public DiscussionReply(int replyId, int discussionId, int memberId, String replyText, LocalDateTime createdAt) {
        this.replyId = replyId;
        this.discussionId = discussionId;
        this.memberId = memberId;
        this.replyText = replyText;
        this.createdAt = createdAt;
    }

    public int getReplyId() { return replyId; }
    public void setReplyId(int replyId) { this.replyId = replyId; }

    public int getDiscussionId() { return discussionId; }
    public void setDiscussionId(int discussionId) { this.discussionId = discussionId; }

    public int getMemberId() { return memberId; }
    public void setMemberId(int memberId) { this.memberId = memberId; }

    public String getMemberName() { return memberName; }
    public void setMemberName(String memberName) { this.memberName = memberName; }

    public String getReplyText() { return replyText; }
    public void setReplyText(String replyText) { this.replyText = replyText; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
