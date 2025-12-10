const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const { auth, adminOnly } = require('../middleware/auth');

// list users (protected)
router.get('/', auth, async (req, res) => {
    const [rows] = await db.query('SELECT id, username, email, role, created_at FROM users');
    res.json(rows);
});

// create user (admin only)
router.post('/', auth, adminOnly, async (req, res) => {
    const { username, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 10);
    try {
        await db.query('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)', [username, email, hash, role || 'editor']);
        res.json({ message: 'User created' });
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: 'Create failed', error: err.message });
    }
});

// update user (admin)
router.put('/:id', auth, adminOnly, async (req, res) => {
    const { username, email, role } = req.body;
    const { id } = req.params;
    try {
        await db.query('UPDATE users SET username=?, email=?, role=? WHERE id=?', [username, email, role, id]);
        res.json({ message: 'Updated' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// delete user (admin)
router.delete('/:id', auth, adminOnly, async (req, res) => {
    const { id } = req.params;
    await db.query('DELETE FROM users WHERE id=?', [id]);
    res.json({ message: 'Deleted' });
});

module.exports = router;
