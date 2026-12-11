package com.bookverse.datastructures;

import com.bookverse.model.Discussion;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class DiscussionLinkedListTest {

    @Test
    void testInsertBeginningEndSearchAndDelete() {
        DiscussionLinkedList list = new DiscussionLinkedList();
        Discussion d1 = new Discussion(1, 1, 1, "Conservatory Symbolism", "Glasshouse motifs", LocalDateTime.now());
        Discussion d2 = new Discussion(2, 2, 1, "Astrolabe Navigation", "Maritime compasses", LocalDateTime.now());
        Discussion d3 = new Discussion(3, 3, 2, "Babel Architecture", "Limestone staircases", LocalDateTime.now());

        list.insertAtEnd(d1);
        list.insertAtEnd(d2);
        list.insertAtBeginning(d3);

        assertEquals(3, list.size());
        assertEquals(3, list.getHead().getData().getDiscussionId());
        assertTrue(list.displayDiscussions().contains("Babel Architecture"));

        DiscussionLinkedList filtered = list.searchDiscussion("Maritime");
        assertEquals(1, filtered.size());
        assertEquals(2, filtered.getHead().getData().getDiscussionId());

        assertTrue(list.deleteDiscussion(3));
        assertEquals(2, list.size());
        assertEquals(1, list.getHead().getData().getDiscussionId());

        assertFalse(list.deleteDiscussion(999));
    }
}
