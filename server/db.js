import Database from 'better-sqlite3';
import { createHash } from 'node:crypto';

const db = new Database('alumniconnect.sqlite');
db.pragma('foreign_keys = OFF');

function hashPassword(password) {
  return createHash('sha256').update(password).digest('hex');
}

// ─── Drop legacy placement artifacts permanently ─────────────────────────────
db.exec(`DROP TABLE IF EXISTS PlacementOutcome;`);

db.pragma('foreign_keys = ON');

// ─── Schema ──────────────────────────────────────────────────────────────────
const schema = `
CREATE TABLE IF NOT EXISTS Student (
  student_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  batch_year INTEGER NOT NULL,
  department TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Alumni (
  alumni_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  graduation_year INTEGER NOT NULL,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0, 1))
);

CREATE TABLE IF NOT EXISTS Domain (
  domain_id INTEGER PRIMARY KEY,
  domain_name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS AlumniDomain (
  alumni_id INTEGER NOT NULL,
  domain_id INTEGER NOT NULL,
  PRIMARY KEY (alumni_id, domain_id),
  FOREIGN KEY (alumni_id) REFERENCES Alumni(alumni_id) ON DELETE CASCADE,
  FOREIGN KEY (domain_id) REFERENCES Domain(domain_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS MentorshipRequest (
  request_id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL,
  alumni_id INTEGER NOT NULL,
  goal TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'declined')),
  requested_on TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES Alumni(alumni_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Session (
  session_id INTEGER PRIMARY KEY,
  request_id INTEGER NOT NULL UNIQUE,
  scheduled_at TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('Google Meet', 'In-person')),
  outcome_notes TEXT,
  FOREIGN KEY (request_id) REFERENCES MentorshipRequest(request_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Feedback (
  feedback_id INTEGER PRIMARY KEY,
  session_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comments TEXT,
  given_by TEXT NOT NULL CHECK (given_by IN ('student', 'alumni')),
  FOREIGN KEY (session_id) REFERENCES Session(session_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Conversation (
  conversation_id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL,
  alumni_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, alumni_id),
  FOREIGN KEY (student_id) REFERENCES Student(student_id) ON DELETE CASCADE,
  FOREIGN KEY (alumni_id) REFERENCES Alumni(alumni_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Message (
  message_id INTEGER PRIMARY KEY,
  conversation_id INTEGER NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('student', 'alumni')),
  sender_id INTEGER NOT NULL,
  content TEXT NOT NULL,
  is_seen INTEGER NOT NULL DEFAULT 0 CHECK (is_seen IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES Conversation(conversation_id) ON DELETE CASCADE
);
`;

db.exec(schema);

// ─── Migrations (additive columns only) ──────────────────────────────────────
function ensureColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((item) => item.name === column)) {
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run();
  }
}

ensureColumn('Student', 'password_hash', 'TEXT');
ensureColumn('Alumni', 'password_hash', 'TEXT');
ensureColumn('Alumni', 'is_accepting_sessions', 'INTEGER NOT NULL DEFAULT 1');
ensureColumn('Alumni', 'session_types', `TEXT NOT NULL DEFAULT 'Career Guidance,DSA,Mock Interview,Resume Review'`);
ensureColumn('Alumni', 'available_note', `TEXT NOT NULL DEFAULT 'Weekday evenings'`);
ensureColumn('MentorshipRequest', 'session_type', `TEXT NOT NULL DEFAULT 'Career Guidance'`);
ensureColumn('MentorshipRequest', 'preferred_time', 'TEXT');
ensureColumn('MentorshipRequest', 'preferred_mode', `TEXT NOT NULL DEFAULT 'Google Meet'`);

// Session enhancements — meeting links, mode expansion, mentor notes, session status
ensureColumn('Session', 'meeting_link', 'TEXT');
ensureColumn('Session', 'meeting_mode', `TEXT NOT NULL DEFAULT 'Google Meet'`);
ensureColumn('Session', 'mentor_notes', 'TEXT');
ensureColumn('Session', 'status', `TEXT NOT NULL DEFAULT 'scheduled'`);

