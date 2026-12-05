const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/jobs - Fetch available job listings (or all when include_all=true for Admin)
router.get('/', async (req, res) => {
  try {
    const { category, search, include_all } = req.query;
    const includeAll = include_all === 'true' || include_all === '1';
    const isConnected = db.getIsConnected();

    if (isConnected) {
      let sql = includeAll ? 'SELECT * FROM jobs WHERE 1=1' : 'SELECT * FROM jobs WHERE is_active = TRUE';
      const params = [];

      if (category && category !== 'All') {
        sql += ' AND category = ?';
        params.push(category);
      }
      if (search) {
        sql += ' AND (title LIKE ? OR description LIKE ? OR location LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term);
      }

      sql += ' ORDER BY id DESC';
      const jobs = await db.query(sql, params);
      return res.json({ success: true, data: jobs });
    } else {
      let list = includeAll
        ? [...db.inMemoryStore.jobs]
        : db.inMemoryStore.jobs.filter(j => j.is_active);
      if (category && category !== 'All') {
        list = list.filter(j => j.category.toLowerCase() === category.toLowerCase());
      }
      if (search) {
        const s = search.toLowerCase();
        list = list.filter(j =>
          (j.title || '').toLowerCase().includes(s) ||
          (j.description || '').toLowerCase().includes(s) ||
          (j.location || '').toLowerCase().includes(s)
        );
      }
      return res.json({ success: true, data: list });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching jobs: ' + err.message });
  }
});

// POST /api/jobs - Add new job opening (Admin)
router.post('/', async (req, res) => {
  try {
    const { title, category, location, vacancies, salary_range, contract_period, description, requirements, benefits, is_active } = req.body;
    if (!title || !category || !location) {
      return res.status(400).json({ success: false, message: 'Title, Category and Location are required.' });
    }

    const activeFlag = is_active !== undefined ? Boolean(is_active) : true;
    const isConnected = db.getIsConnected();
    if (isConnected) {
      const sql = `
        INSERT INTO jobs (title, category, location, vacancies, salary_range, contract_period, description, requirements, benefits, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const result = await db.query(sql, [
        title, category, location, parseInt(vacancies || 1, 10),
        salary_range || '', contract_period || '', description || '', requirements || '', benefits || '', activeFlag
      ]);
      return res.status(201).json({ success: true, message: 'Job posting created successfully', id: result.insertId });
    } else {
      const newJob = {
        id: Date.now(),
        title,
        category,
        location,
        vacancies: parseInt(vacancies || 1, 10),
        salary_range: salary_range || '',
        contract_period: contract_period || '',
        description: description || '',
        requirements: requirements || '',
        benefits: benefits || '',
        is_active: activeFlag,
        created_at: new Date().toISOString()
      };
      db.inMemoryStore.jobs.unshift(newJob);
      return res.status(201).json({ success: true, message: 'Job posting created successfully', id: newJob.id });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error creating job: ' + err.message });
  }
});

// PUT /api/jobs/:id - Update job opening (Admin)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, location, vacancies, salary_range, contract_period, description, requirements, benefits, is_active } = req.body;
    if (!title || !category || !location) {
      return res.status(400).json({ success: false, message: 'Title, Category and Location are required.' });
    }

    const isConnected = db.getIsConnected();
    if (isConnected) {
      const sql = `
        UPDATE jobs
        SET title = ?, category = ?, location = ?, vacancies = ?, salary_range = ?, contract_period = ?, description = ?, requirements = ?, benefits = ?, is_active = ?
        WHERE id = ?
      `;
      await db.query(sql, [
        title, category, location, parseInt(vacancies || 1, 10),
        salary_range || '', contract_period || '', description || '', requirements || '', benefits || '',
        is_active !== undefined ? Boolean(is_active) : true, id
      ]);
      return res.json({ success: true, message: 'Job posting updated successfully' });
    } else {
      const job = db.inMemoryStore.jobs.find(j => j.id.toString() === id);
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      Object.assign(job, {
        title, category, location, vacancies: parseInt(vacancies || 1, 10),
        salary_range: salary_range || '', contract_period: contract_period || '',
        description: description || '', requirements: requirements || '', benefits: benefits || '',
        is_active: is_active !== undefined ? Boolean(is_active) : job.is_active
      });
      return res.json({ success: true, message: 'Job posting updated successfully' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating job: ' + err.message });
  }
});

// PATCH /api/jobs/:id/status - Approve/Publish or Unpublish job opening (Admin)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    const activeFlag = Boolean(is_active);
    const isConnected = db.getIsConnected();

    if (isConnected) {
      await db.query('UPDATE jobs SET is_active = ? WHERE id = ?', [activeFlag, id]);
      return res.json({ success: true, message: activeFlag ? 'Job approved and published' : 'Job unpublished', is_active: activeFlag });
    } else {
      const job = db.inMemoryStore.jobs.find(j => j.id.toString() === id);
      if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
      job.is_active = activeFlag;
      return res.json({ success: true, message: activeFlag ? 'Job approved and published' : 'Job unpublished', is_active: activeFlag });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating job status: ' + err.message });
  }
});

// DELETE /api/jobs/:id - Delete job opening (Admin)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const isConnected = db.getIsConnected();

    if (isConnected) {
      await db.query('DELETE FROM jobs WHERE id = ?', [id]);
      return res.json({ success: true, message: 'Job deleted successfully' });
    } else {
      const idx = db.inMemoryStore.jobs.findIndex(j => j.id.toString() === id);
      if (idx === -1) return res.status(404).json({ success: false, message: 'Job not found' });
      db.inMemoryStore.jobs.splice(idx, 1);
      return res.json({ success: true, message: 'Job deleted successfully' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting job: ' + err.message });
  }
});

module.exports = router;
