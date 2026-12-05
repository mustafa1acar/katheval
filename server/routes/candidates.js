const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../db');

const TOKEN_SECRET = process.env.CANDIDATE_TOKEN_SECRET || process.env.ADMIN_PASSWORD || 'katheval-candidate-secret-2026';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function signCandidateToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyCandidateToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

async function getApplicationsByEmail(email) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (!cleanEmail) return [];
  if (db.getIsConnected()) {
    return await db.query(
      'SELECT id, candidate_code, full_name, email, phone, profession, desired_country, status, created_at FROM candidates WHERE LOWER(email) = ? ORDER BY id DESC',
      [cleanEmail]
    );
  }
  return db.inMemoryStore.candidates.filter(c => (c.email || '').trim().toLowerCase() === cleanEmail);
}

// POST /api/candidates/auth/signup - Worker account registration
router.post('/auth/signup', async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!full_name || !cleanEmail || !password) {
      return res.status(400).json({ success: false, message: 'Full name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const password_hash = hashPassword(password);
    const isConnected = db.getIsConnected();
    let user = null;

    if (isConnected) {
      const existing = await db.query('SELECT id FROM candidate_accounts WHERE LOWER(email) = ?', [cleanEmail]);
      if (existing && existing.length > 0) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists. Please log in.' });
      }
      const result = await db.query(
        'INSERT INTO candidate_accounts (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
        [full_name.trim(), cleanEmail, (phone || '').trim(), password_hash]
      );
      user = { id: result.insertId, full_name: full_name.trim(), email: cleanEmail, phone: (phone || '').trim() };
    } else {
      const existing = db.inMemoryStore.candidate_accounts.find(u => u.email === cleanEmail);
      if (existing) {
        return res.status(409).json({ success: false, message: 'An account with this email already exists. Please log in.' });
      }
      user = {
        id: Date.now(),
        full_name: full_name.trim(),
        email: cleanEmail,
        phone: (phone || '').trim(),
        password_hash,
        created_at: new Date().toISOString()
      };
      db.inMemoryStore.candidate_accounts.push(user);
    }

    const safeUser = { id: user.id, full_name: user.full_name, email: user.email, phone: user.phone };
    const token = signCandidateToken(safeUser);
    const applications = await getApplicationsByEmail(cleanEmail);

    return res.status(201).json({ success: true, token, user: safeUser, applications });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Signup failed: ' + err.message });
  }
});

// POST /api/candidates/auth/login - Worker login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    let account = null;
    if (db.getIsConnected()) {
      const rows = await db.query('SELECT * FROM candidate_accounts WHERE LOWER(email) = ?', [cleanEmail]);
      account = rows && rows[0];
    } else {
      account = db.inMemoryStore.candidate_accounts.find(u => u.email === cleanEmail);
    }

    if (!account || !verifyPassword(password, account.password_hash)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const safeUser = { id: account.id, full_name: account.full_name, email: account.email, phone: account.phone };
    const token = signCandidateToken(safeUser);
    const applications = await getApplicationsByEmail(cleanEmail);

    return res.json({ success: true, token, user: safeUser, applications });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Login failed: ' + err.message });
  }
});

// GET /api/candidates/auth/me - Fetch current worker profile & application statuses
router.get('/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const decoded = verifyCandidateToken(token);
    if (!decoded || !decoded.email) {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }

    const applications = await getApplicationsByEmail(decoded.email);
    return res.json({
      success: true,
      user: { id: decoded.id, full_name: decoded.full_name, email: decoded.email, phone: decoded.phone },
      applications
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load profile: ' + err.message });
  }
});

// Helper to generate candidate tracking code
function generateCandidateCode() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `KATH-${year}-${randomNum}`;
}

