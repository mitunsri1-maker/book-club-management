import { useState, type FormEvent } from 'react';
import { Search, Plus, Trash2, Edit3, BookOpen, CalendarCheck } from 'lucide-react';
import { api } from '../api/client';
import type { Meeting, Member, MemberRole, MembershipStatus, ReadingActivity } from '../types/bookverse';

interface MembersViewProps {
  members: Member[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, isError?: boolean) => void;
}

export function MembersView({ members, onRefresh, onToast }: MembersViewProps) {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<MemberRole>('MEMBER');
  const [status, setStatus] = useState<MembershipStatus>('Active');
  const [membershipDate, setMembershipDate] = useState(new Date().toISOString().slice(0, 10));
  const [bio, setBio] = useState('');

  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState<{
    member: Member;
    readingHistory: ReadingActivity[];
    meetingsAttended: Meeting[];
    discussionCount: number;
  } | null>(null);

  const [confirmDeleteMember, setConfirmDeleteMember] = useState<Member | null>(null);

  const filtered = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q)
    );
  });

  function resetForm() {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setRole('MEMBER');
    setStatus('Active');
    setMembershipDate(new Date().toISOString().slice(0, 10));
    setBio('');
  }

  function startEdit(m: Member) {
    setEditingId(m.memberId);
    setFullName(m.fullName);
    setEmail(m.email);
    setPhone(m.phone);
    setPassword('');
    setRole(m.role);
    setStatus(m.membershipStatus);
    setMembershipDate(m.membershipDate);
    setBio(m.bio);
  }

  async function inspectMember(m: Member) {
    setDetailLoading(true);
    try {
      const details = await api.getMemberDetails(m.memberId);
      setSelectedDetails(details);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to load member details', true);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateMember(editingId, {
          fullName,
          email,
          phone,
          role,
          membershipStatus: status,
          membershipDate,
          bio,
        });
        onToast('Member record updated.');
      } else {
        await api.createMember({
          fullName,
          email,
          phone,
          password,
          role,
          membershipStatus: status,
          membershipDate,
          bio,
        });
        onToast('New member registered.');
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Operation failed', true);
    }
  }

  async function handleDeleteConfirmed() {
    if (!confirmDeleteMember) return;
    try {
      await api.deleteMember(confirmDeleteMember.memberId);
      onToast(`${confirmDeleteMember.fullName} removed.`);
      if (selectedDetails?.member.memberId === confirmDeleteMember.memberId) {
        setSelectedDetails(null);
      }
      setConfirmDeleteMember(null);
      resetForm();
      await onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed', true);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Community Members</h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Manage member profiles, roles, reading history, and meeting attendance.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#A6AFB9] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] placeholder:text-[#A6AFB9]/60 focus:outline-none focus:border-[#E7A65B]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Table + Member Profile Inspector */}
        <div className="xl:col-span-8 space-y-6">
          <div className="rounded-xl bg-[#1B2532] border border-white/[0.08] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#151C26] border-b border-white/[0.08] text-xs font-medium text-[#A6AFB9]">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Role &amp; Status</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-sm text-[#A6AFB9]">
                        No members match your search query.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((m) => (
                      <tr
                        key={m.memberId}
                        onClick={() => inspectMember(m)}
                        className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#A6AFB9]">
                          #{m.memberId}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-[#F5F0E8]">{m.fullName}</p>
                          <p className="text-xs text-[#A6AFB9]">{m.email}</p>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span className="text-[#F5F0E8]">{m.role}</span>
                          <span className="mx-1.5 text-[#A6AFB9]">·</span>
                          <span className={m.membershipStatus === 'Active' ? 'text-[#91B7A4]' : 'text-[#E7A65B]'}>
                            {m.membershipStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#A6AFB9]">
                          {m.membershipDate}
                        </td>
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(m)}
                              aria-label={`Edit ${m.fullName}`}
                              className="p-1.5 rounded-md text-[#A6AFB9] hover:text-[#E7A65B] hover:bg-white/[0.05] transition-colors"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteMember(m)}
                              aria-label={`Delete ${m.fullName}`}
                              className="p-1.5 rounded-md text-[#A6AFB9] hover:text-red-400 hover:bg-white/[0.05] transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Member Activity Detail Card */}
          {detailLoading ? (
            <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] text-sm text-[#A6AFB9]">
              Loading member activity...
            </div>
          ) : selectedDetails ? (
            <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
                    {selectedDetails.member.fullName}
                  </h2>
                  <p className="text-xs text-[#A6AFB9]">
                    {selectedDetails.member.email} · {selectedDetails.member.phone || 'No phone'} ·{' '}
                    <span className="tabular-nums">{selectedDetails.discussionCount} discussions posted</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startEdit(selectedDetails.member)}
                  className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8] hover:border-[#E7A65B] whitespace-nowrap"
                >
                  Edit Profile
                </button>
              </div>
              {selectedDetails.member.bio && (
                <p className="text-sm text-[#F5F0E8]/90">{selectedDetails.member.bio}</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="flex items-center gap-2 text-xs font-medium text-[#E7A65B] mb-2.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Reading History ({selectedDetails.readingHistory.length})</span>
                  </p>
                  {selectedDetails.readingHistory.length === 0 ? (
                    <p className="text-xs text-[#A6AFB9]">No reading activity logged yet.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {selectedDetails.readingHistory.map((h) => (
                        <li key={h.activityId} className="text-[#F5F0E8]">
                          {h.bookTitle} · <span className="text-[#91B7A4]">{h.status}</span>{' '}
                          <span className="font-mono tabular-nums text-[#A6AFB9]">
                            ({h.pagesRead}/{h.totalPages}p)
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="flex items-center gap-2 text-xs font-medium text-[#91B7A4] mb-2.5">
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Meetings Attended ({selectedDetails.meetingsAttended.length})</span>
                  </p>
                  {selectedDetails.meetingsAttended.length === 0 ? (
                    <p className="text-xs text-[#A6AFB9]">No attended meetings recorded.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {selectedDetails.meetingsAttended.map((mt) => (
                        <li key={mt.meetingId} className="text-[#F5F0E8]">
                          {mt.meetingTitle}{' '}
                          <span className="font-mono tabular-nums text-[#A6AFB9]">({mt.meetingDate})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-[#151C26] border border-white/[0.08] text-xs text-[#A6AFB9]">
              Click any member row above to inspect their reading history, bio, and meetings attended.
            </div>
          )}
        </div>

        {/* Add / Edit Member Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-4 p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
              {editingId ? `Edit Member #${editingId}` : 'Register New Member'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#A6AFB9] hover:text-[#F5F0E8]"
              >
                Cancel edit
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Clara Lindqvist"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@bookverse.club"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1-415-555-0140"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          {!editingId && (
            <div>
              <label className="block text-xs text-[#A6AFB9] mb-1">Initial Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#A6AFB9] mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as MemberRole)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
              >
                <option value="MEMBER">MEMBER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#A6AFB9] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MembershipStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Membership Date</label>
            <input
              type="date"
              required
              value={membershipDate}
              onChange={(e) => setMembershipDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Reader Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Literary interests & favorite genres..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Save Changes' : 'Add Member'}</span>
          </button>
        </form>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteMember && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 rounded-xl bg-[#1B2532] border border-white/[0.12] space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#F5F0E8]">Confirm Member Removal</h3>
            <p className="text-sm text-[#A6AFB9]">
              Remove <span className="text-[#F5F0E8] font-medium">{confirmDeleteMember.fullName}</span> from BookVerse?
              Their discussion posts and attendance records will also be removed.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#151C26] border border-white/[0.1] text-[#F5F0E8]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-500"
              >
                Delete Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
