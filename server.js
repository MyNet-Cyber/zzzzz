const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Database setup (SQLite in-memory for demo)
const db = new sqlite3.Database(':memory:', (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
        process.exit(1);
    }
    console.log('Connected to the SQLite database.');
});

// Create a simple table
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS status (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        message TEXT NOT NULL
    )`, (err) => {
        if (err) console.error('Status table error:', err.message);
        else db.run(`INSERT INTO status (message) VALUES ('API is running!')`);
    });
});

// Serve the main page
app.get('/', (req, res) => {
    console.log('Serving main page');
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Simple API endpoint
app.get('/api/status', (req, res) => {
    db.get(`SELECT message FROM status LIMIT 1`, [], (err, row) => {
        if (err) {
            console.error('Status fetch error:', err.message);
            return res.status(500).json({ status: 'Database error' });
        }
        res.json({ status: row ? row.message : 'No status found' });
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
