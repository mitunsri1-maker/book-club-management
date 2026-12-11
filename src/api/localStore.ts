import { DiscussionLinkedList } from '../lib/DiscussionLinkedList';
import type {
  Book,
  DashboardPayload,
  Discussion,
  Meeting,
  Member,
  MemberRole,
  MembershipStatus,
  ReadingActivity,
  ReadingStatus,
} from '../types/bookverse';
import type { DiscussionResponse } from './client';

interface LocalMember extends Member {
  password: string;
}

interface LocalMeeting {
  meetingId: number;
  bookId: number;
  meetingTitle: string;
  meetingDate: string;
  meetingTime: string;
  location: string;
  description: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  attendees: { memberId: number; attended: boolean }[];
}

interface LocalDiscussion {
  discussionId: number;
  memberId: number;
  meetingId: number;
  topic: string;
  message: string;
  likesCount: number;
  createdAt: string;
  updatedAt?: string;
  replies: {
    replyId: number;
    memberId: number;
    replyText: string;
    createdAt: string;
  }[];
}

interface LocalActivity {
  activityId: number;
  memberId: number;
  bookId: number;
  pagesRead: number;
  status: ReadingStatus;
  notes: string;
  updatedAt: string;
}

interface LocalDB {
  counters: {
    member: number;
    book: number;
    meeting: number;
    discussion: number;
    reply: number;
    activity: number;
  };
  members: LocalMember[];
  books: Book[];
  meetings: LocalMeeting[];
  discussions: LocalDiscussion[];
  readingActivities: LocalActivity[];
}

const STORAGE_KEY = 'bookverse_local_db_v1';
const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ISBN_REGEX = /^(?:97[89][-\s]?)?[0-9]{1,5}[-\s]?[0-9]+[-\s]?[0-9]+[-\s]?[0-9Xx]$/;

