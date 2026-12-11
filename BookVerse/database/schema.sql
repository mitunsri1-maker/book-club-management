-- =============================================================================
-- BOOKVERSE — MySQL 8 Relational Database Schema & Editorial Seed Data
-- =============================================================================

CREATE DATABASE IF NOT EXISTS bookverse_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE bookverse_db;

-- Drop in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS reading_activity;
DROP TABLE IF EXISTS discussion_replies;
DROP TABLE IF EXISTS discussions;
DROP TABLE IF EXISTS meeting_members;
DROP TABLE IF EXISTS meetings;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS members;

-- 1. MEMBERS
CREATE TABLE members (
    member_id         INT AUTO_INCREMENT PRIMARY KEY,
    full_name         VARCHAR(120) NOT NULL,
    email             VARCHAR(160) NOT NULL,
    phone             VARCHAR(30)  DEFAULT '',
    password_hash     VARCHAR(255) NOT NULL,
    role              ENUM('ADMIN', 'MEMBER') NOT NULL DEFAULT 'MEMBER',
    membership_date   DATE NOT NULL,
    membership_status ENUM('Active', 'Inactive', 'Suspended') NOT NULL DEFAULT 'Active',
    bio               TEXT,
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_members_email UNIQUE (email)
) ENGINE=InnoDB;

CREATE INDEX idx_members_status ON members (membership_status);

-- 2. BOOKS
CREATE TABLE books (
    book_id          INT AUTO_INCREMENT PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    author           VARCHAR(150) NOT NULL,
    genre            VARCHAR(80)  NOT NULL,
    isbn             VARCHAR(32)  NOT NULL,
    description      TEXT,
    publication_year INT          NOT NULL,
    cover_image      VARCHAR(255) DEFAULT '',
    reading_status   ENUM('Not Started', 'Currently Reading', 'Completed') NOT NULL DEFAULT 'Not Started',
    total_pages      INT          NOT NULL DEFAULT 280,
    created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_books_isbn UNIQUE (isbn)
) ENGINE=InnoDB;

CREATE INDEX idx_books_genre ON books (genre);
CREATE INDEX idx_books_status ON books (reading_status);

