const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    console.log("Login Request:", req.body);

    try {
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);

        console.log("DB Result:", rows);

        const user = rows[0];
        if (!user) return res.status(401).json({ message: 'Invalid credentials (user not found)' });

        const ok = await bcrypt.compare(password, user.password);
        console.log("Password Compare:", ok);

        if (!ok) return res.status(401).json({ message: 'Invalid credentials (wrong password)' });

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            user: { id: user.id, username: user.username, email: user.email, role: user.role }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});


module.exports = router;