function seedDB(): LocalDB {
  return {
    counters: { member: 5, book: 6, meeting: 4, discussion: 4, reply: 3, activity: 5 },
    members: [
      {
        memberId: 1,
        fullName: 'Elena Rostova',
        email: 'admin@bookverse.club',
        phone: '+1-415-555-0101',
        password: 'BookVerse2026!',
        role: 'ADMIN',
        membershipDate: '2025-09-01',
        membershipStatus: 'Active',
        bio: 'Club founder and literary curator. Drawn to architectural fiction and essays.',
      },
      {
        memberId: 2,
        fullName: 'Julian Vance',
        email: 'julian@bookverse.club',
        phone: '+1-415-555-0102',
        password: 'BookVerse2026!',
        role: 'MEMBER',
        membershipDate: '2025-09-14',
        membershipStatus: 'Active',
        bio: 'Maritime history enthusiast and evening salon host.',
      },
      {
        memberId: 3,
        fullName: 'Clara Lindqvist',
        email: 'clara@bookverse.club',
        phone: '+1-415-555-0103',
        password: 'BookVerse2026!',
        role: 'MEMBER',
        membershipDate: '2025-10-03',
        membershipStatus: 'Active',
        bio: 'Botanist and slow-reading advocate.',
      },
      {
        memberId: 4,
        fullName: 'Marcus Thorne',
        email: 'marcus@bookverse.club',
        phone: '+1-415-555-0104',
        password: 'BookVerse2026!',
        role: 'MEMBER',
        membershipDate: '2025-11-19',
        membershipStatus: 'Active',
        bio: 'Speculative fiction reader and amateur cartographer.',
      },
      {
        memberId: 5,
        fullName: 'Sora Takahashi',
        email: 'sora@bookverse.club',
        phone: '+1-415-555-0105',
        password: 'BookVerse2026!',
        role: 'MEMBER',
        membershipDate: '2026-01-08',
        membershipStatus: 'Active',
        bio: 'Classical pianist exploring modernist drama.',
      },
    ],
    books: [
      {
        bookId: 1,
        title: 'The Midnight Conservatory',
        author: 'Alistair Finch',
        genre: 'Literary Fiction',
        isbn: '978-0-14-312774-1',
        description:
          'An astronomer inherits a Victorian glasshouse where celestial charts bloom across frosted panes, forcing three estranged siblings to decipher their late father’s ledger.',
        publicationYear: 2024,
        coverImage: '/src/assets/images/cover_midnight_archive_1796975525568.jpg',
        readingStatus: 'Currently Reading',
        totalPages: 342,
        createdAt: '2026-11-01T10:00:00Z',
      },
      {
        bookId: 2,
        title: 'Echoes of Babel',
        author: 'Miriam Solis',
        genre: 'Philosophy',
        isbn: '978-0-38-554602-7',
        description:
          'A meditation on memory, stone libraries, and the architecture of forgotten languages across six subterranean archives.',
        publicationYear: 2023,
        coverImage: '/src/assets/images/cover_echoes_babel_1796975525835.jpg',
        readingStatus: 'Completed',
        totalPages: 296,
        createdAt: '2026-10-14T10:00:00Z',
      },
      {
        bookId: 3,
        title: 'The Salt Meridian',
        author: 'Henrik Lindholm',
        genre: 'Historical Fiction',
        isbn: '978-0-59-331819-5',
        description:
          'Two navigators chart an unmapped archipelago during the winter solstice of 1889 armed with a brass astrolabe and conflicting diaries.',
        publicationYear: 2025,
        coverImage: '/src/assets/images/cover_salt_meridian_1796975527382.jpg',
        readingStatus: 'Currently Reading',
        totalPages: 410,
        createdAt: '2026-11-12T10:00:00Z',
      },
      {
        bookId: 4,
        title: "A Botanist's Almanac",
        author: 'Claire Beaumont',
        genre: 'Essays & Nature',
        isbn: '978-0-80-215842-0',
        description:
          'Twelve seasonal dispatches on pressed ginkgo leaves, urban moss, and the quiet discipline of observational notebooks.',
        publicationYear: 2022,
        coverImage: '/src/assets/images/cover_botanist_almanac_1796975526253.jpg',
        readingStatus: 'Completed',
        totalPages: 224,
        createdAt: '2026-09-28T10:00:00Z',
      },
      {
        bookId: 5,
        title: 'Silent Cartography',
        author: 'Devon Aris',
        genre: 'Speculative Fiction',
        isbn: '978-1-25-082714-2',
        description:
          'Alpine surveyors discover a mountain range that shifts elevation whenever its peaks are spoken aloud.',
        publicationYear: 2025,
        coverImage: '/src/assets/images/cover_silent_cartography_1796975528605.jpg',
        readingStatus: 'Not Started',
        totalPages: 368,
        createdAt: '2026-12-01T10:00:00Z',
      },
      {
        bookId: 6,
        title: 'The Glass Symphony',
        author: 'Nadia Kovalenko',
        genre: 'Modernist Drama',
        isbn: '978-0-37-453891-0',
        description:
          'A conservatory quartet rehearses an unfinished score through one candlelit autumn in Prague.',
        publicationYear: 2021,
        coverImage: '/src/assets/images/cover_glass_symphony_1796975529461.jpg',
        readingStatus: 'Completed',
        totalPages: 254,
        createdAt: '2026-08-20T10:00:00Z',
      },
    ],
    meetings: [
      {
        meetingId: 1,
        bookId: 1,
        meetingTitle: 'Winter Solstice Conservatory Salon',
        meetingDate: '2026-12-18',
        meetingTime: '19:00',
        location: 'Atrium Reading Room & Zoom',
        description: 'Chapters 1–8 discussion: light motifs, glasshouse symbolism, and the astronomer’s ledger.',
        status: 'Upcoming',
        attendees: [
          { memberId: 1, attended: true },
          { memberId: 2, attended: false },
          { memberId: 3, attended: false },
          { memberId: 4, attended: false },
        ],
      },
      {
        meetingId: 2,
        bookId: 3,
        meetingTitle: 'Astrolabe & Horizon Roundtable',
        meetingDate: '2026-12-27',
        meetingTime: '18:30',
        location: 'Harbor House Library',
        description: 'Exploring maritime cartography and dual-perspective narration.',
        status: 'Upcoming',
        attendees: [
          { memberId: 1, attended: false },
          { memberId: 2, attended: false },
          { memberId: 5, attended: false },
        ],
      },
      {
        meetingId: 3,
        bookId: 5,
        meetingTitle: 'New Year Speculative Preview',
        meetingDate: '2027-01-09',
        meetingTime: '17:30',
        location: 'Virtual Literary Salon',
        description: 'Opening chapters read-along and map analysis for Silent Cartography.',
        status: 'Upcoming',
        attendees: [{ memberId: 4, attended: false }],
      },
      {
        meetingId: 4,
        bookId: 2,
        meetingTitle: 'Architecture of Babel Retrospective',
        meetingDate: '2026-11-22',
        meetingTime: '18:00',
        location: 'Mercantile Reading Room',
        description: "Closing reflections on Miriam Solis's architectural metaphors and memory.",
        status: 'Completed',
        attendees: [
          { memberId: 1, attended: true },
          { memberId: 2, attended: true },
          { memberId: 3, attended: true },
          { memberId: 4, attended: true },
        ],
      },
    ],
    discussions: [
      {
        discussionId: 1,
        memberId: 1,
        meetingId: 1,
        topic: 'Why the glasshouse serves as an unreliable sanctuary',
        message:
          'Finch frames the conservatory not as an escape from winter, but as a lens that magnifies every unspoken tension between the siblings.',
        likesCount: 7,
        createdAt: '2026-12-08T18:20:00Z',
        replies: [
          {
            replyId: 1,
            memberId: 2,
            replyText: 'Agreed—especially the scene where frost fractures the skylight right as the ledger is opened.',
            createdAt: '2026-12-08T19:05:00Z',
          },
          {
            replyId: 2,
            memberId: 5,
            replyText: 'It reminded me of chamber music where silence carries as much weight as the chords.',
            createdAt: '2026-12-09T09:12:00Z',
          },
        ],
      },
      {
        discussionId: 2,
        memberId: 3,
        meetingId: 1,
        topic: 'Botanical accuracy in Chapter Four',
        message:
          'Notice how the nocturnal jasmine blooms only when the observatory dome opens—an intentional parallel to memory surfacing in darkness.',
        likesCount: 5,
        createdAt: '2026-12-07T14:40:00Z',
        replies: [],
      },
      {
        discussionId: 3,
        memberId: 2,
        meetingId: 2,
        topic: 'Celestial navigation vs. intuition in Part I',
        message:
          'Lindholm contrasts brass astrolabes with oral seamanship. Which compass do you trust more as the fog settles in Chapter Six?',
        likesCount: 4,
        createdAt: '2026-12-06T20:15:00Z',
        replies: [],
      },
      {
        discussionId: 4,
        memberId: 4,
        meetingId: 4,
        topic: 'Borges echoes in Echoes of Babel',
        message:
          'The descending limestone stairwells unmistakably nod to The Library of Babel, yet Solis turns infinity into something deeply personal.',
        likesCount: 9,
        createdAt: '2026-11-23T11:30:00Z',
        replies: [
          {
            replyId: 3,
            memberId: 1,
            replyText: 'That shift from cosmic dread to intimate grief is what made Chapter Nine unforgettable.',
            createdAt: '2026-11-23T13:10:00Z',
          },
        ],
      },
    ],
    readingActivities: [
      {
        activityId: 1,
        memberId: 1,
        bookId: 1,
        pagesRead: 240,
        status: 'Currently Reading',
        notes: 'Annotated the conservatory sketches in Chapter 7.',
        updatedAt: '2026-12-10T16:15:00Z',
      },
      {
        activityId: 2,
        memberId: 2,
        bookId: 3,
        pagesRead: 315,
        status: 'Currently Reading',
        notes: 'Mapping the route along the 42nd parallel.',
        updatedAt: '2026-12-09T21:00:00Z',
      },
      {
        activityId: 3,
        memberId: 3,
        bookId: 4,
        pagesRead: 224,
        status: 'Completed',
        notes: 'Favorite essay: October Ginkgo.',
        updatedAt: '2026-12-04T11:45:00Z',
      },
      {
        activityId: 4,
        memberId: 4,
        bookId: 2,
        pagesRead: 296,
        status: 'Completed',
        notes: 'Re-read the final staircase epilogue twice.',
        updatedAt: '2026-11-24T09:30:00Z',
      },
      {
        activityId: 5,
        memberId: 5,
        bookId: 6,
        pagesRead: 254,
        status: 'Completed',
        notes: 'Notes prepared on the third movement motif.',
        updatedAt: '2026-11-18T18:00:00Z',
      },
    ],
  };
}

