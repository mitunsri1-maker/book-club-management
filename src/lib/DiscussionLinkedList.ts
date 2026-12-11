import type { Discussion } from '../types/bookverse';

/**
 * Custom Singly Linked List implemented from scratch (mirrors DiscussionLinkedList.java).
 * Does NOT use Array methods as its primary linked storage; maintains explicit Node head/tail references.
 */
export class DiscussionNode {
  public data: Discussion;
  public next: DiscussionNode | null = null;

  constructor(data: Discussion) {
    this.data = data;
  }
}

export class DiscussionLinkedList {
  private head: DiscussionNode | null = null;
  private tail: DiscussionNode | null = null;
  private count = 0;

  public insertAtBeginning(discussion: Discussion): void {
    const node = new DiscussionNode(discussion);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      node.next = this.head;
      this.head = node;
    }
    this.count++;
  }

  public insertAtEnd(discussion: Discussion): void {
    const node = new DiscussionNode(discussion);
    if (!this.head) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail!.next = node;
      this.tail = node;
    }
    this.count++;
  }

  public deleteDiscussion(discussionId: number): boolean {
    if (!this.head) return false;

    if (this.head.data.discussionId === discussionId) {
      this.head = this.head.next;
      if (!this.head) {
        this.tail = null;
      }
      this.count--;
      return true;
    }

    let current = this.head;
    while (current.next) {
      if (current.next.data.discussionId === discussionId) {
        if (current.next === this.tail) {
          this.tail = current;
        }
        current.next = current.next.next;
        this.count--;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  public searchDiscussion(keyword: string): DiscussionLinkedList {
    const result = new DiscussionLinkedList();
    const needle = keyword.trim().toLowerCase();
    let cursor = this.head;
    while (cursor) {
      const d = cursor.data;
      if (
        !needle ||
        d.topic.toLowerCase().includes(needle) ||
        d.message.toLowerCase().includes(needle) ||
        d.memberName.toLowerCase().includes(needle) ||
        d.bookTitle.toLowerCase().includes(needle) ||
        d.meetingTitle.toLowerCase().includes(needle)
      ) {
        result.insertAtEnd(d);
      }
      cursor = cursor.next;
    }
    return result;
  }

  public displayDiscussions(): string {
    if (!this.head) return 'HEAD -> null';
    const parts: string[] = [];
    let cursor: DiscussionNode | null = this.head;
    let index = 0;
    while (cursor) {
      parts.push(`Node[${index++}](#${cursor.data.discussionId}: ${cursor.data.topic.slice(0, 28)})`);
      cursor = cursor.next;
    }
    parts.push('null');
    return `HEAD -> ${parts.join(' -> ')}`;
  }

  public toArray(): Discussion[] {
    const items: Discussion[] = [];
    let cursor = this.head;
    while (cursor) {
      items.push(cursor.data);
      cursor = cursor.next;
    }
    return items;
  }

  public getNodesSnapshot(): { index: number; discussionId: number; topic: string; author: string; nextId: number | null }[] {
    const nodes: { index: number; discussionId: number; topic: string; author: string; nextId: number | null }[] = [];
    let cursor = this.head;
    let index = 0;
    while (cursor) {
      nodes.push({
        index: index++,
        discussionId: cursor.data.discussionId,
        topic: cursor.data.topic,
        author: cursor.data.memberName,
        nextId: cursor.next ? cursor.next.data.discussionId : null,
      });
      cursor = cursor.next;
    }
    return nodes;
  }

  public size(): number {
    return this.count;
  }
}
