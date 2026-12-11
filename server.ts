import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { DiscussionLinkedList } from './src/lib/DiscussionLinkedList.ts';
import type {
  Book,
  Discussion,
  Meeting,
  Member,
  ReadingActivity,
} from './src/types/bookverse.ts';

interface StoredMember extends Member {
  passwordHash: string;
}

interface StoredMeeting {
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

interface StoredDiscussion {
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

interface StoredReadingActivity {
  activityId: number;
  memberId: number;
  bookId: number;
  pagesRead: number;
  status: 'Not Started' | 'Currently Reading' | 'Completed';
  notes: string;
  updatedAt: string;
}

interface BookVerseStore {
  counters: {
    member: number;
    book: number;
    meeting: number;
    discussion: number;
    reply: number;
    activity: number;
  };
  members: StoredMember[];
  books: Book[];
  meetings: StoredMeeting[];
  discussions: StoredDiscussion[];
  readingActivities: StoredReadingActivity[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'bookverse-store.json');
const JAVA_ROOT = path.resolve(process.cwd(), 'BookVerse');

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(keyBuf, derived);
}

function createInitialStore(): BookVerseStore {
  const defaultHash = hashPassword('BookVerse2026!');
  return {
    counters: {
      member: 5,
      book: 6,
      meeting: 4,
      discussion: 4,
      reply: 3,
      activity: 5,
    },
    members: [
      {
        memberId: 1,
        fullName: 'Elena Rostova',
        email: 'admin@bookverse.club',
        phone: '+1-415-555-0101',
        passwordHash: defaultHash,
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
        passwordHash: defaultHash,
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
        passwordHash: defaultHash,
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
        passwordHash: defaultHash,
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
        passwordHash: defaultHash,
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

function loadStore(): BookVerseStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as BookVerseStore;
}

function saveStore(store: BookVerseStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

function sanitizeMember(m: StoredMember): Member {
  const { passwordHash: _ignored, ...rest } = m;
  return rest;
}

function hydrateMeeting(store: BookVerseStore, m: StoredMeeting): Meeting {
  const book = store.books.find((b) => b.bookId === m.bookId);
  return {
    meetingId: m.meetingId,
    bookId: m.bookId,
    bookTitle: book ? book.title : 'Unknown Book',
    meetingTitle: m.meetingTitle,
    meetingDate: m.meetingDate,
    meetingTime: m.meetingTime,
    location: m.location,
    description: m.description,
    status: m.status,
    attendees: m.attendees.map((a) => {
      const mem = store.members.find((x) => x.memberId === a.memberId);
      return {
        memberId: a.memberId,
        fullName: mem ? mem.fullName : `Member #${a.memberId}`,
        email: mem ? mem.email : '',
        attended: a.attended,
      };
    }),
  };
}

function hydrateDiscussion(store: BookVerseStore, d: StoredDiscussion): Discussion {
  const author = store.members.find((m) => m.memberId === d.memberId);
  const meeting = store.meetings.find((mt) => mt.meetingId === d.meetingId);
  const book = meeting ? store.books.find((b) => b.bookId === meeting.bookId) : undefined;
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
      const rm = store.members.find((m) => m.memberId === r.memberId);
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

function buildDiscussionLinkedList(store: BookVerseStore): DiscussionLinkedList {
  const list = new DiscussionLinkedList();
  for (const d of store.discussions) {
    list.insertAtEnd(hydrateDiscussion(store, d));
  }
  return list;
}

function hydrateActivity(store: BookVerseStore, a: StoredReadingActivity): ReadingActivity {
  const mem = store.members.find((m) => m.memberId === a.memberId);
  const book = store.books.find((b) => b.bookId === a.bookId);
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

function collectJavaProjectFiles(dir: string, base = JAVA_ROOT): { relativePath: string; size: number }[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: { relativePath: string; size: number }[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectJavaProjectFiles(full, base));
    } else {
      const stat = fs.statSync(full);
      files.push({
        relativePath: path.relative(base, full).replace(/\\/g, '/'),
        size: stat.size,
      });
    }
  }
  return files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ISBN_REGEX = /^(?:97[89][-\s]?)?[0-9]{1,5}[-\s]?[0-9]+[-\s]?[0-9]+[-\s]?[0-9Xx]$/;

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- AUTH ---
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password) {
      return res.status(400).json({ error: 'Password is required.' });
    }
    const store = loadStore();
    const member = store.members.find((m) => m.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!member) {
      return res.status(401).json({ error: 'No BookVerse account found with that email.' });
    }
    if (member.membershipStatus !== 'Active') {
      return res.status(403).json({ error: `Membership is currently ${member.membershipStatus}.` });
    }
    if (!verifyPassword(String(password), member.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    return res.json({ member: sanitizeMember(member) });
  });

  app.post('/api/auth/register', (req, res) => {
    const { fullName, email, phone, password } = req.body ?? {};
    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    const store = loadStore();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (store.members.some((m) => m.email.toLowerCase() === normalizedEmail)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const newMember: StoredMember = {
      memberId: ++store.counters.member,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : '',
      passwordHash: hashPassword(String(password)),
      role: 'MEMBER',
      membershipDate: new Date().toISOString().slice(0, 10),
      membershipStatus: 'Active',
      bio: 'Joined the BookVerse reading salon.',
    };
    store.members.unshift(newMember);
    saveStore(store);
    return res.status(201).json({ member: sanitizeMember(newMember) });
  });

  app.post('/api/auth/change-password', (req, res) => {
    const { memberId, currentPassword, newPassword } = req.body ?? {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const store = loadStore();
    const member = store.members.find((m) => m.memberId === Number(memberId));
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    if (!verifyPassword(String(currentPassword ?? ''), member.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    member.passwordHash = hashPassword(String(newPassword));
    saveStore(store);
    return res.json({ ok: true });
  });

  // --- DASHBOARD ---
  app.get('/api/dashboard', (_req, res) => {
    const store = loadStore();
    const list = buildDiscussionLinkedList(store);
    const hydratedMeetings = store.meetings.map((m) => hydrateMeeting(store, m));
    const featuredBook =
      store.books.find((b) => b.readingStatus === 'Currently Reading') ?? store.books[0] ?? null;

    const genreMap = new Map<string, number>();
    for (const b of store.books) {
      genreMap.set(b.genre, (genreMap.get(b.genre) ?? 0) + 1);
    }

    const mostActiveMembers = store.members
      .filter((m) => m.membershipStatus === 'Active')
      .map((m) => {
        const discCount = store.discussions.filter((d) => d.memberId === m.memberId).length;
        const replyCount = store.discussions.reduce(
          (acc, d) => acc + d.replies.filter((r) => r.memberId === m.memberId).length,
          0
        );
        const attendCount = store.meetings.filter((mt) =>
          mt.attendees.some((a) => a.memberId === m.memberId && a.attended)
        ).length;
        return {
          memberId: m.memberId,
          fullName: m.fullName,
          role: m.role,
          score: discCount * 3 + replyCount * 2 + attendCount * 2,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    res.json({
      summary: {
        totalMembers: store.members.length,
        activeMembers: store.members.filter((m) => m.membershipStatus === 'Active').length,
        totalBooks: store.books.length,
        upcomingMeetings: store.meetings.filter((m) => m.status === 'Upcoming').length,
        totalDiscussions: list.size(),
      },
      featuredBook,
      recentBooks: store.books.slice(0, 4),
      upcomingMeetings: hydratedMeetings.filter((m) => m.status === 'Upcoming').slice(0, 4),
      recentDiscussions: list.toArray().slice(0, 4),
      mostActiveMembers,
      genreCounts: Array.from(genreMap.entries()).map(([genre, count]) => ({ genre, count })),
      recentActivity: store.readingActivities.slice(0, 5).map((a) => hydrateActivity(store, a)),
    });
  });

  // --- MEMBERS ---
  app.get('/api/members', (_req, res) => {
    const store = loadStore();
    res.json(store.members.map(sanitizeMember));
  });

  app.get('/api/members/:id/details', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const member = store.members.find((m) => m.memberId === id);
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    const history = store.readingActivities.filter((a) => a.memberId === id).map((a) => hydrateActivity(store, a));
    const meetingsAttended = store.meetings
      .filter((mt) => mt.attendees.some((a) => a.memberId === id && a.attended))
      .map((mt) => hydrateMeeting(store, mt));
    const discussionCount = store.discussions.filter((d) => d.memberId === id).length;
    res.json({
      member: sanitizeMember(member),
      readingHistory: history,
      meetingsAttended,
      discussionCount,
    });
  });

  app.post('/api/members', (req, res) => {
    const { fullName, email, phone, password, role, membershipDate, membershipStatus, bio } = req.body ?? {};
    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ error: 'Invalid email address format.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    const store = loadStore();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (store.members.some((m) => m.email.toLowerCase() === normalizedEmail)) {
      return res.status(409).json({ error: `Duplicate email detected: ${normalizedEmail}` });
    }
    const member: StoredMember = {
      memberId: ++store.counters.member,
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : '',
      passwordHash: hashPassword(String(password)),
      role: role === 'ADMIN' ? 'ADMIN' : 'MEMBER',
      membershipDate: membershipDate || new Date().toISOString().slice(0, 10),
      membershipStatus: membershipStatus || 'Active',
      bio: bio ? String(bio).trim() : '',
    };
    store.members.unshift(member);
    saveStore(store);
    res.status(201).json(sanitizeMember(member));
  });

  app.put('/api/members/:id', (req, res) => {
    const id = Number(req.params.id);
    const { fullName, email, phone, role, membershipDate, membershipStatus, bio } = req.body ?? {};
    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !EMAIL_REGEX.test(String(email).trim())) {
      return res.status(400).json({ error: 'Invalid email address format.' });
    }
    const store = loadStore();
    const member = store.members.find((m) => m.memberId === id);
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (store.members.some((m) => m.memberId !== id && m.email.toLowerCase() === normalizedEmail)) {
      return res.status(409).json({ error: `Duplicate email detected: ${normalizedEmail}` });
    }
    member.fullName = String(fullName).trim();
    member.email = normalizedEmail;
    member.phone = phone !== undefined ? String(phone).trim() : member.phone;
    member.role = role === 'ADMIN' ? 'ADMIN' : 'MEMBER';
    member.membershipDate = membershipDate || member.membershipDate;
    member.membershipStatus = membershipStatus || member.membershipStatus;
    member.bio = bio !== undefined ? String(bio).trim() : member.bio;
    saveStore(store);
    res.json(sanitizeMember(member));
  });

  app.delete('/api/members/:id', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const idx = store.members.findIndex((m) => m.memberId === id);
    if (idx === -1) return res.status(404).json({ error: 'Member not found.' });
    store.members.splice(idx, 1);
    store.discussions = store.discussions.filter((d) => d.memberId !== id);
    store.readingActivities = store.readingActivities.filter((a) => a.memberId !== id);
    for (const mt of store.meetings) {
      mt.attendees = mt.attendees.filter((a) => a.memberId !== id);
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // --- BOOKS ---
  app.get('/api/books', (_req, res) => {
    const store = loadStore();
    res.json(store.books);
  });

  app.post('/api/books', (req, res) => {
    const { title, author, genre, isbn, description, publicationYear, coverImage, readingStatus, totalPages } = req.body ?? {};
    if (!title || !author || !genre || !isbn) {
      return res.status(400).json({ error: 'Title, author, genre, and ISBN are required.' });
    }
    if (!ISBN_REGEX.test(String(isbn).trim())) {
      return res.status(400).json({ error: 'Invalid ISBN format.' });
    }
    const yearNum = Number(publicationYear);
    if (!Number.isFinite(yearNum) || yearNum < 1400 || yearNum > 2027) {
      return res.status(400).json({ error: 'Publication year must be between 1400 and 2027.' });
    }
    const store = loadStore();
    if (store.books.some((b) => b.isbn.toLowerCase() === String(isbn).trim().toLowerCase())) {
      return res.status(409).json({ error: `Duplicate ISBN detected: ${isbn}` });
    }
    const book: Book = {
      bookId: ++store.counters.book,
      title: String(title).trim(),
      author: String(author).trim(),
      genre: String(genre).trim(),
      isbn: String(isbn).trim(),
      description: description ? String(description).trim() : '',
      publicationYear: yearNum,
      coverImage: coverImage ? String(coverImage).trim() : '',
      readingStatus: readingStatus || 'Not Started',
      totalPages: Number(totalPages) > 0 ? Number(totalPages) : 280,
      createdAt: new Date().toISOString(),
    };
    store.books.unshift(book);
    saveStore(store);
    res.status(201).json(book);
  });

  app.put('/api/books/:id', (req, res) => {
    const id = Number(req.params.id);
    const { title, author, genre, isbn, description, publicationYear, coverImage, readingStatus, totalPages } = req.body ?? {};
    if (!title || !author || !genre || !isbn) {
      return res.status(400).json({ error: 'Title, author, genre, and ISBN are required.' });
    }
    if (!ISBN_REGEX.test(String(isbn).trim())) {
      return res.status(400).json({ error: 'Invalid ISBN format.' });
    }
    const store = loadStore();
    const book = store.books.find((b) => b.bookId === id);
    if (!book) return res.status(404).json({ error: 'Book not found.' });
    if (store.books.some((b) => b.bookId !== id && b.isbn.toLowerCase() === String(isbn).trim().toLowerCase())) {
      return res.status(409).json({ error: `Duplicate ISBN detected: ${isbn}` });
    }
    book.title = String(title).trim();
    book.author = String(author).trim();
    book.genre = String(genre).trim();
    book.isbn = String(isbn).trim();
    book.description = description !== undefined ? String(description).trim() : book.description;
    book.publicationYear = Number(publicationYear) || book.publicationYear;
    book.coverImage = coverImage !== undefined ? String(coverImage).trim() : book.coverImage;
    book.readingStatus = readingStatus || book.readingStatus;
    book.totalPages = Number(totalPages) > 0 ? Number(totalPages) : book.totalPages;
    saveStore(store);
    res.json(book);
  });

  app.delete('/api/books/:id', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const idx = store.books.findIndex((b) => b.bookId === id);
    if (idx === -1) return res.status(404).json({ error: 'Book not found.' });
    store.books.splice(idx, 1);
    const removedMeetingIds = new Set(store.meetings.filter((m) => m.bookId === id).map((m) => m.meetingId));
    store.meetings = store.meetings.filter((m) => m.bookId !== id);
    store.discussions = store.discussions.filter((d) => !removedMeetingIds.has(d.meetingId));
    store.readingActivities = store.readingActivities.filter((a) => a.bookId !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  // --- MEETINGS ---
  app.get('/api/meetings', (_req, res) => {
    const store = loadStore();
    res.json(store.meetings.map((m) => hydrateMeeting(store, m)));
  });

  app.post('/api/meetings', (req, res) => {
    const { bookId, meetingTitle, meetingDate, meetingTime, location, description, status } = req.body ?? {};
    if (!bookId || !meetingTitle || !meetingDate || !meetingTime || !location) {
      return res.status(400).json({ error: 'Book, title, date, time, and location are required.' });
    }
    const store = loadStore();
    if (!store.books.some((b) => b.bookId === Number(bookId))) {
      return res.status(404).json({ error: 'Referenced book does not exist.' });
    }
    const meeting: StoredMeeting = {
      meetingId: ++store.counters.meeting,
      bookId: Number(bookId),
      meetingTitle: String(meetingTitle).trim(),
      meetingDate: String(meetingDate),
      meetingTime: String(meetingTime),
      location: String(location).trim(),
      description: description ? String(description).trim() : '',
      status: status || 'Upcoming',
      attendees: [],
    };
    store.meetings.push(meeting);
    saveStore(store);
    res.status(201).json(hydrateMeeting(store, meeting));
  });

  app.put('/api/meetings/:id', (req, res) => {
    const id = Number(req.params.id);
    const { bookId, meetingTitle, meetingDate, meetingTime, location, description, status } = req.body ?? {};
    const store = loadStore();
    const meeting = store.meetings.find((m) => m.meetingId === id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found.' });
    if (bookId) meeting.bookId = Number(bookId);
    if (meetingTitle) meeting.meetingTitle = String(meetingTitle).trim();
    if (meetingDate) meeting.meetingDate = String(meetingDate);
    if (meetingTime) meeting.meetingTime = String(meetingTime);
    if (location) meeting.location = String(location).trim();
    if (description !== undefined) meeting.description = String(description).trim();
    if (status) meeting.status = status;
    saveStore(store);
    res.json(hydrateMeeting(store, meeting));
  });

  app.delete('/api/meetings/:id', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const idx = store.meetings.findIndex((m) => m.meetingId === id);
    if (idx === -1) return res.status(404).json({ error: 'Meeting not found.' });
    store.meetings.splice(idx, 1);
    store.discussions = store.discussions.filter((d) => d.meetingId !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/meetings/:id/register', (req, res) => {
    const id = Number(req.params.id);
    const memberId = Number(req.body?.memberId);
    const store = loadStore();
    const meeting = store.meetings.find((m) => m.meetingId === id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found.' });
    if (!store.members.some((m) => m.memberId === memberId)) {
      return res.status(404).json({ error: 'Member not found.' });
    }
    if (!meeting.attendees.some((a) => a.memberId === memberId)) {
      meeting.attendees.push({ memberId, attended: false });
      saveStore(store);
    }
    res.json(hydrateMeeting(store, meeting));
  });

  app.post('/api/meetings/:id/attendance', (req, res) => {
    const id = Number(req.params.id);
    const memberId = Number(req.body?.memberId);
    const attended = Boolean(req.body?.attended);
    const store = loadStore();
    const meeting = store.meetings.find((m) => m.meetingId === id);
    if (!meeting) return res.status(404).json({ error: 'Meeting not found.' });
    const entry = meeting.attendees.find((a) => a.memberId === memberId);
    if (!entry) return res.status(404).json({ error: 'Member is not registered for this meeting.' });
    entry.attended = attended;
    saveStore(store);
    res.json(hydrateMeeting(store, meeting));
  });

  // --- DISCUSSIONS (via Custom Singly Linked List) ---
  app.get('/api/discussions', (req, res) => {
    const q = String(req.query.q ?? '');
    const store = loadStore();
    const linkedList = buildDiscussionLinkedList(store);
    const result = q ? linkedList.searchDiscussion(q) : linkedList;
    res.json({
      items: result.toArray(),
      linkedListChain: result.displayDiscussions(),
      nodes: result.getNodesSnapshot(),
      totalNodes: linkedList.size(),
    });
  });

  app.post('/api/discussions', (req, res) => {
    const { memberId, meetingId, topic, message, insertAtBeginning } = req.body ?? {};
    if (!memberId || !meetingId || !topic || !message) {
      return res.status(400).json({ error: 'Member, meeting, topic, and message are required.' });
    }
    const store = loadStore();
    const linkedList = buildDiscussionLinkedList(store);
    const newStored: StoredDiscussion = {
      discussionId: ++store.counters.discussion,
      memberId: Number(memberId),
      meetingId: Number(meetingId),
      topic: String(topic).trim(),
      message: String(message).trim(),
      likesCount: 0,
      createdAt: new Date().toISOString(),
      replies: [],
    };

    const hydrated = hydrateDiscussion(store, newStored);
    if (insertAtBeginning !== false) {
      linkedList.insertAtBeginning(hydrated);
      store.discussions.unshift(newStored);
    } else {
      linkedList.insertAtEnd(hydrated);
      store.discussions.push(newStored);
    }
    saveStore(store);
    res.status(201).json({
      discussion: hydrated,
      linkedListChain: linkedList.displayDiscussions(),
      nodes: linkedList.getNodesSnapshot(),
    });
  });

  app.put('/api/discussions/:id', (req, res) => {
    const id = Number(req.params.id);
    const { topic, message } = req.body ?? {};
    if (!topic || !message) {
      return res.status(400).json({ error: 'Topic and message cannot be empty.' });
    }
    const store = loadStore();
    const d = store.discussions.find((x) => x.discussionId === id);
    if (!d) return res.status(404).json({ error: 'Discussion not found.' });
    d.topic = String(topic).trim();
    d.message = String(message).trim();
    d.updatedAt = new Date().toISOString();
    saveStore(store);
    res.json(hydrateDiscussion(store, d));
  });

  app.delete('/api/discussions/:id', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const linkedList = buildDiscussionLinkedList(store);
    const removed = linkedList.deleteDiscussion(id);
    if (!removed) return res.status(404).json({ error: 'Discussion node not found.' });
    store.discussions = store.discussions.filter((d) => d.discussionId !== id);
    saveStore(store);
    res.json({
      ok: true,
      linkedListChain: linkedList.displayDiscussions(),
      nodes: linkedList.getNodesSnapshot(),
    });
  });

  app.post('/api/discussions/:id/like', (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    const d = store.discussions.find((x) => x.discussionId === id);
    if (!d) return res.status(404).json({ error: 'Discussion not found.' });
    d.likesCount += 1;
    saveStore(store);
    res.json(hydrateDiscussion(store, d));
  });

  app.post('/api/discussions/:id/replies', (req, res) => {
    const id = Number(req.params.id);
    const { memberId, replyText } = req.body ?? {};
    if (!memberId || !replyText || !String(replyText).trim()) {
      return res.status(400).json({ error: 'Reply text cannot be empty.' });
    }
    const store = loadStore();
    const d = store.discussions.find((x) => x.discussionId === id);
    if (!d) return res.status(404).json({ error: 'Discussion not found.' });
    d.replies.push({
      replyId: ++store.counters.reply,
      memberId: Number(memberId),
      replyText: String(replyText).trim(),
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.status(201).json(hydrateDiscussion(store, d));
  });

  // --- READING ACTIVITY ---
  app.get('/api/reading-activity', (_req, res) => {
    const store = loadStore();
    res.json(store.readingActivities.map((a) => hydrateActivity(store, a)));
  });

  app.post('/api/reading-activity', (req, res) => {
    const { memberId, bookId, pagesRead, status, notes } = req.body ?? {};
    const store = loadStore();
    const book = store.books.find((b) => b.bookId === Number(bookId));
    if (!book) return res.status(404).json({ error: 'Book not found.' });
    const pages = Number(pagesRead);
    if (!Number.isFinite(pages) || pages < 0 || pages > book.totalPages) {
      return res.status(400).json({ error: `Pages read must be between 0 and ${book.totalPages}.` });
    }
    const existing = store.readingActivities.find(
      (a) => a.memberId === Number(memberId) && a.bookId === Number(bookId)
    );
    if (existing) {
      existing.pagesRead = pages;
      existing.status = status || existing.status;
      existing.notes = notes !== undefined ? String(notes).trim() : existing.notes;
      existing.updatedAt = new Date().toISOString();
      saveStore(store);
      return res.json(hydrateActivity(store, existing));
    }
    const created: StoredReadingActivity = {
      activityId: ++store.counters.activity,
      memberId: Number(memberId),
      bookId: Number(bookId),
      pagesRead: pages,
      status: status || 'Currently Reading',
      notes: notes ? String(notes).trim() : '',
      updatedAt: new Date().toISOString(),
    };
    store.readingActivities.unshift(created);
    saveStore(store);
    return res.status(201).json(hydrateActivity(store, created));
  });

  // --- REPORTS CSV ---
  app.get('/api/reports/csv', (_req, res) => {
    const store = loadStore();
    const lines: string[] = [
      'BookVerse Community Analytics Report',
      `Total Members,${store.members.length}`,
      `Active Members,${store.members.filter((m) => m.membershipStatus === 'Active').length}`,
      `Total Books,${store.books.length}`,
      `Upcoming Meetings,${store.meetings.filter((m) => m.status === 'Upcoming').length}`,
      `Total Discussions,${store.discussions.length}`,
      '',
      'Book ID,Title,Author,Genre,ISBN,Year,Status',
      ...store.books.map(
        (b) =>
          `${b.bookId},"${b.title.replace(/"/g, '""')}","${b.author.replace(/"/g, '""')}","${b.genre}","${b.isbn}",${b.publicationYear},"${b.readingStatus}"`
      ),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bookverse-report.csv"');
    res.send(lines.join('\n'));
  });

  // --- JAVAFX MAVEN PROJECT EXPLORER & ZIP EXPORT ---
  app.get('/api/project-files', (_req, res) => {
    if (!fs.existsSync(JAVA_ROOT)) return res.json([]);
    const files = collectJavaProjectFiles(JAVA_ROOT).filter((f) => !f.relativePath.endsWith('.jpg'));
    res.json(files);
  });

  app.get('/api/project-file', (req, res) => {
    const rel = String(req.query.path ?? '');
    const resolved = path.resolve(JAVA_ROOT, rel);
    if (!resolved.startsWith(JAVA_ROOT) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      return res.status(404).json({ error: 'File not found.' });
    }
    res.json({ path: rel, content: fs.readFileSync(resolved, 'utf-8') });
  });

  app.get('/api/download-project', async (_req, res) => {
    if (!fs.existsSync(JAVA_ROOT)) {
      return res.status(404).json({ error: 'JavaFX project directory not found.' });
    }
    const zip = new JSZip();
    const folder = zip.folder('BookVerse');
    const files = collectJavaProjectFiles(JAVA_ROOT);
    for (const file of files) {
      const fullPath = path.join(JAVA_ROOT, file.relativePath);
      folder?.file(file.relativePath, fs.readFileSync(fullPath));
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="BookVerse-JavaFX-MySQL.zip"');
    res.send(buffer);
  });

  // --- VITE / STATIC ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('BookVerse server listening on http://localhost:3000');
  });
}

startServer();
