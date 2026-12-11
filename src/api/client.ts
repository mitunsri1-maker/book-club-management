import { localStore } from './localStore';
import type {
  Book,
  DashboardPayload,
  Discussion,
  Meeting,
  Member,
  ReadingActivity,
} from '../types/bookverse';

class FallbackSignal extends Error {}

async function request<T>(url: string, options: RequestInit | undefined, fallback: () => T): Promise<T> {
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (res.status === 404 || res.status === 405 || res.status >= 502) {
      throw new FallbackSignal();
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new FallbackSignal();
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    if (err instanceof FallbackSignal || err instanceof TypeError) {
      return fallback();
    }
    throw err;
  }
}

export interface DiscussionResponse {
  items: Discussion[];
  linkedListChain: string;
  nodes: { index: number; discussionId: number; topic: string; author: string; nextId: number | null }[];
  totalNodes: number;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ member: Member }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
      () => localStore.login(email, password)
    ),

  register: (payload: { fullName: string; email: string; phone: string; password: string }) =>
    request<{ member: Member }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.register(payload)
    ),

  changePassword: (payload: { memberId: number; currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>(
      '/api/auth/change-password',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.changePassword(payload)
    ),

  getDashboard: () => request<DashboardPayload>('/api/dashboard', undefined, () => localStore.getDashboard()),

  getMembers: () => request<Member[]>('/api/members', undefined, () => localStore.getMembers()),

  getMemberDetails: (id: number) =>
    request<{
      member: Member;
      readingHistory: ReadingActivity[];
      meetingsAttended: Meeting[];
      discussionCount: number;
    }>(`/api/members/${id}/details`, undefined, () => localStore.getMemberDetails(id)),

  createMember: (payload: Record<string, unknown>) =>
    request<Member>(
      '/api/members',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.createMember(payload)
    ),

  updateMember: (id: number, payload: Record<string, unknown>) =>
    request<Member>(
      `/api/members/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => localStore.updateMember(id, payload)
    ),

  deleteMember: (id: number) =>
    request<{ ok: boolean }>(
      `/api/members/${id}`,
      { method: 'DELETE' },
      () => localStore.deleteMember(id)
    ),

  getBooks: () => request<Book[]>('/api/books', undefined, () => localStore.getBooks()),

  createBook: (payload: Record<string, unknown>) =>
    request<Book>(
      '/api/books',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.createBook(payload)
    ),

  updateBook: (id: number, payload: Record<string, unknown>) =>
    request<Book>(
      `/api/books/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => localStore.updateBook(id, payload)
    ),

  deleteBook: (id: number) =>
    request<{ ok: boolean }>(
      `/api/books/${id}`,
      { method: 'DELETE' },
      () => localStore.deleteBook(id)
    ),

  getMeetings: () => request<Meeting[]>('/api/meetings', undefined, () => localStore.getMeetings()),

  createMeeting: (payload: Record<string, unknown>) =>
    request<Meeting>(
      '/api/meetings',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.createMeeting(payload)
    ),

  updateMeeting: (id: number, payload: Record<string, unknown>) =>
    request<Meeting>(
      `/api/meetings/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => localStore.updateMeeting(id, payload)
    ),

  deleteMeeting: (id: number) =>
    request<{ ok: boolean }>(
      `/api/meetings/${id}`,
      { method: 'DELETE' },
      () => localStore.deleteMeeting(id)
    ),

  registerForMeeting: (meetingId: number, memberId: number) =>
    request<Meeting>(
      `/api/meetings/${meetingId}/register`,
      { method: 'POST', body: JSON.stringify({ memberId }) },
      () => localStore.registerForMeeting(meetingId, memberId)
    ),

  markAttendance: (meetingId: number, memberId: number, attended: boolean) =>
    request<Meeting>(
      `/api/meetings/${meetingId}/attendance`,
      { method: 'POST', body: JSON.stringify({ memberId, attended }) },
      () => localStore.markAttendance(meetingId, memberId, attended)
    ),

  getDiscussions: (q = '') =>
    request<DiscussionResponse>(
      `/api/discussions${q ? `?q=${encodeURIComponent(q)}` : ''}`,
      undefined,
      () => localStore.getDiscussions(q)
    ),

  createDiscussion: (payload: {
    memberId: number;
    meetingId: number;
    topic: string;
    message: string;
    insertAtBeginning: boolean;
  }) =>
    request<{ discussion: Discussion; linkedListChain: string }>(
      '/api/discussions',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.createDiscussion(payload)
    ),

  updateDiscussion: (id: number, payload: { topic: string; message: string }) =>
    request<Discussion>(
      `/api/discussions/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => localStore.updateDiscussion(id, payload)
    ),

  deleteDiscussion: (id: number) =>
    request<{ ok: boolean }>(
      `/api/discussions/${id}`,
      { method: 'DELETE' },
      () => localStore.deleteDiscussion(id)
    ),

  likeDiscussion: (id: number) =>
    request<Discussion>(
      `/api/discussions/${id}/like`,
      { method: 'POST' },
      () => localStore.likeDiscussion(id)
    ),

  replyDiscussion: (id: number, payload: { memberId: number; replyText: string }) =>
    request<Discussion>(
      `/api/discussions/${id}/replies`,
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.replyDiscussion(id, payload)
    ),

  getReadingActivity: () =>
    request<ReadingActivity[]>('/api/reading-activity', undefined, () => localStore.getReadingActivity()),

  saveReadingActivity: (payload: {
    memberId: number;
    bookId: number;
    pagesRead: number;
    status: string;
    notes: string;
  }) =>
    request<ReadingActivity>(
      '/api/reading-activity',
      { method: 'POST', body: JSON.stringify(payload) },
      () => localStore.saveReadingActivity(payload)
    ),

  getProjectFiles: async (): Promise<{ relativePath: string; size: number }[]> => {
    try {
      const res = await fetch('/api/project-files');
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        return (await res.json()) as { relativePath: string; size: number }[];
      }
    } catch {
      // fall through to bundled Vite raw glob
    }
    return Object.keys(bundledJavaFiles)
      .map((k) => ({
        relativePath: k.replace(/^\/BookVerse\//, ''),
        size: bundledJavaFiles[k].length,
      }))
      .sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  },

  getProjectFile: async (filePath: string): Promise<{ path: string; content: string }> => {
    try {
      const res = await fetch(`/api/project-file?path=${encodeURIComponent(filePath)}`);
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        return (await res.json()) as { path: string; content: string };
      }
    } catch {
      // fall through
    }
    const key = `/BookVerse/${filePath}`;
    if (bundledJavaFiles[key] !== undefined) {
      return { path: filePath, content: bundledJavaFiles[key] };
    }
    throw new Error('Source file not found.');
  },
};

const bundledJavaFiles = import.meta.glob('/BookVerse/**/*.{java,fxml,css,sql,xml,md}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export { bundledJavaFiles };