-- 3. MEETINGS
CREATE TABLE meetings (
    meeting_id    INT AUTO_INCREMENT PRIMARY KEY,
    book_id       INT          NOT NULL,
    meeting_title VARCHAR(180) NOT NULL,
    meeting_date  DATE         NOT NULL,
    meeting_time  TIME         NOT NULL,
    location      VARCHAR(180) NOT NULL,
    description   TEXT,
    status        ENUM('Upcoming', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Upcoming',
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_meetings_book FOREIGN KEY (book_id) REFERENCES books (book_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_meetings_date_status ON meetings (meeting_date, status);

-- 4. MEETING_MEMBERS (Many-to-Many RSVP & Attendance)
CREATE TABLE meeting_members (
    meeting_id    INT       NOT NULL,
    member_id     INT       NOT NULL,
    attended      BOOLEAN   NOT NULL DEFAULT FALSE,
    registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (meeting_id, member_id),
    CONSTRAINT fk_mm_meeting FOREIGN KEY (meeting_id) REFERENCES meetings (meeting_id) ON DELETE CASCADE,
    CONSTRAINT fk_mm_member  FOREIGN KEY (member_id)  REFERENCES members  (member_id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. DISCUSSIONS (Loaded into custom DiscussionLinkedList.java)
CREATE TABLE discussions (
    discussion_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id     INT          NOT NULL,
    meeting_id    INT          NOT NULL,
    topic         VARCHAR(220) NOT NULL,
    message       TEXT         NOT NULL,
    likes_count   INT          NOT NULL DEFAULT 0,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    NULL DEFAULT NULL,
    CONSTRAINT fk_disc_member  FOREIGN KEY (member_id)  REFERENCES members  (member_id)  ON DELETE CASCADE,
    CONSTRAINT fk_disc_meeting FOREIGN KEY (meeting_id) REFERENCES meetings (meeting_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_discussions_meeting ON discussions (meeting_id);

-- 6. DISCUSSION_REPLIES
CREATE TABLE discussion_replies (
    reply_id      INT AUTO_INCREMENT PRIMARY KEY,
    discussion_id INT       NOT NULL,
    member_id     INT       NOT NULL,
    reply_text    TEXT      NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reply_discussion FOREIGN KEY (discussion_id) REFERENCES discussions (discussion_id) ON DELETE CASCADE,
    CONSTRAINT fk_reply_member     FOREIGN KEY (member_id)     REFERENCES members     (member_id)     ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. READING_ACTIVITY
CREATE TABLE reading_activity (
    activity_id INT AUTO_INCREMENT PRIMARY KEY,
    member_id   INT NOT NULL,
    book_id     INT NOT NULL,
    pages_read  INT NOT NULL DEFAULT 0,
    status      ENUM('Not Started', 'Currently Reading', 'Completed') NOT NULL DEFAULT 'Currently Reading',
    notes       TEXT,
    updated_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_reading_member_book UNIQUE (member_id, book_id),
    CONSTRAINT fk_ra_member FOREIGN KEY (member_id) REFERENCES members (member_id) ON DELETE CASCADE,
    CONSTRAINT fk_ra_book   FOREIGN KEY (book_id)   REFERENCES books   (book_id)   ON DELETE CASCADE
) ENGINE=InnoDB;

-- =============================================================================
-- SAMPLE SEED DATA
-- Password for all seeded accounts: BookVerse2026!
-- BCrypt hash ($2a$12$): $2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe
-- =============================================================================

INSERT INTO members (full_name, email, phone, password_hash, role, membership_date, membership_status, bio) VALUES
('Elena Rostova',    'admin@bookverse.club',  '+1-415-555-0101', '$2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe', 'ADMIN',  '2025-09-01', 'Active', 'Club founder and literary curator. Drawn to architectural fiction and essays.'),
('Julian Vance',     'julian@bookverse.club', '+1-415-555-0102', '$2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe', 'MEMBER', '2025-09-14', 'Active', 'Maritime history enthusiast and evening salon host.'),
('Clara Lindqvist',  'clara@bookverse.club',  '+1-415-555-0103', '$2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe', 'MEMBER', '2025-10-03', 'Active', 'Botanist and slow-reading advocate.'),
('Marcus Thorne',    'marcus@bookverse.club', '+1-415-555-0104', '$2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe', 'MEMBER', '2025-11-19', 'Active', 'Speculative fiction reader and amateur cartographer.'),
('Sora Takahashi',   'sora@bookverse.club',   '+1-415-555-0105', '$2a$12$kNDEB6sI8ln.KTRwP5bGIeFs4nPB2Cp08z20eZDX8ZyAUd5HIj.fe', 'MEMBER', '2026-01-08', 'Active', 'Classical pianist exploring modernist drama.');

INSERT INTO books (title, author, genre, isbn, description, publication_year, cover_image, reading_status, total_pages) VALUES
('The Midnight Conservatory', 'Alistair Finch',    'Literary Fiction',    '978-0-14-312774-1', 'An astronomer inherits a Victorian glasshouse where celestial charts bloom across frosted panes.', 2024, 'cover_midnight_archive.jpg',    'Currently Reading', 342),
('Echoes of Babel',           'Miriam Solis',      'Philosophy',          '978-0-38-554602-7', 'A meditation on memory, stone libraries, and the architecture of forgotten languages.',          2023, 'cover_echoes_babel.jpg',        'Completed',         296),
('The Salt Meridian',         'Henrik Lindholm',   'Historical Fiction',  '978-0-59-331819-5', 'Two navigators chart an unmapped archipelago during the winter solstice of 1889.',              2025, 'cover_salt_meridian.jpg',       'Currently Reading', 410),
('A Botanist''s Almanac',     'Claire Beaumont',   'Essays & Nature',     '978-0-80-215842-0', 'Twelve seasonal dispatches on pressed ginkgo leaves, urban moss, and quiet attention.',          2022, 'cover_botanist_almanac.jpg',    'Completed',         224),
('Silent Cartography',        'Devon Aris',        'Speculative Fiction', '978-1-25-082714-2', 'Mapmakers discover a mountain range that alters its elevation whenever named aloud.',            2025, 'cover_silent_cartography.jpg',  'Not Started',       368),
('The Glass Symphony',        'Nadia Kovalenko',   'Modernist Drama',     '978-0-37-453891-0', 'A conservatory quartet rehearses an unfinished score through one candlelit autumn.',            2021, 'cover_glass_symphony.jpg',      'Completed',         254);

INSERT INTO meetings (book_id, meeting_title, meeting_date, meeting_time, location, description, status) VALUES
(1, 'Winter Solstice Conservatory Salon', '2026-12-18', '19:00:00', 'Atrium Reading Room & Zoom', 'Chapters 1–8 discussion: light motifs and glasshouse symbolism.', 'Upcoming'),
(3, 'Astrolabe & Horizon Roundtable',     '2026-12-27', '18:30:00', 'Harbor House Library',       'Exploring maritime cartography and unreliable narration.',         'Upcoming'),
(5, 'New Year Speculative Preview',       '2027-01-09', '17:30:00', 'Virtual Literary Salon',     'Opening chapters read-along for Silent Cartography.',            'Upcoming'),
(2, 'Architecture of Babel Retrospective','2026-11-22', '18:00:00', 'Mercantile Reading Room',    'Closing reflections on Miriam Solis''s architectural metaphors.',  'Completed');

INSERT INTO meeting_members (meeting_id, member_id, attended) VALUES
(1, 1, TRUE), (1, 2, FALSE), (1, 3, FALSE), (1, 4, FALSE),
(2, 1, FALSE), (2, 2, FALSE), (2, 5, FALSE),
(4, 1, TRUE), (4, 2, TRUE), (4, 3, TRUE), (4, 4, TRUE);

INSERT INTO discussions (member_id, meeting_id, topic, message, likes_count) VALUES
(1, 1, 'Why the glasshouse serves as an unreliable sanctuary',
 'Finch frames the conservatory not as an escape from winter, but as a lens that magnifies every unspoken tension between the siblings.', 7),
(3, 1, 'Botanical accuracy in Chapter Four',
 'Notice how the nocturnal jasmine blooms only when the observatory dome opens—an intentional parallel to memory surfacing in darkness.', 5),
(2, 2, 'Celestial navigation vs. intuition in Part I',
 'Lindholm contrasts brass astrolabes with oral seamanship. Which compass do you trust more as the fog settles in Chapter Six?', 4),
(4, 4, 'Borges echoes in Echoes of Babel',
 'The descending limestone stairwells unmistakably nod to The Library of Babel, yet Solis turns infinity into something deeply personal.', 9);

INSERT INTO discussion_replies (discussion_id, member_id, reply_text) VALUES
(1, 2, 'Agreed—especially the scene where frost fractures the skylight right as the ledger is opened.'),
(1, 5, 'It reminded me of chamber music where silence carries as much weight as the chords.'),
(4, 1, 'That shift from cosmic dread to intimate grief is what made Chapter Nine unforgettable.');

INSERT INTO reading_activity (member_id, book_id, pages_read, status, notes) VALUES
(1, 1, 240, 'Currently Reading', 'Annotated the conservatory sketches in Chapter 7.'),
(2, 3, 315, 'Currently Reading', 'Mapping the route along the 42nd parallel.'),
(3, 4, 224, 'Completed',         'Favorite essay: October Ginkgo.'),
(4, 2, 296, 'Completed',         'Re-read the final staircase epilogue twice.'),
(5, 6, 254, 'Completed',         'Notes prepared on the third movement motif.');
