import { ArrowRight, Calendar, MessageSquare, Users, BookOpen } from 'lucide-react';
import { BookCover } from './BookCover';
import type { DashboardPayload, Member } from '../types/bookverse';

interface DashboardViewProps {
  data: DashboardPayload | null;
  currentMember: Member;
  onNavigate: (tab: string) => void;
}

export function DashboardView({ data, currentMember, onNavigate }: DashboardViewProps) {
  if (!data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-[#1B2532] border border-white/[0.08]" />
        ))}
      </div>
    );
  }

  const maxGenreCount = Math.max(1, ...data.genreCounts.map((g) => g.count));

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#E7A65B]">
            Welcome back · {currentMember.role === 'ADMIN' ? 'Curator & Administrator' : 'Club Member'}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#F5F0E8]">
            Good evening, {currentMember.fullName}
          </h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Discover Books. Share Ideas. Build Communities.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('discussions')}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors whitespace-nowrap"
          >
            Open Discussion Room
          </button>
          <button
            type="button"
            onClick={() => onNavigate('books')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1B2532] border border-white/[0.1] text-[#F5F0E8] hover:border-[#E7A65B] transition-colors whitespace-nowrap"
          >
            Browse Catalogue
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between text-[#A6AFB9]">
            <span className="text-xs font-medium">Community Members</span>
            <Users className="w-4 h-4 text-[#E7A65B]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F0E8] tabular-nums">
            {data.summary.totalMembers}
          </p>
          <p className="mt-1 text-xs text-[#91B7A4] tabular-nums">
            {data.summary.activeMembers} active readers
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between text-[#A6AFB9]">
            <span className="text-xs font-medium">Curated Books</span>
            <BookOpen className="w-4 h-4 text-[#E7A65B]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F0E8] tabular-nums">
            {data.summary.totalBooks}
          </p>
          <p className="mt-1 text-xs text-[#91B7A4] tabular-nums">
            {data.genreCounts.length} literary genres
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between text-[#A6AFB9]">
            <span className="text-xs font-medium">Upcoming Meetings</span>
            <Calendar className="w-4 h-4 text-[#E7A65B]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F0E8] tabular-nums">
            {data.summary.upcomingMeetings}
          </p>
          <p className="mt-1 text-xs text-[#91B7A4]">
            Scheduled club salons
          </p>
        </div>

        <div className="p-5 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between text-[#A6AFB9]">
            <span className="text-xs font-medium">Discussions</span>
            <MessageSquare className="w-4 h-4 text-[#E7A65B]" />
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-[#F5F0E8] tabular-nums">
            {data.summary.totalDiscussions}
          </p>
          <p className="mt-1 text-xs text-[#91B7A4] tabular-nums">
            Active linked list threads
          </p>
        </div>
      </div>

      {/* Featured Book & Genre Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {data.featuredBook && (
          <div className="lg:col-span-7 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] flex flex-col sm:flex-row gap-6">
            <BookCover
              src={data.featuredBook.coverImage}
              title={data.featuredBook.title}
              author={data.featuredBook.author}
              className="w-40 h-56 shrink-0 rounded-lg border border-white/[0.08]"
            />
            <div className="flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#91B7A4]">
                  Featured Club Selection · {data.featuredBook.readingStatus}
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F5F0E8]">
                  {data.featuredBook.title}
                </h2>
                <p className="mt-1 text-xs text-[#A6AFB9]">
                  {data.featuredBook.author} · {data.featuredBook.genre} · {data.featuredBook.publicationYear} ·{' '}
                  <span className="font-mono tabular-nums">{data.featuredBook.totalPages} pages</span>
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#F5F0E8]/90">
                  {data.featuredBook.description}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('discussions')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E7A65B] hover:underline"
                >
                  <span>Join discussion</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('reading-activity')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A6AFB9] hover:text-[#F5F0E8]"
                >
                  <span>Log pages read</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="lg:col-span-5 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
              Catalogue by Genre
            </h2>
            <p className="mt-1 text-xs text-[#A6AFB9]">
              Distribution across active club selections
            </p>
          </div>
          <div className="mt-5 space-y-3.5">
            {data.genreCounts.map((item) => (
              <div key={item.genre} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#F5F0E8]">{item.genre}</span>
                  <span className="font-mono tabular-nums text-[#A6AFB9]">{item.count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#0D1117] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E7A65B]"
                    style={{ width: `${(item.count / maxGenreCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Added Books */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Recently Added Books</h2>
          <button
            type="button"
            onClick={() => onNavigate('books')}
            className="text-xs font-medium text-[#E7A65B] hover:underline"
          >
            View full catalogue
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {data.recentBooks.map((book) => (
            <button
              key={book.bookId}
              type="button"
              onClick={() => onNavigate('books')}
              className="text-left p-4 rounded-xl bg-[#1B2532] border border-white/[0.08] hover:border-[#E7A65B] transition-colors flex flex-col"
            >
              <BookCover
                src={book.coverImage}
                title={book.title}
                author={book.author}
                className="w-full h-48 rounded-lg mb-3.5"
              />
              <p className="text-xs text-[#91B7A4]">{book.readingStatus}</p>
              <h3 className="mt-1 font-serif text-base font-semibold text-[#F5F0E8] line-clamp-1">
                {book.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#A6AFB9] truncate">
                {book.author} · {book.publicationYear}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom 3-Column Feed: Upcoming Meetings, Recent Discussions, Most Active Members & Reading Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-[#F5F0E8]">Upcoming Meetings</h2>
            <button
              type="button"
              onClick={() => onNavigate('meetings')}
              className="text-xs text-[#E7A65B] hover:underline"
            >
              Schedule
            </button>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {data.upcomingMeetings.map((m) => (
              <div key={m.meetingId} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-[#F5F0E8]">{m.meetingTitle}</p>
                <p className="mt-1 text-xs text-[#A6AFB9] font-mono tabular-nums">
                  {m.meetingDate} · {m.meetingTime} · {m.attendees.length} RSVPs
                </p>
                <p className="mt-0.5 text-xs text-[#91B7A4]">{m.bookTitle}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-[#F5F0E8]">Recent Discussions</h2>
            <button
              type="button"
              onClick={() => onNavigate('discussions')}
              className="text-xs text-[#E7A65B] hover:underline"
            >
              Open Room
            </button>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {data.recentDiscussions.map((d) => (
              <div key={d.discussionId} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm font-medium text-[#F5F0E8] line-clamp-1">{d.topic}</p>
                <p className="mt-1 text-xs text-[#A6AFB9]">
                  {d.memberName} · {d.bookTitle} · <span className="tabular-nums">{d.replies.length} replies</span>
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-semibold text-[#F5F0E8]">Most Active Members</h2>
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="text-xs text-[#E7A65B] hover:underline"
            >
              Directory
            </button>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {data.mostActiveMembers.map((mem, idx) => (
              <div key={mem.memberId} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#F5F0E8]">
                    {idx + 1}. {mem.fullName}
                  </p>
                  <p className="text-xs text-[#A6AFB9]">{mem.role}</p>
                </div>
                <span className="text-xs font-mono tabular-nums text-[#E7A65B]">
                  {mem.score} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
