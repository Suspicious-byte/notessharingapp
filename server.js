import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new sqlite3.Database(join(__dirname, 'database.sqlite'));

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'super-secret-key-for-hackathon-only';

// Initialize Database
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT,
      name TEXT
    )
  `);
  
  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      title TEXT,
      body TEXT,
      color TEXT,
      isPinned INTEGER DEFAULT 0,
      isArchived INTEGER DEFAULT 0,
      isTrashed INTEGER DEFAULT 0,
      createdAt TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS shared_notes (
      note_id TEXT,
      shared_with_user_id INTEGER,
      FOREIGN KEY(note_id) REFERENCES notes(id),
      FOREIGN KEY(shared_with_user_id) REFERENCES users(id),
      PRIMARY KEY(note_id, shared_with_user_id)
    )
  `);
});

// Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/signup', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.run('INSERT INTO users (email, password, name) VALUES (?, ?, ?)', [email, hashedPassword, name || email.split('@')[0]], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email already exists' });
        return res.status(500).json({ error: err.message });
      }
      
      const token = jwt.sign({ id: this.lastID, email, name: name || email.split('@')[0] }, JWT_SECRET);
      res.json({ token, user: { id: this.lastID, email, name: name || email.split('@')[0] } });
    });
  } catch (error) {
    res.status(500).json({ error: 'Error hashing password' });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(400).json({ error: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  });
});

// Note Routes
app.get('/api/notes', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  // Get notes owned by user or shared with user
  const query = `
    SELECT DISTINCT n.*, 
           (CASE WHEN n.user_id = ? THEN 1 ELSE 0 END) as isOwner,
           u.email as ownerEmail
    FROM notes n
    LEFT JOIN shared_notes sn ON n.id = sn.note_id
    LEFT JOIN users u ON n.user_id = u.id
    WHERE n.user_id = ? OR sn.shared_with_user_id = ?
    ORDER BY n.createdAt DESC
  `;
  
  db.all(query, [userId, userId, userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Convert boolean integers back to true/false for frontend
    const formattedNotes = rows.map(note => ({
      ...note,
      isPinned: Boolean(note.isPinned),
      isArchived: Boolean(note.isArchived),
      isTrashed: Boolean(note.isTrashed),
      isOwner: Boolean(note.isOwner)
    }));
    
    res.json(formattedNotes);
  });
});

app.post('/api/notes', authenticateToken, (req, res) => {
  const { id, title, body, color, isPinned, isArchived, isTrashed, createdAt } = req.body;
  const userId = req.user.id;

  db.run(
    `INSERT INTO notes (id, user_id, title, body, color, isPinned, isArchived, isTrashed, createdAt) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, userId, title, body, color, isPinned ? 1 : 0, isArchived ? 1 : 0, isTrashed ? 1 : 0, createdAt],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id });
    }
  );
});

app.put('/api/notes/:id', authenticateToken, (req, res) => {
  const { title, body, color, isPinned, isArchived, isTrashed } = req.body;
  const noteId = req.params.id;
  const userId = req.user.id;

  // For simplicity, allow anyone who has access (owner or shared) to edit. 
  // In a stricter app, maybe only owner can edit.
  db.run(
    `UPDATE notes SET title = ?, body = ?, color = ?, isPinned = ?, isArchived = ?, isTrashed = ? WHERE id = ?`,
    [title, body, color, isPinned ? 1 : 0, isArchived ? 1 : 0, isTrashed ? 1 : 0, noteId],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.delete('/api/notes/:id', authenticateToken, (req, res) => {
  const noteId = req.params.id;
  
  db.run('DELETE FROM notes WHERE id = ?', [noteId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    // Also delete references in shared_notes
    db.run('DELETE FROM shared_notes WHERE note_id = ?', [noteId]);
    res.json({ success: true });
  });
});

app.post('/api/notes/:id/share', authenticateToken, (req, res) => {
  const noteId = req.params.id;
  const { email } = req.body;
  const userId = req.user.id;

  // Find user by email
  db.get('SELECT id FROM users WHERE email = ?', [email], (err, userToShareWith) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!userToShareWith) return res.status(404).json({ error: 'User not found with that email' });
    if (userToShareWith.id === userId) return res.status(400).json({ error: 'Cannot share with yourself' });

    // Ensure only owner can share
    db.get('SELECT user_id FROM notes WHERE id = ?', [noteId], (err, note) => {
      if (err || !note) return res.status(500).json({ error: 'Note not found' });
      if (note.user_id !== userId) return res.status(403).json({ error: 'Only the owner can share this note' });

      db.run('INSERT OR IGNORE INTO shared_notes (note_id, shared_with_user_id) VALUES (?, ?)', 
        [noteId, userToShareWith.id], 
        function(err) {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ success: true, message: 'Shared successfully' });
      });
    });
  });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
