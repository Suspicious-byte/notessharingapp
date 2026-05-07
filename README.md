# 📝 Notes — A Collaborative Note-Sharing App

A beautiful, full-stack note-taking and sharing application inspired by Google Keep and Apple Notes. Create accounts, take notes, and share them with other users in real time.

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Express](https://img.shields.io/badge/Express-5-black?logo=express)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- **User Authentication** — Sign up and sign in with email & password (JWT-based sessions, bcrypt-hashed passwords)
- **Create & Edit Notes** — Rich note input with titles, body text, and color coding
- **Pin, Archive & Trash** — Organize your notes just like Google Keep
- **Color Coding** — 9 beautiful color options to categorize your notes visually
- **Share Notes** — Share any note with another registered user by email; they'll see it on their dashboard
- **Search** — Instantly filter notes by title or content
- **Grid / List View** — Toggle between a masonry grid and a single-column list layout
- **Dark / Light Mode** — Switch themes from Settings (defaults to light mode)
- **Responsive Design** — Works great on desktop with a collapsible sidebar
- **Persistent Storage** — All data is stored in a local SQLite database

---

## 🛠️ Tech Stack

| Layer      | Technology                  |
| ---------- | --------------------------- |
| Frontend   | React 19 + Vite             |
| Styling    | Vanilla CSS (custom design) |
| Icons      | Lucide React                |
| Backend    | Express 5 (Node.js)         |
| Database   | SQLite 3                    |
| Auth       | JWT + bcrypt                |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/notessharingapp.git
cd notessharingapp

# Install dependencies
npm install
```

### Running the App

```bash
npm run dev
```

This starts **both** the frontend (Vite on `http://localhost:5173`) and the backend (Express on `http://localhost:3001`) concurrently.

---

## 📂 Project Structure

```
notessharingapp/
├── public/
│   └── notes.svg           # App favicon
├── src/
│   ├── App.jsx              # Main application (all components)
│   ├── App.css              # Component & layout styles
│   ├── index.css            # Global styles & theme variables
│   └── main.jsx             # React entry point
├── server.js                # Express backend (API + SQLite)
├── database.sqlite          # SQLite database (auto-created on first run)
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description              | Auth Required |
| ------ | ------------------------- | ------------------------ | ------------- |
| POST   | `/api/signup`             | Create a new account     | No            |
| POST   | `/api/login`              | Sign in                  | No            |
| GET    | `/api/notes`              | Get all notes (own + shared) | Yes       |
| POST   | `/api/notes`              | Create a new note        | Yes           |
| PUT    | `/api/notes/:id`          | Update a note            | Yes           |
| DELETE | `/api/notes/:id`          | Permanently delete a note| Yes           |
| POST   | `/api/notes/:id/share`    | Share a note by email    | Yes           |

---

## 🤝 How Sharing Works

1. Create a note on your dashboard
2. Click the **Share** icon on the note card
3. Enter the **email address** of another registered user
4. They will see the shared note on their dashboard with a "Shared by" indicator

---

## 📜 License

This project is licensed under the MIT License.
