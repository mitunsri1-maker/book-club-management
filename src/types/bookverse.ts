export type MemberRole = 'ADMIN' | 'MEMBER';
export type MembershipStatus = 'Active' | 'Inactive' | 'Suspended';
export type ReadingStatus = 'Not Started' | 'Currently Reading' | 'Completed';
export type MeetingStatus = 'Upcoming' | 'Completed' | 'Cancelled';

export interface Member {
  memberId: number;
  fullName: string;
  email: string;
  phone: string;
  role: MemberRole;
  membershipDate: string;
  membershipStatus: MembershipStatus;
  bio: string;
}

export interface Book {
  bookId: number;
  title: string;
  author: string;
  genre: string;
  isbn: string;
  description: string;
  publicationYear: number;
  coverImage: string;
  readingStatus: ReadingStatus;
  totalPages: number;
  createdAt: string;
}

export interface MeetingAttendee {
  memberId: number;
  fullName: string;
  email: string;
  attended: boolean;
}

export interface Meeting {
  meetingId: number;
  bookId: number;
  bookTitle: string;
  meetingTitle: string;
  meetingDate: string;
  meetingTime: string;
  location: string;
  description: string;
  status: MeetingStatus;
  attendees: MeetingAttendee[];
}

export interface DiscussionReply {
  replyId: number;
  discussionId: number;
  memberId: number;
  memberName: string;
  replyText: string;
  createdAt: string;
}

export interface Discussion {
  discussionId: number;
  memberId: number;
  memberName: string;
  memberRole: MemberRole;
  meetingId: number;
  meetingTitle: string;
  bookTitle: string;
  topic: string;
  message: string;
  likesCount: number;
  createdAt: string;
  updatedAt?: string;
  replies: DiscussionReply[];
}

export interface ReadingActivity {
  activityId: number;
  memberId: number;
  memberName: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  pagesRead: number;
  totalPages: number;
  status: ReadingStatus;
  notes: string;
  updatedAt: string;
}

export interface DashboardPayload {
  summary: {
    totalMembers: number;
    activeMembers: number;
    totalBooks: number;
    upcomingMeetings: number;
    totalDiscussions: number;
  };
  featuredBook: Book | null;
  recentBooks: Book[];
  upcomingMeetings: Meeting[];
  recentDiscussions: Discussion[];
  mostActiveMembers: { memberId: number; fullName: string; role: MemberRole; score: number }[];
  genreCounts: { genre: string; count: number }[];
  recentActivity: ReadingActivity[];
}
