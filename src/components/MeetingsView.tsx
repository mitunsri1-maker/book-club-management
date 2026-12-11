import { useState, type FormEvent } from 'react';
import { Calendar, Clock, MapPin, Plus, CheckCircle2, XCircle, Trash2, UserPlus } from 'lucide-react';
import { api } from '../api/client';
import type { Book, Meeting, MeetingStatus, Member } from '../types/bookverse';

interface MeetingsViewProps {
  meetings: Meeting[];
  books: Book[];
  members: Member[];
  currentMember: Member;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export function MeetingsView({
  meetings,
  books,
  members,
  currentMember,
  onRefresh,
  onToast,
}: MeetingsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | MeetingStatus>('All');
  const [selectedMeetingId, setSelectedMeetingId] = useState<number | null>(meetings[0]?.meetingId ?? null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [bookId, setBookId] = useState<number>(books[0]?.bookId ?? 1);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('2026-12-22');
  const [meetingTime, setMeetingTime] = useState('19:00');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<MeetingStatus>('Upcoming');
  const [description, setDescription] = useState('');
  const [rsvpMemberId, setRsvpMemberId] = useState<number>(currentMember.memberId);

  const filtered = meetings.filter((m) => statusFilter === 'All' || m.status === statusFilter);
  const selectedMeeting = meetings.find((m) => m.meetingId === selectedMeetingId) ?? filtered[0] ?? null;

  function resetForm() {
    setEditingId(null);
    setBookId(books[0]?.bookId ?? 1);
    setMeetingTitle('');
    setMeetingDate('2026-12-22');
    setMeetingTime('19:00');
    setLocation('');
    setStatus('Upcoming');
    setDescription('');
  }

  function startEdit(m: Meeting) {
    setEditingId(m.meetingId);
    setBookId(m.bookId);
    setMeetingTitle(m.meetingTitle);
    setMeetingDate(m.meetingDate);
    setMeetingTime(m.meetingTime);
    setLocation(m.location);
    setStatus(m.status);
    setDescription(m.description);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        bookId: Number(bookId),
        meetingTitle,
        meetingDate,
        meetingTime,
        location,
        status,
        description,
      };
      if (editingId) {
        await api.updateMeeting(editingId, payload);
        onToast('Meeting details updated.');
      } else {
        const created = await api.createMeeting(payload);
        setSelectedMeetingId(created.meetingId);
        onToast('New club meeting scheduled.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save meeting', true);
    }
  }

  async function handleCancelMeeting(m: Meeting) {
    try {
      await api.updateMeeting(m.meetingId, { status: 'Cancelled' });
      onToast(`Cancelled "${m.meetingTitle}".`);
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Cancel failed', true);
    }
  }

  async function handleDeleteMeeting(m: Meeting) {
    try {
      await api.deleteMeeting(m.meetingId);
      onToast(`Deleted "${m.meetingTitle}".`);
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed', true);
    }
  }

  async function handleRegisterMember(meetingId: number) {
    try {
      await api.registerForMeeting(meetingId, rsvpMemberId);
      onToast('Member registered for meeting.');
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Registration failed', true);
    }
  }

  async function handleToggleAttendance(meetingId: number, memberId: number, current: boolean) {
    try {
      await api.markAttendance(meetingId, memberId, !current);
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Attendance update failed', true);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Meetings &amp; Salons</h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Schedule literary gatherings, manage RSVPs, and track member attendance.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#151C26] border border-white/[0.08] rounded-lg w-fit">
          {(['All', 'Upcoming', 'Completed', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab ? 'bg-[#1B2532] text-[#E7A65B]' : 'text-[#A6AFB9] hover:text-[#F5F0E8]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar-Strip Upcoming Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((m) => {
          const isSelected = selectedMeeting?.meetingId === m.meetingId;
          const dateObj = new Date(`${m.meetingDate}T12:00:00`);
          const monthLabel = dateObj.toLocaleString('en-US', { month: 'short' });
          const dayLabel = dateObj.toLocaleString('en-US', { day: '2-digit' });

          return (
            <div
              key={m.meetingId}
              onClick={() => setSelectedMeetingId(m.meetingId)}
              className={`cursor-pointer p-5 rounded-xl bg-[#1B2532] border transition-colors ${
                isSelected ? 'border-[#E7A65B]' : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="w-14 shrink-0 py-2 rounded-lg bg-[#151C26] border border-white/[0.08] text-center">
                  <p className="text-[11px] font-medium text-[#E7A65B]">{monthLabel}</p>
                  <p className="font-serif text-xl font-semibold text-[#F5F0E8] tabular-nums">{dayLabel}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-medium ${
                      m.status === 'Upcoming'
                        ? 'text-[#91B7A4]'
                        : m.status === 'Cancelled'
                        ? 'text-red-300'
                        : 'text-[#A6AFB9]'
                    }`}
                  >
                    {m.status} · {m.bookTitle}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#F5F0E8] line-clamp-1">
                    {m.meetingTitle}
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-[#A6AFB9]">
                    <p className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#E7A65B]" />
                      <span>{m.meetingDate} · {m.meetingTime}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#E7A65B] shrink-0" />
                      <span className="truncate">{m.location}</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-[#A6AFB9] tabular-nums">{m.attendees.length} registered</span>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => startEdit(m)}
                    className="text-[#E7A65B] hover:underline"
                  >
                    Edit
                  </button>
                  {m.status === 'Upcoming' && (
                    <button
                      type="button"
                      onClick={() => handleCancelMeeting(m)}
                      className="text-[#A6AFB9] hover:text-[#F5F0E8]"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteMeeting(m)}
                    aria-label={`Delete ${m.meetingTitle}`}
                    className="text-[#A6AFB9] hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Split: Selected Meeting Attendance Roster + Schedule Form */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-5">
          {selectedMeeting ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#91B7A4]">
                    Attendance Roster · {selectedMeeting.status}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-semibold text-[#F5F0E8]">
                    {selectedMeeting.meetingTitle}
                  </h2>
                  <p className="mt-1 text-xs text-[#A6AFB9]">{selectedMeeting.description}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={rsvpMemberId}
                  onChange={(e) => setRsvpMemberId(Number(e.target.value))}
                  className="flex-1 px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
                >
                  {members.map((mem) => (
                    <option key={mem.memberId} value={mem.memberId}>
                      {mem.fullName} ({mem.email})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleRegisterMember(selectedMeeting.meetingId)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#151C26] border border-[#E7A65B]/50 text-[#E7A65B] hover:bg-[#E7A65B] hover:text-[#0D1117] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register Member</span>
                </button>
              </div>

              <div className="divide-y divide-white/[0.06]">
                {selectedMeeting.attendees.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#A6AFB9]">
                    No members registered for this meeting yet.
                  </p>
                ) : (
                  selectedMeeting.attendees.map((att) => (
                    <div key={att.memberId} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-[#F5F0E8]">{att.fullName}</p>
                        <p className="text-xs text-[#A6AFB9]">{att.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAttendance(selectedMeeting.meetingId, att.memberId, att.attended)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          att.attended
                            ? 'bg-[#91B7A4]/15 border-[#91B7A4]/40 text-[#91B7A4]'
                            : 'bg-[#151C26] border-white/[0.1] text-[#A6AFB9] hover:text-[#F5F0E8]'
                        }`}
                      >
                        {att.attended ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Attended</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Mark Attended</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-[#A6AFB9]">Select a meeting card to manage attendance.</p>
          )}
        </div>

        {/* Schedule Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
              {editingId ? `Edit Meeting #${editingId}` : 'Schedule New Meeting'}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-[#A6AFB9] hover:text-[#F5F0E8]">
                Reset
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Featured Book</label>
            <select
              value={bookId}
              onChange={(e) => setBookId(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            >
              {books.map((b) => (
                <option key={b.bookId} value={b.bookId}>
                  {b.title} — {b.author}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            required
            value={meetingTitle}
            onChange={(e) => setMeetingTitle(e.target.value)}
            placeholder="Meeting Title"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
            <input
              type="time"
              required
              value={meetingTime}
              onChange={(e) => setMeetingTime(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location or Salon Link"
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as MeetingStatus)}
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Reading agenda and chapter notes..."
            className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
          />

          <button
            type="submit"
            className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>{editingId ? 'Save Meeting' : 'Schedule Meeting'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
