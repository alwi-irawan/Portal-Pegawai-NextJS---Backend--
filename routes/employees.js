const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// list employees
router.get('/', auth, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM employees ORDER BY id DESC');
    res.json(rows);
});

// get single
router.get('/:id', auth, async (req, res) => {
    const [rows] = await db.query('SELECT * FROM employees WHERE id=?', [req.params.id]);
    res.json(rows[0]);
});

// create (with photo)
router.post('/', auth, upload.single('photo'), async (req, res) => {
    const { full_name, position, phone, email } = req.body;
    const photo = req.file ? req.file.filename : null;
    await db.query('INSERT INTO employees (full_name, position, phone, email, photo) VALUES (?,?,?,?,?)', [full_name, position, phone, email, photo]);
    res.json({ message: 'Created' });
});

// update (optionally new photo)
router.put('/:id', auth, upload.single('photo'), async (req, res) => {
    const { full_name, position, phone, email } = req.body;
    const photo = req.file ? req.file.filename : null;
    if (photo) {
        await db.query('UPDATE employees SET full_name=?, position=?, phone=?, email=?, photo=? WHERE id=?', [full_name, position, phone, email, photo, req.params.id]);
    } else {
        await db.query('UPDATE employees SET full_name=?, position=?, phone=?, email=? WHERE id=?', [full_name, position, phone, email, req.params.id]);
    }
    res.json({ message: 'Updated' });
});

// delete
router.delete('/:id', auth, async (req, res) => {
    await db.query('DELETE FROM employees WHERE id=?', [req.params.id]);
    res.json({ message: 'Deleted' });
});

module.exports = router;