function getDB(): LocalDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as LocalDB;
  } catch {
    // ignore
  }
  const db = seedDB();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  return db;
}

function saveDB(db: LocalDB): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function sanitize(m: LocalMember): Member {
  const { password: _p, ...rest } = m;
  return rest;
}

function hydrateMeeting(db: LocalDB, m: LocalMeeting): Meeting {
  const book = db.books.find((b) => b.bookId === m.bookId);
  return {
    ...m,
    bookTitle: book ? book.title : 'Unknown Book',
    attendees: m.attendees.map((a) => {
      const mem = db.members.find((x) => x.memberId === a.memberId);
      return {
        memberId: a.memberId,
        fullName: mem ? mem.fullName : `Member #${a.memberId}`,
        email: mem ? mem.email : '',
        attended: a.attended,
      };
    }),
  };
}

function hydrateDiscussion(db: LocalDB, d: LocalDiscussion): Discussion {
  const author = db.members.find((m) => m.memberId === d.memberId);
  const meeting = db.meetings.find((mt) => mt.meetingId === d.meetingId);
  const book = meeting ? db.books.find((b) => b.bookId === meeting.bookId) : undefined;
  return {
    discussionId: d.discussionId,
    memberId: d.memberId,
    memberName: author ? author.fullName : `Member #${d.memberId}`,
    memberRole: author ? author.role : 'MEMBER',
    meetingId: d.meetingId,
    meetingTitle: meeting ? meeting.meetingTitle : 'General Salon',
    bookTitle: book ? book.title : 'Club Selection',
    topic: d.topic,
    message: d.message,
    likesCount: d.likesCount,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
    replies: d.replies.map((r) => {
      const rm = db.members.find((m) => m.memberId === r.memberId);
      return {
        replyId: r.replyId,
        discussionId: d.discussionId,
        memberId: r.memberId,
        memberName: rm ? rm.fullName : `Member #${r.memberId}`,
        replyText: r.replyText,
        createdAt: r.createdAt,
      };
    }),
  };
}

