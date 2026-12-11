package com.bookverse.controller;

import com.bookverse.datastructures.DiscussionLinkedList;
import com.bookverse.model.Discussion;
import com.bookverse.model.DiscussionReply;
import com.bookverse.model.Meeting;
import com.bookverse.model.Member;
import com.bookverse.service.DiscussionService;
import com.bookverse.service.MeetingService;
import com.bookverse.util.AlertUtil;
import com.bookverse.util.SessionManager;
import javafx.collections.FXCollections;
import javafx.fxml.FXML;
import javafx.scene.control.*;
import javafx.scene.layout.HBox;
import javafx.scene.layout.VBox;

import java.sql.SQLException;
import java.time.format.DateTimeFormatter;

/**
 * Controller for DiscussionsView.fxml.
 * Uses the custom DiscussionLinkedList (not java.util.LinkedList/ArrayList)
 * for in-memory traversal, keyword search, insertion at beginning/end, and synchronized deletion.
 */
public class DiscussionController {

    @FXML private TextField searchField;
    @FXML private Label linkedListSummaryLabel;
    @FXML private VBox discussionsFeedBox;

    @FXML private ComboBox<Meeting> meetingCombo;
    @FXML private TextField topicField;
    @FXML private TextArea messageArea;
    @FXML private CheckBox insertBeginningCheck;

    private final DiscussionService discussionService = new DiscussionService();
    private final MeetingService meetingService = new MeetingService();
    private static final DateTimeFormatter TS_FMT = DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm");

    @FXML
    public void initialize() {
        try {
            meetingCombo.setItems(FXCollections.observableArrayList(meetingService.getAllMeetings()));
            if (!meetingCombo.getItems().isEmpty()) {
                meetingCombo.setValue(meetingCombo.getItems().get(0));
            }
            discussionService.loadDiscussionsFromDatabase();
            renderLinkedList(discussionService.getLinkedList());
        } catch (SQLException ex) {
            AlertUtil.showError("Database Error", "Unable to load discussions: " + ex.getMessage());
        }
    }

    @FXML
    public void handleSearch() {
        DiscussionLinkedList filtered = discussionService.searchDiscussions(searchField.getText());
        renderLinkedList(filtered);
    }

    @FXML
    public void handlePostDiscussion() {
        Member current = SessionManager.getCurrentMember();
        Meeting meeting = meetingCombo.getValue();
        if (current == null || meeting == null) {
            AlertUtil.showError("Missing Context", "Please ensure you are signed in and have selected a meeting.");
            return;
        }
        try {
            boolean insertAtHead = insertBeginningCheck == null || insertBeginningCheck.isSelected();
            discussionService.createDiscussion(
                    current.getMemberId(),
                    current.getFullName(),
                    current.getRole(),
                    meeting.getMeetingId(),
                    meeting.getMeetingTitle(),
                    meeting.getBookTitle(),
                    topicField.getText(),
                    messageArea.getText(),
                    insertAtHead
            );
            topicField.clear();
            messageArea.clear();
            renderLinkedList(discussionService.getLinkedList());
        } catch (IllegalArgumentException | SQLException ex) {
            AlertUtil.showError("Post Error", ex.getMessage());
        }
    }

    private void renderLinkedList(DiscussionLinkedList list) {
        discussionsFeedBox.getChildren().clear();
        linkedListSummaryLabel.setText(
                "Singly Linked List Nodes: " + list.size() + "  ·  " + list.displayDiscussions()
        );

        if (list.isEmpty()) {
            Label empty = new Label("No discussion nodes match your query.");
            empty.getStyleClass().add("empty-state-label");
            discussionsFeedBox.getChildren().add(empty);
            return;
        }

        // Traverse custom Singly Linked List from head -> tail
        list.forEachNode(discussion -> discussionsFeedBox.getChildren().add(buildDiscussionCard(discussion)));
    }

    private VBox buildDiscussionCard(Discussion d) {
        VBox card = new VBox(10);
        card.getStyleClass().add("discussion-card");

        Label meta = new Label(
                d.getMemberName() + " (" + d.getMemberRole() + ")  ·  " +
                d.getBookTitle() + "  ·  " + d.getMeetingTitle() +
                (d.getCreatedAt() != null ? "  ·  " + d.getCreatedAt().format(TS_FMT) : "")
        );
        meta.getStyleClass().add("item-meta");

        Label topic = new Label(d.getTopic());
        topic.getStyleClass().add("discussion-topic");
        topic.setWrapText(true);

        Label body = new Label(d.getMessage());
        body.getStyleClass().add("discussion-body");
        body.setWrapText(true);

        HBox actions = new HBox(10);
        Button likeBtn = new Button("Appreciate (" + d.getLikesCount() + ")");
        likeBtn.getStyleClass().add("secondary-btn");
        likeBtn.setOnAction(e -> {
            try {
                discussionService.reactToDiscussion(d.getDiscussionId());
                renderLinkedList(discussionService.getLinkedList());
            } catch (SQLException ex) {
                AlertUtil.showError("Error", ex.getMessage());
            }
        });

        Button deleteBtn = new Button("Delete");
        deleteBtn.getStyleClass().add("danger-btn");
        deleteBtn.setOnAction(e -> {
            if (AlertUtil.confirm("Delete Discussion", "Remove \"" + d.getTopic() + "\" from linked list & MySQL?")) {
                try {
                    discussionService.deleteDiscussion(d.getDiscussionId());
                    renderLinkedList(discussionService.getLinkedList());
                } catch (SQLException ex) {
                    AlertUtil.showError("Delete Error", ex.getMessage());
                }
            }
        });

        Member current = SessionManager.getCurrentMember();
        boolean canDelete = current != null && ("ADMIN".equalsIgnoreCase(current.getRole()) || current.getMemberId() == d.getMemberId());
        deleteBtn.setVisible(canDelete);
        deleteBtn.setManaged(canDelete);

        actions.getChildren().addAll(likeBtn, deleteBtn);

        VBox repliesBox = new VBox(6);
        repliesBox.getStyleClass().add("replies-box");
        for (DiscussionReply reply : d.getReplies()) {
            Label replyLabel = new Label(reply.getMemberName() + ": " + reply.getReplyText());
            replyLabel.getStyleClass().add("reply-text");
            replyLabel.setWrapText(true);
            repliesBox.getChildren().add(replyLabel);
        }

        HBox replyComposer = new HBox(8);
        TextField replyField = new TextField();
        replyField.setPromptText("Write a thoughtful reply...");
        replyField.setPrefWidth(420);
        Button replyBtn = new Button("Reply");
        replyBtn.getStyleClass().add("primary-btn");
        replyBtn.setOnAction(e -> {
            if (current == null) return;
            try {
                discussionService.postReply(d.getDiscussionId(), current.getMemberId(), current.getFullName(), replyField.getText());
                renderLinkedList(discussionService.getLinkedList());
            } catch (IllegalArgumentException | SQLException ex) {
                AlertUtil.showError("Reply Error", ex.getMessage());
            }
        });
        replyComposer.getChildren().addAll(replyField, replyBtn);

        card.getChildren().addAll(meta, topic, body, actions, repliesBox, replyComposer);
        return card;
    }
}
