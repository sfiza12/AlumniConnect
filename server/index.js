import cors from 'cors';
import express from 'express';
import { createHash } from 'node:crypto';
import db from './db.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

function hashPassword(password) {
  return createHash('sha256').update(password).digest('hex');
}

function publicStudent(row) {
  return {
    id: row.student_id,
    role: 'student',
    name: row.name,
    email: row.email,
    batch_year: row.batch_year,
    department: row.department
  };
}

function studentProfile(id) {
  const student = db.prepare('SELECT * FROM Student WHERE student_id = ?').get(id);
  return student ? publicStudent(student) : null;
}

function publicAlumni(row) {
  return {
    id: row.alumni_id,
    role: 'alumni',
    name: row.name,
    email: row.email,
    graduation_year: row.graduation_year,
    company: row.company,
    alumni_role: row.role,
    is_verified: Boolean(row.is_verified),
    is_accepting_sessions: Boolean(row.is_accepting_sessions),
    session_types: row.session_types ? parseDomains(row.session_types) : [],
    available_note: row.available_note,
    domains: row.domains ? parseDomains(row.domains) : []
  };
}

function parseDomains(domains) {
  return domains ? domains.split(',').filter(Boolean) : [];
}

function alumniProfile(id) {
  const row = db.prepare(`
    SELECT
      a.alumni_id,
      a.name,
      a.email,
      a.graduation_year,
      a.company,
      a.role,
      a.is_verified,
      a.is_accepting_sessions,
      a.session_types,
      a.available_note,
      GROUP_CONCAT(DISTINCT d.domain_name) AS domains
    FROM Alumni a
    LEFT JOIN AlumniDomain ad ON ad.alumni_id = a.alumni_id
    LEFT JOIN Domain d ON d.domain_id = ad.domain_id
    WHERE a.alumni_id = ?
    GROUP BY a.alumni_id
  `).get(id);

  return row ? publicAlumni(row) : null;
}

function alumniSelect(whereClause = '', params = []) {
  const rows = db.prepare(`
    SELECT
      a.alumni_id,
      a.name,
      a.email,
      a.graduation_year,
      a.company,
      a.role,
      a.is_verified,
      a.is_accepting_sessions,
      a.session_types,
      a.available_note,
      GROUP_CONCAT(DISTINCT d.domain_name) AS domains,
      ROUND(AVG(f.rating), 1) AS avg_rating,
      COUNT(DISTINCT s.session_id) AS session_count
    FROM Alumni a
    LEFT JOIN AlumniDomain ad ON ad.alumni_id = a.alumni_id
    LEFT JOIN Domain d ON d.domain_id = ad.domain_id
    LEFT JOIN MentorshipRequest mr ON mr.alumni_id = a.alumni_id
    LEFT JOIN Session s ON s.request_id = mr.request_id
    LEFT JOIN Feedback f ON f.session_id = s.session_id
    ${whereClause}
    GROUP BY a.alumni_id
    ORDER BY a.is_verified DESC, a.name ASC
  `).all(...params);

  return rows.map((row) => ({
    ...row,
    is_verified: Boolean(row.is_verified),
    is_accepting_sessions: Boolean(row.is_accepting_sessions),
    session_types: parseDomains(row.session_types),
    available_note: row.available_note,
    domains: parseDomains(row.domains),
    avg_rating: row.avg_rating ?? null
  }));
}