// POST /api/candidates - Save candidate text CV & Passport information
router.post('/', async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      profession,
      experience_years,
      desired_country,
      education_level,
      // Passport Text Details
      passport_number,
      passport_full_name,
      passport_nationality,
      passport_dob,
      passport_issue_date,
      passport_expiry_date,
      passport_place_of_issue,
      passport_additional_notes,
      // CV Text Details
      cv_summary,
      cv_work_experience,
      cv_education_details,
      cv_skills_list,
      cv_certifications,
      cv_languages
    } = req.body;

    if (!full_name || !email || !phone || !profession || !passport_number || !passport_nationality) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing: full_name, email, phone, profession, passport_number, and passport_nationality are required.'
      });
    }

    // Helper to sanitize dates for MySQL DATE column
    const sanitizeDate = (val) => {
      if (!val || typeof val !== 'string' || !val.trim()) return null;
      const trimmed = val.trim();
      return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
    };

    const cleanDob = sanitizeDate(passport_dob);
    const cleanIssueDate = sanitizeDate(passport_issue_date);
    const cleanExpiryDate = sanitizeDate(passport_expiry_date);
    const cleanExpYears = parseInt(experience_years || 0, 10) || 0;

    const candidate_code = generateCandidateCode();
    const isConnected = db.getIsConnected();

    if (isConnected) {
      const sql = `
        INSERT INTO candidates (
          candidate_code, full_name, email, phone, profession, experience_years,
          desired_country, education_level, status,
          passport_number, passport_full_name, passport_nationality, passport_dob,
          passport_issue_date, passport_expiry_date, passport_place_of_issue, passport_additional_notes,
          cv_summary, cv_work_experience, cv_education_details, cv_skills_list, cv_certifications, cv_languages
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending Review', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const result = await db.query(sql, [
        candidate_code,
        (full_name || '').trim(),
        (email || '').trim(),
        (phone || '').trim(),
        (profession || '').trim(),
        cleanExpYears,
        (desired_country || 'Any').trim(),
        (education_level || 'General').trim(),
        (passport_number || '').trim(),
        (passport_full_name || full_name || '').trim(),
        (passport_nationality || '').trim(),
        cleanDob,
        cleanIssueDate,
        cleanExpiryDate,
        (passport_place_of_issue || '').trim(),
        (passport_additional_notes || '').trim(),
        (cv_summary || '').trim(),
        (cv_work_experience || '').trim(),
        (cv_education_details || '').trim(),
        (cv_skills_list || '').trim(),
        (cv_certifications || '').trim(),
        (cv_languages || '').trim()
      ]);

      console.log(`[Candidate Application] Successfully recorded job applicant to MySQL: ${candidate_code} (${full_name} - ${profession}, DB ID: ${result.insertId})`);

      return res.status(201).json({
        success: true,
        message: 'Candidate application and text-based CV & Passport submitted successfully!',
        candidate_code,
        id: result.insertId,
        storage: 'MySQL Database'
      });
    } else {
      // In-memory fallback if MySQL temporarily disconnected
      console.warn(`[Candidate Application] Stored candidate ${candidate_code} in Resilient Memory Store (MySQL is reconnecting...)`);
      const newCandidate = {
        id: db.inMemoryStore.candidates.length + 1,
        candidate_code,
        full_name: (full_name || '').trim(),
        email: (email || '').trim(),
        phone: (phone || '').trim(),
        profession: (profession || '').trim(),
        experience_years: cleanExpYears,
        desired_country: desired_country || 'Any',
        education_level: education_level || 'General',
        status: 'Pending Review',
        passport_number: (passport_number || '').trim(),
        passport_full_name: (passport_full_name || full_name || '').trim(),
        passport_nationality: (passport_nationality || '').trim(),
        passport_dob: cleanDob,
        passport_issue_date: cleanIssueDate,
        passport_expiry_date: cleanExpiryDate,
        passport_place_of_issue: passport_place_of_issue || '',
        passport_additional_notes: passport_additional_notes || '',
        cv_summary: cv_summary || '',
        cv_work_experience: cv_work_experience || '',
        cv_education_details: cv_education_details || '',
        cv_skills_list: cv_skills_list || '',
        cv_certifications: cv_certifications || '',
        cv_languages: cv_languages || '',
        created_at: new Date().toISOString()
      };
      db.inMemoryStore.candidates.unshift(newCandidate);

      return res.status(201).json({
        success: true,
        message: 'Candidate application and text-based CV & Passport submitted successfully!',
        candidate_code,
        id: newCandidate.id,
        storage: 'In-Memory Resilient Store'
      });
    }
  } catch (err) {
    console.error('[Error saving candidate to MySQL]', err);
    return res.status(500).json({ success: false, message: 'Server error saving candidate: ' + err.message });
  }
});

// GET /api/candidates - Search & List candidates
router.get('/', async (req, res) => {
  try {
    const { search, status, profession } = req.query;
    const isConnected = db.getIsConnected();

    if (isConnected) {
      let sql = 'SELECT * FROM candidates WHERE 1=1';
      const params = [];

      if (search) {
        sql += ' AND (full_name LIKE ? OR candidate_code LIKE ? OR passport_number LIKE ? OR profession LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
      }
      if (status && status !== 'All') {
        sql += ' AND status = ?';
        params.push(status);
      }
      if (profession && profession !== 'All') {
        sql += ' AND profession LIKE ?';
        params.push(`%${profession}%`);
      }

      sql += ' ORDER BY id DESC';
      const candidates = await db.query(sql, params);
      return res.json({ success: true, data: candidates, storage: 'MySQL Database' });
    } else {
      let list = [...db.inMemoryStore.candidates];
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(c =>
          c.full_name.toLowerCase().includes(s) ||
          c.candidate_code.toLowerCase().includes(s) ||
          c.passport_number.toLowerCase().includes(s) ||
          c.profession.toLowerCase().includes(s)
        );
      }
      if (status && status !== 'All') {
        list = list.filter(c => c.status === status);
      }
      if (profession && profession !== 'All') {
        list = list.filter(c => c.profession.toLowerCase().includes(profession.toLowerCase()));
      }
      return res.json({ success: true, data: list, storage: 'In-Memory Resilient Store' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving candidates: ' + err.message });
  }
});

// GET /api/candidates/:id - Get detailed candidate by ID or Candidate Code
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isConnected = db.getIsConnected();

    if (isConnected) {
      const candidates = await db.query(
        'SELECT * FROM candidates WHERE id = ? OR candidate_code = ?',
        [id, id]
      );
      if (candidates && candidates.length > 0) {
        return res.json({ success: true, data: candidates[0] });
      }
      return res.status(404).json({ success: false, message: 'Candidate record not found' });
    } else {
      const candidate = db.inMemoryStore.candidates.find(c => c.id.toString() === id || c.candidate_code === id);
      if (candidate) {
        return res.json({ success: true, data: candidate });
      }
      return res.status(404).json({ success: false, message: 'Candidate record not found' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching candidate: ' + err.message });
  }
});

// PUT /api/candidates/:id/status - Update candidate application status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const isConnected = db.getIsConnected();

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    if (isConnected) {
      await db.query('UPDATE candidates SET status = ? WHERE id = ?', [status, id]);
      return res.json({ success: true, message: `Candidate status updated to ${status}` });
    } else {
      const candidate = db.inMemoryStore.candidates.find(c => c.id.toString() === id);
      if (candidate) {
        candidate.status = status;
        return res.json({ success: true, message: `Candidate status updated to ${status}` });
      }
      return res.status(404).json({ success: false, message: 'Candidate not found' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating candidate status: ' + err.message });
  }
});

module.exports = router;