// ─── Seed ─────────────────────────────────────────────────────────────────────
function seedDatabase() {
  const studentCount = db.prepare('SELECT COUNT(*) AS count FROM Student').get().count;
  if (studentCount > 0) return;

  const insertStudent = db.prepare(`
    INSERT INTO Student (student_id, name, email, batch_year, department, password_hash)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertAlumni = db.prepare(`
    INSERT INTO Alumni (alumni_id, name, email, graduation_year, company, role, is_verified, password_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertDomain = db.prepare(`
    INSERT INTO Domain (domain_id, domain_name) VALUES (?, ?)
  `);
  const insertAlumniDomain = db.prepare(`
    INSERT INTO AlumniDomain (alumni_id, domain_id) VALUES (?, ?)
  `);
  const insertRequest = db.prepare(`
    INSERT INTO MentorshipRequest (request_id, student_id, alumni_id, goal, status, requested_on)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertSession = db.prepare(`
    INSERT INTO Session (session_id, request_id, scheduled_at, mode, outcome_notes)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertFeedback = db.prepare(`
    INSERT INTO Feedback (feedback_id, session_id, rating, comments, given_by)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertConversation = db.prepare(`
    INSERT INTO Conversation (conversation_id, student_id, alumni_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  const insertMessage = db.prepare(`
    INSERT INTO Message (message_id, conversation_id, sender_role, sender_id, content, is_seen, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seed = db.transaction(() => {
    [
      [1, 'Aarav Mehta', 'aarav.mehta@college.edu', 2026, 'Computer Science', hashPassword('password123')],
      [2, 'Nisha Rao', 'nisha.rao@college.edu', 2025, 'Information Technology', hashPassword('password123')],
      [3, 'Kabir Sethi', 'kabir.sethi@college.edu', 2027, 'Electronics', hashPassword('password123')],
      [4, 'Meera Iyer', 'meera.iyer@college.edu', 2026, 'Computer Science', hashPassword('password123')],
      [5, 'Rohan Kapoor', 'rohan.kapoor@college.edu', 2025, 'Data Science', hashPassword('password123')]
    ].forEach((row) => insertStudent.run(...row));

    [
      [1, 'Priya Shah', 'priya.shah@alumni.edu', 2018, 'Google', 'Senior ML Engineer', 1, hashPassword('password123')],
      [2, 'Arjun Menon', 'arjun.menon@alumni.edu', 2017, 'Microsoft', 'Principal Software Engineer', 1, hashPassword('password123')],
      [3, 'Sara Khan', 'sara.khan@alumni.edu', 2019, 'Stripe', 'Frontend Lead', 1, hashPassword('password123')],
      [4, 'Dev Patel', 'dev.patel@alumni.edu', 2016, 'Amazon', 'System Design Architect', 1, hashPassword('password123')],
      [5, 'Isha Verma', 'isha.verma@alumni.edu', 2020, 'Atlassian', 'Backend Engineer', 0, hashPassword('password123')],
      [6, 'Vikram Joshi', 'vikram.joshi@alumni.edu', 2015, 'Meta', 'Engineering Manager', 1, hashPassword('password123')]
    ].forEach((row) => insertAlumni.run(...row));

    [
      [1, 'ML & AI'],
      [2, 'Web Development'],
      [3, 'DSA & Algorithms'],
      [4, 'System Design']
    ].forEach((row) => insertDomain.run(...row));

    [
      [1, 1], [1, 3],
      [2, 3], [2, 4],
      [3, 2], [3, 3],
      [4, 4], [4, 2],
      [5, 2], [5, 4],
      [6, 1], [6, 4]
    ].forEach((row) => insertAlumniDomain.run(...row));

    [
      [1, 1, 1, 'Prepare a portfolio-ready ML project and discuss research paths.', 'confirmed', '2026-02-12 10:20:00'],
      [2, 1, 2, 'Practice DSA interview patterns for product companies.', 'pending', '2026-05-18 15:10:00'],
      [3, 1, 3, 'Review my React project structure and frontend roadmap.', 'declined', '2026-03-02 12:45:00'],
      [4, 2, 4, 'Understand scalable architecture tradeoffs for a college capstone.', 'confirmed', '2026-01-21 09:30:00'],
      [5, 3, 6, 'Learn how to move from ML prototypes to production systems.', 'pending', '2026-05-20 11:05:00'],
      [6, 4, 2, 'Mock interview for DSA and behavioral rounds.', 'confirmed', '2026-04-07 17:25:00'],
      [7, 5, 1, 'Guidance on ML engineer resume and project storytelling.', 'declined', '2026-02-27 14:00:00'],
      [8, 5, 3, 'Improve full-stack portfolio and deployment confidence.', 'confirmed', '2026-05-01 18:15:00']
    ].forEach((row) => insertRequest.run(...row));

    [
      [1, 1, '2026-03-01 16:00:00', 'Google Meet', 'Mapped three ML project ideas and next application steps.'],
      [2, 4, '2026-02-15 11:30:00', 'In-person', 'Discussed API boundaries, caching, and deployment architecture.'],
      [3, 6, '2026-04-22 19:00:00', 'Google Meet', 'Completed a graph and DP mock session.'],
      [4, 8, '2026-05-28 18:00:00', 'Google Meet', 'Scheduled portfolio review and deployment planning.']
    ].forEach((row) => insertSession.run(...row));

    [
      [1, 1, 5, 'Clear roadmap and very practical project advice.', 'student'],
      [2, 2, 4, 'Strong discussion with useful architecture examples.', 'student'],
      [3, 3, 5, 'Excellent mock session and detailed feedback.', 'student'],
      [4, 1, 4, 'Aarav came prepared with thoughtful questions.', 'alumni']
    ].forEach((row) => insertFeedback.run(...row));

    // Seed conversations for confirmed request pairs
    // Request 1: student 1 ↔ alumni 1, Request 4: student 2 ↔ alumni 4
    // Request 6: student 4 ↔ alumni 2, Request 8: student 5 ↔ alumni 3
    [
      [1, 1, 1, '2026-02-12 10:30:00', '2026-03-01 17:00:00'],
      [2, 2, 4, '2026-01-21 10:00:00', '2026-02-15 12:00:00'],
      [3, 4, 2, '2026-04-07 18:00:00', '2026-04-22 20:00:00'],
      [4, 5, 3, '2026-05-01 19:00:00', '2026-05-02 10:00:00']
    ].forEach((row) => insertConversation.run(...row));

    // Seed messages for demo conversations
    [
      [1, 1, 'student', 1, 'Hi Priya! Thanks for accepting my request. Looking forward to our ML discussion.', 1, '2026-02-12 10:30:00'],
      [2, 1, 'alumni', 1, 'Hi Aarav! Great to connect. I have reviewed your profile — let us start with your project ideas in our session.', 1, '2026-02-12 11:15:00'],
      [3, 1, 'student', 1, 'That sounds perfect. I have been working on a computer vision project and wanted your input on the architecture.', 1, '2026-02-28 09:00:00'],
      [4, 1, 'alumni', 1, 'Excellent choice. Bring your current design to the session and we will iterate together.', 0, '2026-03-01 17:00:00'],
      [5, 2, 'student', 2, 'Hello Dev! Thank you for the session. The architecture discussion was incredibly helpful.', 1, '2026-02-15 12:00:00'],
      [6, 2, 'alumni', 4, 'Glad you found it useful, Nisha. Feel free to reach out if you have follow-up questions about the caching layer.', 0, '2026-02-15 12:30:00'],
      [7, 3, 'student', 4, 'Hi Arjun, thanks for the mock interview! Your feedback on my graph approach was very useful.', 1, '2026-04-22 20:00:00'],
      [8, 4, 'student', 5, 'Hey Sara! Excited about our portfolio session. I have pushed my latest changes to GitHub.', 1, '2026-05-01 19:00:00'],
      [9, 4, 'alumni', 3, 'Great, I will take a look before we meet. Share the repo link here when you can.', 0, '2026-05-02 10:00:00']
    ].forEach((row) => insertMessage.run(...row));
  });

  seed();
}

seedDatabase();

// ─── Data integrity fixes ─────────────────────────────────────────────────────
db.prepare('UPDATE Student SET password_hash = ? WHERE password_hash IS NULL OR length(password_hash) != 64').run(hashPassword('password123'));
db.prepare('UPDATE Alumni SET password_hash = ? WHERE password_hash IS NULL OR length(password_hash) != 64').run(hashPassword('password123'));

db.prepare(`
  UPDATE Alumni
  SET session_types = 'Career Guidance,DSA,Mock Interview,Resume Review'
  WHERE session_types IS NULL
     OR session_types = ''
     OR session_types LIKE '%Placement Help%'
`).run();

db.prepare(`UPDATE Alumni SET available_note = 'Weekday evenings' WHERE available_note IS NULL OR available_note = ''`).run();
db.prepare(`UPDATE MentorshipRequest SET session_type = 'Career Guidance' WHERE session_type IS NULL OR session_type = '' OR session_type = 'Placement Help'`).run();
db.prepare(`UPDATE MentorshipRequest SET preferred_mode = 'Google Meet' WHERE preferred_mode IS NULL OR preferred_mode = ''`).run();

// Retroactively create conversations for confirmed requests that don't have them yet
const orphanedConfirmed = db.prepare(`
  SELECT DISTINCT mr.student_id, mr.alumni_id
  FROM MentorshipRequest mr
  WHERE mr.status = 'confirmed'
    AND NOT EXISTS (
      SELECT 1 FROM Conversation c
      WHERE c.student_id = mr.student_id AND c.alumni_id = mr.alumni_id
    )
`).all();
const insertConvFix = db.prepare(`INSERT OR IGNORE INTO Conversation (student_id, alumni_id) VALUES (?, ?)`);
orphanedConfirmed.forEach((row) => insertConvFix.run(row.student_id, row.alumni_id));

export default db;
