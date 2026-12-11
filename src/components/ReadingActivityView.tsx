import { useState, type FormEvent } from 'react';
import { BookMarked } from 'lucide-react';
import { api } from '../api/client';
import type { Book, Member, ReadingActivity, ReadingStatus } from '../types/bookverse';

interface ReadingActivityViewProps {
  activities: ReadingActivity[];
  books: Book[];
  currentMember: Member;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export function ReadingActivityView({
  activities,
  books,
  currentMember,
  onRefresh,
  onToast,
}: ReadingActivityViewProps) {
  const [bookId, setBookId] = useState<number>(books[0]?.bookId ?? 1);
  const [pagesRead, setPagesRead] = useState('120');
  const [status, setStatus] = useState<ReadingStatus>('Currently Reading');
  const [notes, setNotes] = useState('');

  const selectedBook = books.find((b) => b.bookId === Number(bookId));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await api.saveReadingActivity({
        memberId: currentMember.memberId,
        bookId: Number(bookId),
        pagesRead: Number(pagesRead),
        status,
        notes,
      });
      setNotes('');
      onToast('Reading progress saved.');
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save progress', true);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Reading Activity</h1>
        <p className="mt-1 text-sm text-[#A6AFB9]">
          Track pages read, completion milestones, and member margin notes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          {activities.map((a) => {
            const pct = a.totalPages > 0 ? Math.min(100, Math.round((a.pagesRead / a.totalPages) * 100)) : 0;
            return (
              <div
                key={a.activityId}
                className="p-5 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#91B7A4]">
                      {a.memberName} · {a.status}
                    </p>
                    <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#F5F0E8]">
                      {a.bookTitle}
                    </h3>
                    <p className="text-xs text-[#A6AFB9]">{a.bookAuthor}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-sm font-semibold text-[#E7A65B] tabular-nums">
                      {pct}%
                    </p>
                    <p className="font-mono text-xs text-[#A6AFB9] tabular-nums">
                      {a.pagesRead} / {a.totalPages} pages
                    </p>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-full bg-[#0D1117] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E7A65B] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {a.notes && <p className="text-xs text-[#F5F0E8]/85">{a.notes}</p>}
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="xl:col-span-4 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Log Reading Progress</h2>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Book Selection</label>
            <select
              value={bookId}
              onChange={(e) => setBookId(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            >
              {books.map((b) => (
                <option key={b.bookId} value={b.bookId}>
                  {b.title} ({b.totalPages}p)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#A6AFB9] mb-1">
                Pages Read {selectedBook ? `(max ${selectedBook.totalPages})` : ''}
              </label>
              <input
                type="number"
                min={0}
                max={selectedBook?.totalPages ?? 2000}
                required
                value={pagesRead}
                onChange={(e) => setPagesRead(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A6AFB9] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ReadingStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
              >
                <option value="Not Started">Not Started</option>
                <option value="Currently Reading">Currently Reading</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Bookmark Reflection</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Passages or thoughts from today's reading..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2"
          >
            <BookMarked className="w-4 h-4" />
            <span>Save Reading Log</span>
          </button>
        </form>
      </div>
    </div>
  );
}