// ─── Domains ─────────────────────────────────────────────────────────────────
app.get('/api/domains', (_req, res) => {
  const domains = db.prepare('SELECT * FROM Domain ORDER BY domain_name').all();
  res.json(domains);
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { role, email, password } = req.body;
  if (!['student', 'alumni'].includes(role) || !email || !password) {
    return res.status(400).json({ error: 'Role, email, and password are required' });
  }

  const table = role === 'student' ? 'Student' : 'Alumni';
  const user = db.prepare(`SELECT * FROM ${table} WHERE lower(email) = lower(?)`).get(email);
  if (!user || user.password_hash !== hashPassword(password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({ user: role === 'student' ? publicStudent(user) : publicAlumni(user) });
});

app.post('/api/auth/register/student', (req, res) => {
  const { name, email, batch_year, department, password } = req.body;
  if (!name || !email || !batch_year || !department || !password) {
    return res.status(400).json({ error: 'All student registration fields are required' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO Student (name, email, batch_year, department, password_hash)
      VALUES (?, ?, ?, ?, ?)
    `).run(name.trim(), email.trim(), Number(batch_year), department.trim(), hashPassword(password));

    const student = db.prepare('SELECT * FROM Student WHERE student_id = ?').get(result.lastInsertRowid);
    res.status(201).json({ user: publicStudent(student) });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    res.status(500).json({ error: 'Unable to register student' });
  }
});

app.post('/api/auth/register/alumni', (req, res) => {
  const { name, email, graduation_year, company, role, password, domain_ids, session_types } = req.body;
  if (!name || !email || !graduation_year || !company || !role || !password) {
    return res.status(400).json({ error: 'All alumni registration fields are required' });
  }

  const defaultSessionTypes = ['Career Guidance', 'DSA', 'Mock Interview', 'Resume Review'];

  const register = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO Alumni (name, email, graduation_year, company, role, is_verified, is_accepting_sessions, session_types, available_note, password_hash)
      VALUES (?, ?, ?, ?, ?, 0, 1, ?, 'Weekday evenings', ?)
    `).run(
      name.trim(),
      email.trim(),
      Number(graduation_year),
      company.trim(),
      role.trim(),
      (session_types?.length ? session_types : defaultSessionTypes).join(','),
      hashPassword(password)
    );

    const insertDomain = db.prepare('INSERT OR IGNORE INTO AlumniDomain (alumni_id, domain_id) VALUES (?, ?)');
    (domain_ids || []).forEach((domainId) => insertDomain.run(result.lastInsertRowid, Number(domainId)));

    return db.prepare('SELECT * FROM Alumni WHERE alumni_id = ?').get(result.lastInsertRowid);
  });

  try {
    const alumni = register();
    res.status(201).json({ user: publicAlumni(alumni) });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    res.status(500).json({ error: 'Unable to register alumni' });
  }
});

// ─── Profiles ────────────────────────────────────────────────────────────────
app.get('/api/profile/:role/:id', (req, res) => {
  const { role, id } = req.params;
  if (!['student', 'alumni'].includes(role)) {
    return res.status(400).json({ error: 'Invalid profile role' });
  }

  const user = role === 'student' ? studentProfile(id) : alumniProfile(id);
  if (!user) return res.status(404).json({ error: 'Profile not found' });

  res.json({ user });
});

app.patch('/api/profile/student/:id', (req, res) => {
  const { name, email, batch_year, department, password } = req.body;
  if (!name || !email || !batch_year || !department) {
    return res.status(400).json({ error: 'Name, email, batch year, and department are required' });
  }

  try {
    const current = db.prepare('SELECT student_id FROM Student WHERE student_id = ?').get(req.params.id);
    if (!current) return res.status(404).json({ error: 'Student not found' });

    if (password?.trim()) {
      db.prepare(`
        UPDATE Student
        SET name = ?, email = ?, batch_year = ?, department = ?, password_hash = ?
        WHERE student_id = ?
      `).run(name.trim(), email.trim(), Number(batch_year), department.trim(), hashPassword(password), req.params.id);
    } else {
      db.prepare(`
        UPDATE Student
        SET name = ?, email = ?, batch_year = ?, department = ?
        WHERE student_id = ?
      `).run(name.trim(), email.trim(), Number(batch_year), department.trim(), req.params.id);
    }

    res.json({ user: studentProfile(req.params.id) });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    res.status(500).json({ error: 'Unable to update student profile' });
  }
});

app.patch('/api/profile/alumni/:id', (req, res) => {
  const { name, email, graduation_year, company, role, password, domain_ids, is_accepting_sessions, session_types, available_note } = req.body;
  if (!name || !email || !graduation_year || !company || !role) {
    return res.status(400).json({ error: 'Name, email, graduation year, company, and role are required' });
  }

  const updateProfile = db.transaction(() => {
    const current = db.prepare('SELECT alumni_id FROM Alumni WHERE alumni_id = ?').get(req.params.id);
    if (!current) return null;

    if (password?.trim()) {
      db.prepare(`
        UPDATE Alumni
        SET name = ?, email = ?, graduation_year = ?, company = ?, role = ?, is_accepting_sessions = ?, session_types = ?, available_note = ?, password_hash = ?
        WHERE alumni_id = ?
      `).run(name.trim(), email.trim(), Number(graduation_year), company.trim(), role.trim(), is_accepting_sessions ? 1 : 0, (session_types || []).join(','), available_note?.trim() || 'Weekday evenings', hashPassword(password), req.params.id);
    } else {
      db.prepare(`
        UPDATE Alumni
        SET name = ?, email = ?, graduation_year = ?, company = ?, role = ?, is_accepting_sessions = ?, session_types = ?, available_note = ?
        WHERE alumni_id = ?
      `).run(name.trim(), email.trim(), Number(graduation_year), company.trim(), role.trim(), is_accepting_sessions ? 1 : 0, (session_types || []).join(','), available_note?.trim() || 'Weekday evenings', req.params.id);
    }

    db.prepare('DELETE FROM AlumniDomain WHERE alumni_id = ?').run(req.params.id);
    const insertDomain = db.prepare('INSERT OR IGNORE INTO AlumniDomain (alumni_id, domain_id) VALUES (?, ?)');
    (domain_ids || []).forEach((domainId) => insertDomain.run(req.params.id, Number(domainId)));

    return alumniProfile(req.params.id);
  });

  try {
    const user = updateProfile();
    if (!user) return res.status(404).json({ error: 'Alumni profile not found' });
    res.json({ user });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    res.status(500).json({ error: 'Unable to update alumni profile' });
  }
});

// ─── Alumni ───────────────────────────────────────────────────────────────────
app.get('/api/alumni', (_req, res) => {
  res.json(alumniSelect('WHERE a.is_verified = 1'));
});

app.get('/api/alumni/all', (_req, res) => {
  res.json(alumniSelect());
});

app.patch('/api/alumni/:id/verify', (req, res) => {
  const id = Number(req.params.id);
  const alumni = db.prepare('SELECT alumni_id, is_verified FROM Alumni WHERE alumni_id = ?').get(id);
  if (!alumni) return res.status(404).json({ error: 'Alumni not found' });

  const nextValue = alumni.is_verified ? 0 : 1;
  db.prepare('UPDATE Alumni SET is_verified = ? WHERE alumni_id = ?').run(nextValue, id);
  res.json(alumniSelect('WHERE a.alumni_id = ?', [id])[0]);
});

// ─── Mentorship Requests ──────────────────────────────────────────────────────
app.post('/api/requests', (req, res) => {
  const { student_id, alumni_id, goal, session_type, preferred_time, preferred_mode } = req.body;
  if (!student_id || !alumni_id || !goal?.trim() || !session_type) {
    return res.status(400).json({ error: 'student_id, alumni_id, session_type, and goal are required' });
  }

  const result = db.prepare(`
    INSERT INTO MentorshipRequest (student_id, alumni_id, goal, session_type, preferred_time, preferred_mode, status, requested_on)
    VALUES (?, ?, ?, ?, ?, ?, 'pending', datetime('now'))
  `).run(student_id, alumni_id, goal.trim(), session_type, preferred_time || null, preferred_mode || 'Google Meet');

  res.status(201).json({ request_id: result.lastInsertRowid, student_id, alumni_id, goal: goal.trim(), session_type, status: 'pending' });
});

app.get('/api/requests/:student_id', (req, res) => {
  const rows = db.prepare(`
    SELECT
      mr.request_id,
      mr.student_id,
      mr.alumni_id,
      mr.goal,
      mr.session_type,
      mr.preferred_time,
      mr.preferred_mode,
      mr.status,
      mr.requested_on,
      a.name AS alumni_name,
      a.company,
      a.role,
      s.session_id,
      s.scheduled_at,
      s.mode,
      s.outcome_notes,
      s.meeting_link,
      s.meeting_mode,
      s.mentor_notes,
      s.status AS session_status,
      COUNT(f.feedback_id) AS feedback_count
    FROM MentorshipRequest mr
    JOIN Alumni a ON a.alumni_id = mr.alumni_id
    LEFT JOIN Session s ON s.request_id = mr.request_id
    LEFT JOIN Feedback f ON f.session_id = s.session_id AND f.given_by = 'student'
    WHERE mr.student_id = ?
    GROUP BY mr.request_id
    ORDER BY mr.requested_on DESC
  `).all(req.params.student_id);

  res.json(rows);
});

app.get('/api/alumni/:id/requests', (req, res) => {
  const rows = db.prepare(`
    SELECT
      mr.request_id,
      mr.student_id,
      mr.alumni_id,
      mr.goal,
      mr.session_type,
      mr.preferred_time,
      mr.preferred_mode,
      mr.status,
      mr.requested_on,
      st.name AS student_name,
      st.email AS student_email,
      st.batch_year,
      st.department,
      s.session_id,
      s.scheduled_at,
      s.mode,
      s.outcome_notes,
      s.meeting_link,
      s.meeting_mode,
      s.mentor_notes,
      s.status AS session_status
    FROM MentorshipRequest mr
    JOIN Student st ON st.student_id = mr.student_id
    LEFT JOIN Session s ON s.request_id = mr.request_id
    WHERE mr.alumni_id = ?
    ORDER BY
      CASE mr.status WHEN 'pending' THEN 0 WHEN 'confirmed' THEN 1 ELSE 2 END,
      mr.requested_on DESC
  `).all(req.params.id);

  res.json(rows);
});

app.patch('/api/requests/:id/status', (req, res) => {
  const { status, scheduled_at, mode, meeting_link, meeting_mode, mentor_notes } = req.body;
  if (!['pending', 'confirmed', 'declined'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const request = db.prepare('SELECT * FROM MentorshipRequest WHERE request_id = ?').get(req.params.id);
  if (!request) return res.status(404).json({ error: 'Request not found' });

  const updateRequest = db.transaction(() => {
    db.prepare('UPDATE MentorshipRequest SET status = ? WHERE request_id = ?').run(status, req.params.id);

    if (status === 'confirmed') {
      const resolvedTime = scheduled_at || request.preferred_time || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' ');
      const resolvedMode = meeting_mode || mode || request.preferred_mode || 'Google Meet';
      // Legacy `mode` column has a CHECK constraint; map to allowed value
      const legacyMode = ['Google Meet', 'In-person'].includes(resolvedMode) ? resolvedMode : 'Google Meet';

      db.prepare(`
        INSERT INTO Session (request_id, scheduled_at, mode, outcome_notes, meeting_link, meeting_mode, mentor_notes, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled')
        ON CONFLICT(request_id) DO UPDATE SET
          scheduled_at = excluded.scheduled_at,
          mode = excluded.mode,
          meeting_link = excluded.meeting_link,
          meeting_mode = excluded.meeting_mode,
          mentor_notes = excluded.mentor_notes,
          status = excluded.status
      `).run(
        req.params.id,
        resolvedTime,
        legacyMode,
        mentor_notes || 'Confirmed by mentor.',
        meeting_link || null,
        resolvedMode,
        mentor_notes || null
      );

      // Auto-create conversation if one doesn't exist for this pair
      db.prepare(`INSERT OR IGNORE INTO Conversation (student_id, alumni_id) VALUES (?, ?)`).run(request.student_id, request.alumni_id);
      db.prepare(`UPDATE Conversation SET updated_at = datetime('now') WHERE student_id = ? AND alumni_id = ?`).run(request.student_id, request.alumni_id);
    }
  });

  updateRequest();
  res.json({ request_id: Number(req.params.id), status });
});

// ─── Feedback ─────────────────────────────────────────────────────────────────
app.post('/api/feedback', (req, res) => {
  const { session_id, rating, comments, given_by } = req.body;
  const numericRating = Number(rating);

  if (!session_id || numericRating < 1 || numericRating > 5 || !['student', 'alumni'].includes(given_by)) {
    return res.status(400).json({ error: 'session_id, rating 1-5, and given_by are required' });
  }

  const session = db.prepare('SELECT session_id FROM Session WHERE session_id = ?').get(session_id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const result = db.prepare(`
    INSERT INTO Feedback (session_id, rating, comments, given_by)
    VALUES (?, ?, ?, ?)
  `).run(session_id, numericRating, comments?.trim() ?? '', given_by);

  res.status(201).json({ feedback_id: result.lastInsertRowid, session_id, rating: numericRating, comments, given_by });
});

// ─── Mentorship Stats (community-focused) ─────────────────────────────────────
app.get('/api/stats', (_req, res) => {
  // Platform-level engagement metrics
  const metrics = {
    total_alumni: db.prepare('SELECT COUNT(*) AS count FROM Alumni').get().count,
    active_mentors: db.prepare('SELECT COUNT(*) AS count FROM Alumni WHERE is_verified = 1 AND is_accepting_sessions = 1').get().count,
    total_sessions: db.prepare("SELECT COUNT(*) AS count FROM Session").get().count,
    total_connections: db.prepare("SELECT COUNT(*) AS count FROM MentorshipRequest WHERE status IN ('confirmed','pending')").get().count
  };

  // Top mentors by community rating
  const topMentors = db.prepare(`
    SELECT
      a.alumni_id,
      a.name,
      a.company,
      a.role,
      a.is_accepting_sessions,
      ROUND(AVG(f.rating), 1) AS avg_rating,
      COUNT(DISTINCT s.session_id) AS session_count,
      GROUP_CONCAT(DISTINCT d.domain_name) AS domains
    FROM Alumni a
    JOIN MentorshipRequest mr ON mr.alumni_id = a.alumni_id
    JOIN Session s ON s.request_id = mr.request_id
    LEFT JOIN Feedback f ON f.session_id = s.session_id
    LEFT JOIN AlumniDomain ad ON ad.alumni_id = a.alumni_id
    LEFT JOIN Domain d ON d.domain_id = ad.domain_id
    WHERE a.is_verified = 1
    GROUP BY a.alumni_id
    ORDER BY avg_rating DESC, session_count DESC
    LIMIT 5
  `).all().map(row => ({
    ...row,
    is_accepting_sessions: Boolean(row.is_accepting_sessions),
    domains: row.domains ? row.domains.split(',').filter(Boolean) : []
  }));

  // Trending mentorship domains by request volume
  const trendingDomains = db.prepare(`
    SELECT d.domain_name, COUNT(mr.request_id) AS request_count
    FROM MentorshipRequest mr
    JOIN AlumniDomain ad ON ad.alumni_id = mr.alumni_id
    JOIN Domain d ON d.domain_id = ad.domain_id
    GROUP BY d.domain_id
    ORDER BY request_count DESC, d.domain_name ASC
  `).all();

  // Upcoming confirmed sessions (future only)
  const upcomingSessions = db.prepare(`
    SELECT
      s.session_id,
      s.scheduled_at,
      s.mode,
      mr.goal,
      mr.session_type,
      a.name AS mentor_name,
      a.company,
      a.role AS mentor_role,
      st.name AS student_name
    FROM Session s
    JOIN MentorshipRequest mr ON mr.request_id = s.request_id
    JOIN Alumni a ON a.alumni_id = mr.alumni_id
    JOIN Student st ON st.student_id = mr.student_id
    WHERE s.scheduled_at > datetime('now')
    ORDER BY s.scheduled_at ASC
    LIMIT 5
  `).all();

  // Recent mentorship activity feed (latest confirmed/pending requests)
  const activityFeed = db.prepare(`
    SELECT
      mr.request_id,
      mr.goal,
      mr.session_type,
      mr.status,
      mr.requested_on,
      a.name AS mentor_name,
      a.company,
      st.name AS student_name,
      st.department
    FROM MentorshipRequest mr
    JOIN Alumni a ON a.alumni_id = mr.alumni_id
    JOIN Student st ON st.student_id = mr.student_id
    ORDER BY mr.requested_on DESC
    LIMIT 8
  `).all();

  // Recently active alumni (those who have received/confirmed recent requests)
  const recentlyActiveAlumni = db.prepare(`
    SELECT DISTINCT
      a.alumni_id,
      a.name,
      a.company,
      a.role,
      a.is_verified,
      a.is_accepting_sessions,
      MAX(mr.requested_on) AS last_active,
      GROUP_CONCAT(DISTINCT d.domain_name) AS domains,
      ROUND(AVG(f.rating), 1) AS avg_rating,
      COUNT(DISTINCT s.session_id) AS session_count
    FROM Alumni a
    JOIN MentorshipRequest mr ON mr.alumni_id = a.alumni_id
    LEFT JOIN Session s ON s.request_id = mr.request_id
    LEFT JOIN Feedback f ON f.session_id = s.session_id
    LEFT JOIN AlumniDomain ad ON ad.alumni_id = a.alumni_id
    LEFT JOIN Domain d ON d.domain_id = ad.domain_id
    WHERE a.is_verified = 1
    GROUP BY a.alumni_id
    ORDER BY last_active DESC
    LIMIT 4
  `).all().map(row => ({
    ...row,
    is_verified: Boolean(row.is_verified),
    is_accepting_sessions: Boolean(row.is_accepting_sessions),
    domains: row.domains ? row.domains.split(',').filter(Boolean) : []
  }));

  res.json({
    metrics,
    topMentors,
    trendingDomains,
    upcomingSessions,
    activityFeed,
    recentlyActiveAlumni
  });
});

// ─── Conversations & Messaging ────────────────────────────────────────────────
app.get('/api/conversations', (req, res) => {
  const { role, user_id } = req.query;
  if (!['student', 'alumni'].includes(role) || !user_id) {
    return res.status(400).json({ error: 'role and user_id are required' });
  }

  const whereCol = role === 'student' ? 'c.student_id' : 'c.alumni_id';
  const rows = db.prepare(`
    SELECT
      c.conversation_id,
      c.student_id,
      c.alumni_id,
      c.created_at,
      c.updated_at,
      st.name AS student_name,
      st.department,
      st.batch_year,
      a.name AS alumni_name,
      a.company,
      a.role AS alumni_role,
      (SELECT m.content FROM Message m WHERE m.conversation_id = c.conversation_id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
      (SELECT m.created_at FROM Message m WHERE m.conversation_id = c.conversation_id ORDER BY m.created_at DESC LIMIT 1) AS last_message_at,
      (SELECT COUNT(*) FROM Message m WHERE m.conversation_id = c.conversation_id AND m.is_seen = 0 AND m.sender_role != ?) AS unread_count
    FROM Conversation c
    JOIN Student st ON st.student_id = c.student_id
    JOIN Alumni a ON a.alumni_id = c.alumni_id
    WHERE ${whereCol} = ?
    ORDER BY c.updated_at DESC
  `).all(role, Number(user_id));

  res.json(rows);
});

app.get('/api/conversations/:id/messages', (req, res) => {
  const { role, user_id } = req.query;
  if (!['student', 'alumni'].includes(role) || !user_id) {
    return res.status(400).json({ error: 'role and user_id are required' });
  }

  // Validate membership
  const conv = db.prepare('SELECT * FROM Conversation WHERE conversation_id = ?').get(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });
  const isMember = (role === 'student' && conv.student_id === Number(user_id)) ||
                   (role === 'alumni' && conv.alumni_id === Number(user_id));
  if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

  const messages = db.prepare(`
    SELECT * FROM Message WHERE conversation_id = ? ORDER BY created_at ASC
  `).all(req.params.id);

  res.json({ conversation: conv, messages });
});

app.post('/api/messages', (req, res) => {
  const { conversation_id, sender_role, sender_id, content } = req.body;
  if (!conversation_id || !['student', 'alumni'].includes(sender_role) || !sender_id || !content?.trim()) {
    return res.status(400).json({ error: 'conversation_id, sender_role, sender_id, and content are required' });
  }

  // Validate membership
  const conv = db.prepare('SELECT * FROM Conversation WHERE conversation_id = ?').get(conversation_id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });
  const isMember = (sender_role === 'student' && conv.student_id === Number(sender_id)) ||
                   (sender_role === 'alumni' && conv.alumni_id === Number(sender_id));
  if (!isMember) return res.status(403).json({ error: 'Not a member of this conversation' });

  const sendMsg = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO Message (conversation_id, sender_role, sender_id, content)
      VALUES (?, ?, ?, ?)
    `).run(conversation_id, sender_role, Number(sender_id), content.trim());
    db.prepare(`UPDATE Conversation SET updated_at = datetime('now') WHERE conversation_id = ?`).run(conversation_id);
    return result;
  });

  const result = sendMsg();
  res.status(201).json({
    message_id: result.lastInsertRowid,
    conversation_id,
    sender_role,
    sender_id: Number(sender_id),
    content: content.trim(),
    is_seen: 0,
    created_at: new Date().toISOString()
  });
});

app.patch('/api/messages/seen', (req, res) => {
  const { conversation_id, reader_role } = req.body;
  if (!conversation_id || !['student', 'alumni'].includes(reader_role)) {
    return res.status(400).json({ error: 'conversation_id and reader_role are required' });
  }

  // Mark all messages from the other party as seen
  const result = db.prepare(`
    UPDATE Message SET is_seen = 1
    WHERE conversation_id = ? AND sender_role != ? AND is_seen = 0
  `).run(conversation_id, reader_role);

  res.json({ updated: result.changes });
});

app.get('/api/notifications', (req, res) => {
  const { role, user_id } = req.query;
  if (!['student', 'alumni'].includes(role) || !user_id) {
    return res.status(400).json({ error: 'role and user_id are required' });
  }

  const whereCol = role === 'student' ? 'c.student_id' : 'c.alumni_id';
  const unreadMessages = db.prepare(`
    SELECT COUNT(*) AS count
    FROM Message m
    JOIN Conversation c ON c.conversation_id = m.conversation_id
    WHERE ${whereCol} = ? AND m.sender_role != ? AND m.is_seen = 0
  `).get(Number(user_id), role).count;

  const pendingRequests = role === 'alumni'
    ? db.prepare(`SELECT COUNT(*) AS count FROM MentorshipRequest WHERE alumni_id = ? AND status = 'pending'`).get(Number(user_id)).count
    : 0;

  res.json({ unreadMessages, pendingRequests });
});

app.listen(PORT, () => {
  console.log(`AlumniConnect API running on http://localhost:${PORT}`);
});
