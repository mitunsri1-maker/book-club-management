import { useEffect, useState, type FormEvent } from 'react';
import {
  Search,
  Heart,
  MessageCircle,
  Trash2,
  Edit3,
  Send,
  ArrowRight,
  GitBranch,
  Plus,
} from 'lucide-react';
import { api, type DiscussionResponse } from '../api/client';
import type { Discussion, Meeting, Member } from '../types/bookverse';

interface DiscussionsViewProps {
  meetings: Meeting[];
  currentMember: Member;
  onRefreshDashboard: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export function DiscussionsView({
  meetings,
  currentMember,
  onRefreshDashboard,
  onToast,
}: DiscussionsViewProps) {
  const [search, setSearch] = useState('');
  const [data, setData] = useState<DiscussionResponse>({
    items: [],
    linkedListChain: 'HEAD -> null',
    nodes: [],
    totalNodes: 0,
  });

  const [meetingId, setMeetingId] = useState<number>(meetings[0]?.meetingId ?? 1);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [insertAtBeginning, setInsertAtBeginning] = useState(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTopic, setEditTopic] = useState('');
  const [editMessage, setEditMessage] = useState('');

  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<Discussion | null>(null);

  async function loadDiscussions(query = search) {
    try {
      const res = await api.getDiscussions(query);
      setData(res);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load discussions', true);
    }
  }

  useEffect(() => {
    loadDiscussions('');
  }, []);

  async function handleSearchChange(val: string) {
    setSearch(val);
    await loadDiscussions(val);
  }

  async function handleCreateDiscussion(e: FormEvent) {
    e.preventDefault();
    try {
      await api.createDiscussion({
        memberId: currentMember.memberId,
        meetingId: Number(meetingId),
        topic,
        message,
        insertAtBeginning,
      });
      setTopic('');
      setMessage('');
      onToast(
        insertAtBeginning
          ? 'Discussion inserted at HEAD via insertAtBeginning().'
          : 'Discussion appended at TAIL via insertAtEnd().'
      );
      await loadDiscussions(search);
      await onRefreshDashboard();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to post discussion', true);
    }
  }

  async function handleSaveEdit(discussionId: number) {
    try {
      await api.updateDiscussion(discussionId, { topic: editTopic, message: editMessage });
      setEditingId(null);
      onToast('Discussion updated.');
      await loadDiscussions(search);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Update failed', true);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDelete) return;
    try {
      await api.deleteDiscussion(confirmDelete.discussionId);
      onToast('Node removed via deleteDiscussion() and synchronized.');
      setConfirmDelete(null);
      await loadDiscussions(search);
      await onRefreshDashboard();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed', true);
    }
  }

  async function handleLike(discussionId: number) {
    try {
      await api.likeDiscussion(discussionId);
      await loadDiscussions(search);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Reaction failed', true);
    }
  }

  async function handleReply(discussionId: number) {
    const text = (replyDrafts[discussionId] ?? '').trim();
    if (!text) return;
    try {
      await api.replyDiscussion(discussionId, { memberId: currentMember.memberId, replyText: text });
      setReplyDrafts((prev) => ({ ...prev, [discussionId]: '' }));
      await loadDiscussions(search);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Reply failed', true);
    }
  }

  function initials(name: string) {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Discussion Room</h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Literary threads managed by our custom Singly Linked List (`DiscussionLinkedList`).
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#A6AFB9] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Run searchDiscussion(keyword)..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />
        </div>
      </div>

      {/* Live Custom Singly Linked List Visualizer */}
      <div className="p-5 rounded-xl bg-[#151C26] border border-white/[0.08] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E7A65B]">
            <GitBranch className="w-4 h-4" />
            <span>Custom Singly Linked List State · DiscussionLinkedList</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#91B7A4]">
            {data.nodes.length} active nodes · displayDiscussions()
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="px-2.5 py-1.5 rounded bg-[#1B2532] border border-[#E7A65B]/40 text-[11px] font-mono text-[#E7A65B] shrink-0">
            HEAD
          </span>
          {data.nodes.map((node) => (
            <div key={node.discussionId} className="flex items-center gap-2 shrink-0">
              <ArrowRight className="w-3.5 h-3.5 text-[#A6AFB9]" />
              <div className="px-3 py-1.5 rounded-lg bg-[#1B2532] border border-white/[0.1] text-xs">
                <p className="font-mono text-[11px] text-[#91B7A4] tabular-nums">
                  Node[{node.index}] · #{node.discussionId}
                </p>
                <p className="text-[#F5F0E8] max-w-[170px] truncate">{node.topic}</p>
              </div>
            </div>
          ))}
          <ArrowRight className="w-3.5 h-3.5 text-[#A6AFB9] shrink-0" />
          <span className="px-2.5 py-1.5 rounded bg-[#0D1117] border border-white/[0.08] text-[11px] font-mono text-[#A6AFB9] shrink-0">
            null
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Discussion Feed */}
        <div className="xl:col-span-8 space-y-5">
          {data.items.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#1B2532] border border-white/[0.08] text-center">
              <p className="font-serif text-lg text-[#F5F0E8]">No discussions found</p>
              <p className="mt-1 text-sm text-[#A6AFB9]">
                Adjust your search keyword or start a new discussion topic on the right.
              </p>
            </div>
          ) : (
            data.items.map((d) => {
              const canManage =
                currentMember.role === 'ADMIN' || currentMember.memberId === d.memberId;
              const isEditing = editingId === d.discussionId;

              return (
                <article
                  key={d.discussionId}
                  className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
                >
                  {/* Author & Context Meta */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#E7A65B] text-[#0D1117] font-semibold text-xs flex items-center justify-center shrink-0">
                        {initials(d.memberName)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[#F5F0E8]">
                          {d.memberName}{' '}
                          <span className="text-xs font-normal text-[#91B7A4]">· {d.memberRole}</span>
                        </p>
                        <p className="text-xs text-[#A6AFB9]">
                          {d.bookTitle} · {d.meetingTitle} ·{' '}
                          <span className="font-mono tabular-nums">
                            {new Date(d.createdAt).toLocaleDateString()}
                          </span>
                        </p>
                      </div>
                    </div>

                    {canManage && !isEditing && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(d.discussionId);
                            setEditTopic(d.topic);
                            setEditMessage(d.message);
                          }}
                          aria-label="Edit discussion"
                          className="p-1.5 rounded text-[#A6AFB9] hover:text-[#E7A65B] hover:bg-white/[0.05]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(d)}
                          aria-label="Delete discussion"
                          className="p-1.5 rounded text-[#A6AFB9] hover:text-red-400 hover:bg-white/[0.05]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Topic & Body */}
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editTopic}
                        onChange={(e) => setEditTopic(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8]"
                      />
                      <textarea
                        rows={3}
                        value={editMessage}
                        onChange={(e) => setEditMessage(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(d.discussionId)}
                          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117]"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3.5 py-1.5 text-xs rounded-lg bg-[#151C26] text-[#A6AFB9]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#F5F0E8]">{d.topic}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#F5F0E8]/90">{d.message}</p>
                    </div>
                  )}

                  {/* Reactions Bar */}
                  <div className="flex items-center gap-4 pt-2 border-t border-white/[0.06] text-xs">
                    <button
                      type="button"
                      onClick={() => handleLike(d.discussionId)}
                      className="inline-flex items-center gap-1.5 text-[#A6AFB9] hover:text-[#E7A65B] transition-colors"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">Appreciate ({d.likesCount})</span>
                    </button>
                    <span className="inline-flex items-center gap-1.5 text-[#A6AFB9]">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{d.replies.length} replies</span>
                    </span>
                  </div>

                  {/* Threaded Replies */}
                  {d.replies.length > 0 && (
                    <div className="pl-4 border-l border-white/[0.1] space-y-2.5">
                      {d.replies.map((r) => (
                        <div key={r.replyId} className="text-xs">
                          <span className="font-semibold text-[#F5F0E8]">{r.memberName}</span>
                          <span className="mx-1.5 text-[#A6AFB9]">·</span>
                          <span className="text-[#A6AFB9] font-mono tabular-nums">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                          <p className="mt-0.5 text-sm text-[#F5F0E8]/85">{r.replyText}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Composer */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[d.discussionId] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [d.discussionId]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleReply(d.discussionId);
                        }
                      }}
                      placeholder="Add a thoughtful reply..."
                      className="flex-1 px-3.5 py-2 text-xs rounded-lg bg-[#0D1117] border border-white/[0.1] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
                    />
                    <button
                      type="button"
                      onClick={() => handleReply(d.discussionId)}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.12] text-[#F5F0E8] hover:border-[#E7A65B] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Start New Discussion Composer */}
        <form
          onSubmit={handleCreateDiscussion}
          className="xl:col-span-4 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Start Discussion</h2>
          <p className="text-xs text-[#A6AFB9]">
            Inserts a new node into <span className="font-mono text-[#E7A65B]">DiscussionLinkedList</span> and
            persists it immediately.
          </p>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Book &amp; Meeting Thread</label>
            <select
              value={meetingId}
              onChange={(e) => setMeetingId(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            >
              {meetings.map((m) => (
                <option key={m.meetingId} value={m.meetingId}>
                  {m.bookTitle} — {m.meetingTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Discussion Topic</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Motifs of memory in Chapter Three"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Opening Reflection</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share a passage, question, or critique for the salon..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1.5">Linked List Insertion Method</label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#0D1117] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setInsertAtBeginning(true)}
                className={`py-1.5 text-xs font-mono rounded-md transition-colors ${
                  insertAtBeginning ? 'bg-[#1B2532] text-[#E7A65B]' : 'text-[#A6AFB9]'
                }`}
              >
                insertAtBeginning()
              </button>
              <button
                type="button"
                onClick={() => setInsertAtBeginning(false)}
                className={`py-1.5 text-xs font-mono rounded-md transition-colors ${
                  !insertAtBeginning ? 'bg-[#1B2532] text-[#91B7A4]' : 'text-[#A6AFB9]'
                }`}
              >
                insertAtEnd()
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Publish Discussion Node</span>
          </button>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-xl bg-[#1B2532] border border-white/[0.12] space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#F5F0E8]">Delete Discussion Node</h3>
            <p className="text-sm text-[#A6AFB9]">
              Remove <span className="text-[#F5F0E8] font-medium">"{confirmDelete.topic}"</span> via{' '}
              <span className="font-mono text-[#E7A65B]">deleteDiscussion({confirmDelete.discussionId})</span>?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white"
              >
                Delete Node
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
