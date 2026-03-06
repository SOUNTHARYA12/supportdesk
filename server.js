const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// ================= DATABASE CONNECTION =================
const db = mysql.createConnection({
    host: '127.0.0.1',   // safer than localhost
    user: 'root',
    password: '',       // XAMPP default
    database: 'student_support',
    port: 3306
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('Connected to MySQL Database.');
    }
});

// ================= USER REGISTRATION =================
app.post('/register', (req, res) => {
    const { name, email, studentId, password } = req.body;

    if (!name || !email || !studentId || !password) {
        return res.status(400).json({ message: "All fields are required." });
    }

    const sql = `
        INSERT INTO users (name, email, student_id, password, role)
        VALUES (?, ?, ?, ?, 'student')
    `;

    db.query(sql, [name, email, studentId, password], (err, result) => {
        if (err) {
            console.error("Registration Error:", err.message);
            return res.status(400).json({
                message: "Registration failed. Email might already exist."
            });
        }

        res.status(201).json({
            message: "User registered successfully"
        });
    });
});

// ================= USER LOGIN =================
app.post('/login', (req, res) => {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
        return res.status(400).json({
            message: "Email, password and role are required."
        });
    }

    const sql = `
        SELECT * FROM users
        WHERE email = ? AND password = ? AND role = ?
    `;

    db.query(sql, [email, password, role], (err, results) => {
        if (err) {
            console.error("Login Error:", err.message);
            return res.status(500).json({
                message: "Database error occurred."
            });
        }

        if (results.length > 0) {
            res.status(200).json({
                message: "Login successful",
                user: results[0]
            });
        } else {
            res.status(401).json({
                message: "Invalid credentials. Please register first."
            });
        }
    });
});

// ================= CREATE TICKET =================
app.post('/tickets', (req, res) => {
    const { title, description, category, priority } = req.body;

    if (!title || !description) {
        return res.status(400).json({
            message: "Title and description are required."
        });
    }

    const sql = `
        INSERT INTO tickets (title, description, category, priority, status)
        VALUES (?, ?, ?, ?, 'open')
    `;

    db.query(sql, [title, description, category, priority], (err, result) => {
        if (err) {
            console.error("Ticket Insert Error:", err.message);
            return res.status(500).json({
                message: "Database submission failed."
            });
        }

        res.status(201).json({
            message: "Ticket created successfully"
        });
    });
});

// ================= GET ALL TICKETS =================
app.get('/tickets', (req, res) => {
    db.query('SELECT * FROM tickets ORDER BY id DESC', (err, results) => {
        if (err) {
            console.error("Fetch Error:", err.message);
            return res.status(500).json({
                message: "Failed to fetch tickets."
            });
        }

        res.json(results);
    });
});

// ================= UPDATE TICKET STATUS =================
app.put('/tickets/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const sql = "UPDATE tickets SET status = ? WHERE id = ?";

    db.query(sql, [status, id], (err, result) => {
        if (err) {
            console.error("Update Error:", err.message);
            return res.status(500).json({
                message: "Failed to update ticket."
            });
        }

        res.json({
            message: "Ticket updated successfully"
        });
    });
});

// ================= DELETE TICKET =================
app.delete('/tickets/:id', (req, res) => {
    const { id } = req.params;

    const sql = "DELETE FROM tickets WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error("Delete Error:", err.message);
            return res.status(500).json({
                message: "Failed to delete ticket."
            });
        }

        res.json({
            message: "Ticket deleted successfully"
        });
    });
});

// ================= START SERVER =================
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});