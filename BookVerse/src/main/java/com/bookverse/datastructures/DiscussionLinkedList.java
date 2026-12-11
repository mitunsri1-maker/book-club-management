package com.bookverse.datastructures;

import com.bookverse.model.Discussion;

import java.util.function.Consumer;

/**
 * Custom Singly Linked List implemented from scratch to manage BookVerse discussions.
 *
 * <p>Does NOT delegate core storage to java.util.LinkedList or java.util.ArrayList.
 * Maintains direct Node head/tail references with O(1) insertion at beginning and end,
 * linear search by keyword, and synchronized deletion by discussion ID.</p>
 */
public class DiscussionLinkedList {

    /**
     * Singly linked list node containing a Discussion payload and next-node pointer.
     */
    public static class Node {
        private Discussion data;
        private Node next;

        public Node(Discussion data) {
            this.data = data;
            this.next = null;
        }

        public Discussion getData() {
            return data;
        }

        public void setData(Discussion data) {
            this.data = data;
        }

        public Node getNext() {
            return next;
        }

        public void setNext(Node next) {
            this.next = next;
        }
    }

    private Node head;
    private Node tail;
    private int size;

    public DiscussionLinkedList() {
        this.head = null;
        this.tail = null;
        this.size = 0;
    }

    /**
     * Inserts a new discussion node at the beginning (head) of the list in O(1) time.
     * Ideal for pinning newly posted discussions to the top of the discussion feed.
     */
    public void insertAtBeginning(Discussion discussion) {
        if (discussion == null) {
            throw new IllegalArgumentException("Discussion cannot be null.");
        }
        Node newNode = new Node(discussion);
        if (head == null) {
            head = newNode;
            tail = newNode;
        } else {
            newNode.next = head;
            head = newNode;
        }
        size++;
    }

    /**
     * Inserts a new discussion node at the end (tail) of the list in O(1) time.
     * Used when hydrating discussions sequentially from MySQL ResultSet rows.
     */
    public void insertAtEnd(Discussion discussion) {
        if (discussion == null) {
            throw new IllegalArgumentException("Discussion cannot be null.");
        }
        Node newNode = new Node(discussion);
        if (head == null) {
            head = newNode;
            tail = newNode;
        } else {
            tail.next = newNode;
            tail = newNode;
        }
        size++;
    }

    /**
     * Deletes the first node matching the given discussionId in O(n) time.
     *
     * @param discussionId primary key of the discussion to remove
     * @return true if a node was found and removed, false otherwise
     */
    public boolean deleteDiscussion(int discussionId) {
        if (head == null) {
            return false;
        }

        if (head.data.getDiscussionId() == discussionId) {
            head = head.next;
            if (head == null) {
                tail = null;
            }
            size--;
            return true;
        }

        Node current = head;
        while (current.next != null) {
            if (current.next.data.getDiscussionId() == discussionId) {
                if (current.next == tail) {
                    tail = current;
                }
                current.next = current.next.next;
                size--;
                return true;
            }
            current = current.next;
        }
        return false;
    }

    /**
     * Searches the singly linked list for discussions matching the given keyword
     * across topic, message, member name, book title, or meeting title.
     * Returns a new DiscussionLinkedList containing matching nodes.
     */
    public DiscussionLinkedList searchDiscussion(String keyword) {
        DiscussionLinkedList matches = new DiscussionLinkedList();
        if (keyword == null || keyword.trim().isEmpty()) {
            Node cursor = head;
            while (cursor != null) {
                matches.insertAtEnd(cursor.data);
                cursor = cursor.next;
            }
            return matches;
        }

        String needle = keyword.trim().toLowerCase();
        Node cursor = head;
        while (cursor != null) {
            Discussion d = cursor.data;
            if (containsIgnoreCase(d.getTopic(), needle)
                    || containsIgnoreCase(d.getMessage(), needle)
                    || containsIgnoreCase(d.getMemberName(), needle)
                    || containsIgnoreCase(d.getBookTitle(), needle)
                    || containsIgnoreCase(d.getMeetingTitle(), needle)) {
                matches.insertAtEnd(d);
            }
            cursor = cursor.next;
        }
        return matches;
    }

    /**
     * Traverses every node from head to tail and returns a formatted console/audit summary,
     * while optionally invoking a visitor callback for UI rendering.
     */
    public String displayDiscussions() {
        if (head == null) {
            return "[DiscussionLinkedList: EMPTY]";
        }
        StringBuilder sb = new StringBuilder();
        Node current = head;
        int index = 0;
        while (current != null) {
            Discussion d = current.data;
            sb.append("Node[").append(index++).append("] ")
              .append("#").append(d.getDiscussionId())
              .append(" \"").append(d.getTopic()).append("\"")
              .append(" by ").append(d.getMemberName() != null ? d.getMemberName() : "Member#" + d.getMemberId())
              .append(current.next != null ? " -> " : " -> null");
            current = current.next;
        }
        return sb.toString();
    }

    /**
     * Iterates through the linked list nodes from head to tail for UI rendering.
     */
    public void forEachNode(Consumer<Discussion> visitor) {
        Node current = head;
        while (current != null) {
            visitor.accept(current.data);
            current = current.next;
        }
    }

    /**
     * Finds a discussion node by its primary key ID.
     */
    public Discussion findById(int discussionId) {
        Node current = head;
        while (current != null) {
            if (current.data.getDiscussionId() == discussionId) {
                return current.data;
            }
            current = current.next;
        }
        return null;
    }

    /**
     * Updates the payload of an existing node matching the discussion ID.
     */
    public boolean updateDiscussion(Discussion updated) {
        if (updated == null) return false;
        Node current = head;
        while (current != null) {
            if (current.data.getDiscussionId() == updated.getDiscussionId()) {
                current.data = updated;
                return true;
            }
            current = current.next;
        }
        return false;
    }

    public void clear() {
        head = null;
        tail = null;
        size = 0;
    }

    public Node getHead() {
        return head;
    }

    public int size() {
        return size;
    }

    public boolean isEmpty() {
        return size == 0;
    }

    private boolean containsIgnoreCase(String field, String needle) {
        return field != null && field.toLowerCase().contains(needle);
    }
}