function buildLinkedList(db: LocalDB): DiscussionLinkedList {
  const list = new DiscussionLinkedList();
  for (const d of db.discussions) {
    list.insertAtEnd(hydrateDiscussion(db, d));
  }
  return list;
}

function hydrateActivity(db: LocalDB, a: LocalActivity): ReadingActivity {
  const mem = db.members.find((m) => m.memberId === a.memberId);
  const book = db.books.find((b) => b.bookId === a.bookId);
  return {
    activityId: a.activityId,
    memberId: a.memberId,
    memberName: mem ? mem.fullName : `Member #${a.memberId}`,
    bookId: a.bookId,
    bookTitle: book ? book.title : 'Unknown Book',
    bookAuthor: book ? book.author : '',
    pagesRead: a.pagesRead,
    totalPages: book ? book.totalPages : 300,
    status: a.status,
    notes: a.notes,
    updatedAt: a.updatedAt,
  };
}

export const localStore = {
  login(email: string, password: string): { member: Member } {
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (!password) throw new Error('Password is required.');
    const db = getDB();
    const member = db.members.find((m) => m.email.toLowerCase() === cleanEmail);
    if (!member) throw new Error('No BookVerse account found with that email.');
    if (member.membershipStatus !== 'Active') {
      throw new Error(`Membership is currently ${member.membershipStatus}.`);
    }
    if (member.password !== password) throw new Error('Incorrect password.');
    return { member: sanitize(member) };
  },

  register(payload: { fullName: string; email: string; phone: string; password: string }): { member: Member } {
    if (!payload.fullName.trim()) throw new Error('Full name is required.');
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (payload.password.length < 6) throw new Error('Password must be at least 6 characters.');
    const db = getDB();
    if (db.members.some((m) => m.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const created: LocalMember = {
      memberId: ++db.counters.member,
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      phone: payload.phone.trim(),
      password: payload.password,
      role: 'MEMBER',
      membershipDate: new Date().toISOString().slice(0, 10),
      membershipStatus: 'Active',
      bio: 'Joined the BookVerse reading salon.',
    };
    db.members.unshift(created);
    saveDB(db);
    return { member: sanitize(created) };
  },

  changePassword(payload: { memberId: number; currentPassword: string; newPassword: string }): { ok: boolean } {
    if (payload.newPassword.length < 6) throw new Error('New password must be at least 6 characters.');
    const db = getDB();
    const mem = db.members.find((m) => m.memberId === payload.memberId);
    if (!mem) throw new Error('Member not found.');
    if (mem.password !== payload.currentPassword) throw new Error('Current password is incorrect.');
    mem.password = payload.newPassword;
    saveDB(db);
    return { ok: true };
  },

  getDashboard(): DashboardPayload {
    const db = getDB();
    const list = buildLinkedList(db);
    const hydratedMeetings = db.meetings.map((m) => hydrateMeeting(db, m));
    const featuredBook = db.books.find((b) => b.readingStatus === 'Currently Reading') ?? db.books[0] ?? null;

    const genreMap = new Map<string, number>();
    for (const b of db.books) genreMap.set(b.genre, (genreMap.get(b.genre) ?? 0) + 1);

    const mostActiveMembers = db.members
      .filter((m) => m.membershipStatus === 'Active')
      .map((m) => {
        const disc = db.discussions.filter((d) => d.memberId === m.memberId).length;
        const rep = db.discussions.reduce(
          (acc, d) => acc + d.replies.filter((r) => r.memberId === m.memberId).length,
          0
        );
        const att = db.meetings.filter((mt) =>
          mt.attendees.some((a) => a.memberId === m.memberId && a.attended)
        ).length;
        return {
          memberId: m.memberId,
          fullName: m.fullName,
          role: m.role,
          score: disc * 3 + rep * 2 + att * 2,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return {
      summary: {
        totalMembers: db.members.length,
        activeMembers: db.members.filter((m) => m.membershipStatus === 'Active').length,
        totalBooks: db.books.length,
        upcomingMeetings: db.meetings.filter((m) => m.status === 'Upcoming').length,
        totalDiscussions: list.size(),
      },
      featuredBook,
      recentBooks: db.books.slice(0, 4),
      upcomingMeetings: hydratedMeetings.filter((m) => m.status === 'Upcoming').slice(0, 4),
      recentDiscussions: list.toArray().slice(0, 4),
      mostActiveMembers,
      genreCounts: Array.from(genreMap.entries()).map(([genre, count]) => ({ genre, count })),
      recentActivity: db.readingActivities.slice(0, 5).map((a) => hydrateActivity(db, a)),
    };
  },

  getMembers(): Member[] {
    return getDB().members.map(sanitize);
  },

  getMemberDetails(id: number) {
    const db = getDB();
    const member = db.members.find((m) => m.memberId === id);
    if (!member) throw new Error('Member not found.');
    return {
      member: sanitize(member),
      readingHistory: db.readingActivities.filter((a) => a.memberId === id).map((a) => hydrateActivity(db, a)),
      meetingsAttended: db.meetings
        .filter((mt) => mt.attendees.some((a) => a.memberId === id && a.attended))
        .map((mt) => hydrateMeeting(db, mt)),
      discussionCount: db.discussions.filter((d) => d.memberId === id).length,
    };
  },

  createMember(payload: Record<string, unknown>): Member {
    const fullName = String(payload.fullName ?? '').trim();
    const email = String(payload.email ?? '').trim().toLowerCase();
    const password = String(payload.password ?? '');
    if (!fullName) throw new Error('Full name is required.');
    if (!EMAIL_REGEX.test(email)) throw new Error('Invalid email address format.');
    if (password.length < 6) throw new Error('Password must be at least 6 characters.');
    const db = getDB();
    if (db.members.some((m) => m.email.toLowerCase() === email)) {
      throw new Error(`Duplicate email detected: ${email}`);
    }
    const created: LocalMember = {
      memberId: ++db.counters.member,
      fullName,
      email,
      phone: String(payload.phone ?? '').trim(),
      password,
      role: (payload.role === 'ADMIN' ? 'ADMIN' : 'MEMBER') as MemberRole,
      membershipDate: String(payload.membershipDate || new Date().toISOString().slice(0, 10)),
      membershipStatus: (payload.membershipStatus || 'Active') as MembershipStatus,
      bio: String(payload.bio ?? '').trim(),
    };
    db.members.unshift(created);
    saveDB(db);
    return sanitize(created);
  },

  updateMember(id: number, payload: Record<string, unknown>): Member {
    const db = getDB();
    const mem = db.members.find((m) => m.memberId === id);
    if (!mem) throw new Error('Member not found.');
    const email = String(payload.email ?? mem.email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(email)) throw new Error('Invalid email address format.');
    if (db.members.some((m) => m.memberId !== id && m.email.toLowerCase() === email)) {
      throw new Error(`Duplicate email detected: ${email}`);
    }
    mem.fullName = String(payload.fullName ?? mem.fullName).trim();
    mem.email = email;
    if (payload.phone !== undefined) mem.phone = String(payload.phone).trim();
    if (payload.role) mem.role = payload.role === 'ADMIN' ? 'ADMIN' : 'MEMBER';
    if (payload.membershipDate) mem.membershipDate = String(payload.membershipDate);
    if (payload.membershipStatus) mem.membershipStatus = payload.membershipStatus as MembershipStatus;
    if (payload.bio !== undefined) mem.bio = String(payload.bio).trim();
    saveDB(db);
    return sanitize(mem);
  },

  deleteMember(id: number): { ok: boolean } {
    const db = getDB();
    db.members = db.members.filter((m) => m.memberId !== id);
    db.discussions = db.discussions.filter((d) => d.memberId !== id);
    db.readingActivities = db.readingActivities.filter((a) => a.memberId !== id);
    for (const mt of db.meetings) mt.attendees = mt.attendees.filter((a) => a.memberId !== id);
    saveDB(db);
    return { ok: true };
  },

  getBooks(): Book[] {
    return getDB().books;
  },

  createBook(payload: Record<string, unknown>): Book {
    const title = String(payload.title ?? '').trim();
    const author = String(payload.author ?? '').trim();
    const genre = String(payload.genre ?? '').trim();
    const isbn = String(payload.isbn ?? '').trim();
    if (!title || !author || !genre || !isbn) throw new Error('Title, author, genre, and ISBN are required.');
    if (!ISBN_REGEX.test(isbn)) throw new Error('Invalid ISBN format.');
    const db = getDB();
    if (db.books.some((b) => b.isbn.toLowerCase() === isbn.toLowerCase())) {
      throw new Error(`Duplicate ISBN detected: ${isbn}`);
    }
    const book: Book = {
      bookId: ++db.counters.book,
      title,
      author,
      genre,
      isbn,
      description: String(payload.description ?? '').trim(),
      publicationYear: Number(payload.publicationYear) || 2025,
      coverImage: String(payload.coverImage ?? '').trim(),
      readingStatus: (payload.readingStatus || 'Not Started') as ReadingStatus,
      totalPages: Number(payload.totalPages) > 0 ? Number(payload.totalPages) : 280,
      createdAt: new Date().toISOString(),
    };
    db.books.unshift(book);
    saveDB(db);
    return book;
  },

  updateBook(id: number, payload: Record<string, unknown>): Book {
    const db = getDB();
    const book = db.books.find((b) => b.bookId === id);
    if (!book) throw new Error('Book not found.');
    const isbn = String(payload.isbn ?? book.isbn).trim();
    if (!ISBN_REGEX.test(isbn)) throw new Error('Invalid ISBN format.');
    if (db.books.some((b) => b.bookId !== id && b.isbn.toLowerCase() === isbn.toLowerCase())) {
      throw new Error(`Duplicate ISBN detected: ${isbn}`);
    }
    book.title = String(payload.title ?? book.title).trim();
    book.author = String(payload.author ?? book.author).trim();
    book.genre = String(payload.genre ?? book.genre).trim();
    book.isbn = isbn;
    if (payload.description !== undefined) book.description = String(payload.description).trim();
    if (payload.publicationYear) book.publicationYear = Number(payload.publicationYear);
    if (payload.coverImage !== undefined) book.coverImage = String(payload.coverImage).trim();
    if (payload.readingStatus) book.readingStatus = payload.readingStatus as ReadingStatus;
    if (payload.totalPages) book.totalPages = Number(payload.totalPages);
    saveDB(db);
    return book;
  },

  deleteBook(id: number): { ok: boolean } {
    const db = getDB();
    db.books = db.books.filter((b) => b.bookId !== id);
    const removedMeetings = new Set(db.meetings.filter((m) => m.bookId === id).map((m) => m.meetingId));
    db.meetings = db.meetings.filter((m) => m.bookId !== id);
    db.discussions = db.discussions.filter((d) => !removedMeetings.has(d.meetingId));
    db.readingActivities = db.readingActivities.filter((a) => a.bookId !== id);
    saveDB(db);
    return { ok: true };
  },

  getMeetings(): Meeting[] {
    const db = getDB();
    return db.meetings.map((m) => hydrateMeeting(db, m));
  },

  createMeeting(payload: Record<string, unknown>): Meeting {
    const db = getDB();
    const meeting: LocalMeeting = {
      meetingId: ++db.counters.meeting,
      bookId: Number(payload.bookId),
      meetingTitle: String(payload.meetingTitle ?? '').trim(),
      meetingDate: String(payload.meetingDate ?? ''),
      meetingTime: String(payload.meetingTime ?? ''),
      location: String(payload.location ?? '').trim(),
      description: String(payload.description ?? '').trim(),
      status: (payload.status || 'Upcoming') as 'Upcoming' | 'Completed' | 'Cancelled',
      attendees: [],
    };
    db.meetings.push(meeting);
    saveDB(db);
    return hydrateMeeting(db, meeting);
  },

  updateMeeting(id: number, payload: Record<string, unknown>): Meeting {
    const db = getDB();
    const m = db.meetings.find((x) => x.meetingId === id);
    if (!m) throw new Error('Meeting not found.');
    if (payload.bookId) m.bookId = Number(payload.bookId);
    if (payload.meetingTitle) m.meetingTitle = String(payload.meetingTitle).trim();
    if (payload.meetingDate) m.meetingDate = String(payload.meetingDate);
    if (payload.meetingTime) m.meetingTime = String(payload.meetingTime);
    if (payload.location) m.location = String(payload.location).trim();
    if (payload.description !== undefined) m.description = String(payload.description).trim();
    if (payload.status) m.status = payload.status as 'Upcoming' | 'Completed' | 'Cancelled';
    saveDB(db);
    return hydrateMeeting(db, m);
  },

  deleteMeeting(id: number): { ok: boolean } {
    const db = getDB();
    db.meetings = db.meetings.filter((m) => m.meetingId !== id);
    db.discussions = db.discussions.filter((d) => d.meetingId !== id);
    saveDB(db);
    return { ok: true };
  },

  registerForMeeting(meetingId: number, memberId: number): Meeting {
    const db = getDB();
    const m = db.meetings.find((x) => x.meetingId === meetingId);
    if (!m) throw new Error('Meeting not found.');
    if (!m.attendees.some((a) => a.memberId === memberId)) {
      m.attendees.push({ memberId, attended: false });
      saveDB(db);
    }
    return hydrateMeeting(db, m);
  },

  markAttendance(meetingId: number, memberId: number, attended: boolean): Meeting {
    const db = getDB();
    const m = db.meetings.find((x) => x.meetingId === meetingId);
    if (!m) throw new Error('Meeting not found.');
    const att = m.attendees.find((a) => a.memberId === memberId);
    if (att) {
      att.attended = attended;
      saveDB(db);
    }
    return hydrateMeeting(db, m);
  },

  getDiscussions(q = ''): DiscussionResponse {
    const db = getDB();
    const list = buildLinkedList(db);
    const filtered = q ? list.searchDiscussion(q) : list;
    return {
      items: filtered.toArray(),
      linkedListChain: filtered.displayDiscussions(),
      nodes: filtered.getNodesSnapshot(),
      totalNodes: list.size(),
    };
  },

  createDiscussion(payload: {
    memberId: number;
    meetingId: number;
    topic: string;
    message: string;
    insertAtBeginning: boolean;
  }) {
    const db = getDB();
    const list = buildLinkedList(db);
    const item: LocalDiscussion = {
      discussionId: ++db.counters.discussion,
      memberId: payload.memberId,
      meetingId: payload.meetingId,
      topic: payload.topic.trim(),
      message: payload.message.trim(),
      likesCount: 0,
      createdAt: new Date().toISOString(),
      replies: [],
    };
    const hydrated = hydrateDiscussion(db, item);
    if (payload.insertAtBeginning) {
      list.insertAtBeginning(hydrated);
      db.discussions.unshift(item);
    } else {
      list.insertAtEnd(hydrated);
      db.discussions.push(item);
    }
    saveDB(db);
    return { discussion: hydrated, linkedListChain: list.displayDiscussions() };
  },

  updateDiscussion(id: number, payload: { topic: string; message: string }): Discussion {
    const db = getDB();
    const d = db.discussions.find((x) => x.discussionId === id);
    if (!d) throw new Error('Discussion not found.');
    d.topic = payload.topic.trim();
    d.message = payload.message.trim();
    d.updatedAt = new Date().toISOString();
    saveDB(db);
    return hydrateDiscussion(db, d);
  },

  deleteDiscussion(id: number): { ok: boolean } {
    const db = getDB();
    const list = buildLinkedList(db);
    list.deleteDiscussion(id);
    db.discussions = db.discussions.filter((d) => d.discussionId !== id);
    saveDB(db);
    return { ok: true };
  },

  likeDiscussion(id: number): Discussion {
    const db = getDB();
    const d = db.discussions.find((x) => x.discussionId === id);
    if (!d) throw new Error('Discussion not found.');
    d.likesCount += 1;
    saveDB(db);
    return hydrateDiscussion(db, d);
  },

  replyDiscussion(id: number, payload: { memberId: number; replyText: string }): Discussion {
    const db = getDB();
    const d = db.discussions.find((x) => x.discussionId === id);
    if (!d) throw new Error('Discussion not found.');
    d.replies.push({
      replyId: ++db.counters.reply,
      memberId: payload.memberId,
      replyText: payload.replyText.trim(),
      createdAt: new Date().toISOString(),
    });
    saveDB(db);
    return hydrateDiscussion(db, d);
  },

  getReadingActivity(): ReadingActivity[] {
    const db = getDB();
    return db.readingActivities.map((a) => hydrateActivity(db, a));
  },

  saveReadingActivity(payload: {
    memberId: number;
    bookId: number;
    pagesRead: number;
    status: string;
    notes: string;
  }): ReadingActivity {
    const db = getDB();
    const book = db.books.find((b) => b.bookId === payload.bookId);
    if (!book) throw new Error('Book not found.');
    if (payload.pagesRead < 0 || payload.pagesRead > book.totalPages) {
      throw new Error(`Pages read must be between 0 and ${book.totalPages}.`);
    }
    const existing = db.readingActivities.find(
      (a) => a.memberId === payload.memberId && a.bookId === payload.bookId
    );
    if (existing) {
      existing.pagesRead = payload.pagesRead;
      existing.status = payload.status as ReadingStatus;
      existing.notes = payload.notes.trim();
      existing.updatedAt = new Date().toISOString();
      saveDB(db);
      return hydrateActivity(db, existing);
    }
    const created: LocalActivity = {
      activityId: ++db.counters.activity,
      memberId: payload.memberId,
      bookId: payload.bookId,
      pagesRead: payload.pagesRead,
      status: payload.status as ReadingStatus,
      notes: payload.notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    db.readingActivities.unshift(created);
    saveDB(db);
    return hydrateActivity(db, created);
  },

  exportCsv(): string {
    const db = getDB();
    return [
      'BookVerse Community Analytics Report',
      `Total Members,${db.members.length}`,
      `Active Members,${db.members.filter((m) => m.membershipStatus === 'Active').length}`,
      `Total Books,${db.books.length}`,
      `Upcoming Meetings,${db.meetings.filter((m) => m.status === 'Upcoming').length}`,
      `Total Discussions,${db.discussions.length}`,
      '',
      'Book ID,Title,Author,Genre,ISBN,Year,Status',
      ...db.books.map(
        (b) =>
          `${b.bookId},"${b.title.replace(/"/g, '""')}","${b.author.replace(/"/g, '""')}","${b.genre}","${b.isbn}",${b.publicationYear},"${b.readingStatus}"`
      ),
    ].join('\n');
  },
};
