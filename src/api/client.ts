import type {
  Book,
  DashboardPayload,
  Discussion,
  Meeting,
  Member,
  ReadingActivity,
} from '../types/bookverse';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface DiscussionResponse {
  items: Discussion[];
  linkedListChain: string;
  nodes: { index: number; discussionId: number; topic: string; author: string; nextId: number | null }[];
  totalNodes: number;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ member: Member }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: { fullName: string; email: string; phone: string; password: string }) =>
    request<{ member: Member }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  changePassword: (payload: { memberId: number; currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDashboard: () => request<DashboardPayload>('/api/dashboard'),

  getMembers: () => request<Member[]>('/api/members'),
  getMemberDetails: (id: number) =>
    request<{
      member: Member;
      readingHistory: ReadingActivity[];
      meetingsAttended: Meeting[];
      discussionCount: number;
    }>(`/api/members/${id}/details`),
  createMember: (payload: Record<string, unknown>) =>
    request<Member>('/api/members', { method: 'POST', body: JSON.stringify(payload) }),
  updateMember: (id: number, payload: Record<string, unknown>) =>
    request<Member>(`/api/members/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMember: (id: number) =>
    request<{ ok: boolean }>(`/api/members/${id}`, { method: 'DELETE' }),

  getBooks: () => request<Book[]>('/api/books'),
  createBook: (payload: Record<string, unknown>) =>
    request<Book>('/api/books', { method: 'POST', body: JSON.stringify(payload) }),
  updateBook: (id: number, payload: Record<string, unknown>) =>
    request<Book>(`/api/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id: number) =>
    request<{ ok: boolean }>(`/api/books/${id}`, { method: 'DELETE' }),

  getMeetings: () => request<Meeting[]>('/api/meetings'),
  createMeeting: (payload: Record<string, unknown>) =>
    request<Meeting>('/api/meetings', { method: 'POST', body: JSON.stringify(payload) }),
  updateMeeting: (id: number, payload: Record<string, unknown>) =>
    request<Meeting>(`/api/meetings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMeeting: (id: number) =>
    request<{ ok: boolean }>(`/api/meetings/${id}`, { method: 'DELETE' }),
  registerForMeeting: (meetingId: number, memberId: number) =>
    request<Meeting>(`/api/meetings/${meetingId}/register`, {
      method: 'POST',
      body: JSON.stringify({ memberId }),
    }),
  markAttendance: (meetingId: number, memberId: number, attended: boolean) =>
    request<Meeting>(`/api/meetings/${meetingId}/attendance`, {
      method: 'POST',
      body: JSON.stringify({ memberId, attended }),
    }),

  getDiscussions: (q = '') =>
    request<DiscussionResponse>(`/api/discussions${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createDiscussion: (payload: {
    memberId: number;
    meetingId: number;
    topic: string;
    message: string;
    insertAtBeginning: boolean;
  }) =>
    request<{ discussion: Discussion; linkedListChain: string }>('/api/discussions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDiscussion: (id: number, payload: { topic: string; message: string }) =>
    request<Discussion>(`/api/discussions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteDiscussion: (id: number) =>
    request<{ ok: boolean }>(`/api/discussions/${id}`, { method: 'DELETE' }),
  likeDiscussion: (id: number) =>
    request<Discussion>(`/api/discussions/${id}/like`, { method: 'POST' }),
  replyDiscussion: (id: number, payload: { memberId: number; replyText: string }) =>
    request<Discussion>(`/api/discussions/${id}/replies`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getReadingActivity: () => request<ReadingActivity[]>('/api/reading-activity'),
  saveReadingActivity: (payload: {
    memberId: number;
    bookId: number;
    pagesRead: number;
    status: string;
    notes: string;
  }) =>
    request<ReadingActivity>('/api/reading-activity', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProjectFiles: () => request<{ relativePath: string; size: number }[]>('/api/project-files'),
  getProjectFile: (filePath: string) =>
    request<{ path: string; content: string }>(`/api/project-file?path=${encodeURIComponent(filePath)}`),
};
