import React, { useState, useEffect } from 'react';
import { Menu, Search, RefreshCw, Settings, Grid, List, Bell, Archive, Trash2, StickyNote, Image as ImageIcon, Palette, MoreVertical, Pin, Share2, CornerUpLeft, User, LogOut } from 'lucide-react';
import './App.css';

// --- Constants ---
const NOTE_COLORS = [
  'var(--note-color-1)',
  'var(--note-color-2)',
  'var(--note-color-3)',
  'var(--note-color-4)',
  'var(--note-color-5)',
  'var(--note-color-6)',
  'var(--note-color-7)',
  'var(--note-color-8)',
  'var(--note-color-9)'
];

const API_URL = 'http://localhost:3001/api';

// --- Components ---

const Login = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isSignUp ? '/signup' : '/login';
    const body = isSignUp ? { email, password, name } : { email, password };

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      
      localStorage.setItem('notes_token', data.token);
      localStorage.setItem('notes_user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)' }}>
      <div style={{ 
        width: '100%', maxWidth: '400px', padding: '40px', 
        backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', alignItems: 'center'
      }}>
        <StickyNote size={48} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
        <h1 style={{ marginBottom: '32px', fontSize: '24px' }}>{isSignUp ? 'Create an Account' : 'Sign in to Notes Hub'}</h1>
        
        {error && <div style={{ color: 'var(--danger)', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isSignUp && (
            <input 
              type="text" 
              placeholder="Your Name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '16px'
              }}
            />
          )}
          <input 
            type="email" 
            placeholder="Email address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '16px'
            }}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: '12px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: '16px'
            }}
            required
          />
          <button 
            type="submit"
            style={{
              marginTop: '16px', padding: '12px', borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--accent-primary)', color: 'var(--bg-primary)', 
              fontSize: '16px', fontWeight: '600', cursor: 'pointer'
            }}
            className="add-btn"
          >
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <p style={{ marginTop: '24px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}
          <button 
            onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
            style={{ marginLeft: '8px', color: 'var(--accent-primary)', textDecoration: 'underline' }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
};

const Header = ({ toggleSidebar, searchQuery, setSearchQuery, onRefresh, isRefreshing, onSettings, onAccount, isListView, toggleListView, user }) => (
  <header className="header">
    <div className="header-left">
      <button className="menu-button" onClick={toggleSidebar}>
        <Menu size={24} />
      </button>
      <div className="logo-container">
        <StickyNote className="logo-icon" size={28} />
        <span className="logo-text">Notes Hub</span>
      </div>
    </div>
    
    <div className="search-container">
      <div className="search-bar">
        <Search className="search-icon" size={20} />
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
    </div>
    
    <div className="header-right">
      <button className="icon-button" onClick={onRefresh}>
        <RefreshCw size={20} className={isRefreshing ? "spinning" : ""} />
      </button>
      <button className="icon-button" onClick={toggleListView}>
        {isListView ? <Grid size={20} /> : <List size={20} />}
      </button>
      <button className="icon-button" onClick={onSettings}><Settings size={20} /></button>
      <div className="avatar" onClick={onAccount}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
    </div>
  </header>
);

const Sidebar = ({ isCollapsed, activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'notes', icon: <StickyNote size={24} />, label: 'Notes' },
    { id: 'archive', icon: <Archive size={24} />, label: 'Archive' },
    { id: 'trash', icon: <Trash2 size={24} />, label: 'Trash' }
  ];

  return (
    <nav className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      {navItems.map(item => (
        <div 
          key={item.id}
          className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
          onClick={() => setActiveTab(item.id)}
        >
          <div className="nav-icon">{item.icon}</div>
          <span className="nav-text">{item.label}</span>
        </div>
      ))}
    </nav>
  );
};

const ColorPicker = ({ selectedColor, onChangeColor, onClose }) => {
  return (
    <div className="color-picker" onMouseLeave={onClose}>
      {NOTE_COLORS.map((color, index) => (
        <div
          key={index}
          className={`color-circle ${selectedColor === color ? 'selected' : ''}`}
          style={{ backgroundColor: color }}
          onClick={(e) => {
            e.stopPropagation();
            onChangeColor(color);
            onClose();
          }}
        />
      ))}
    </div>
  );
};

const NoteInput = ({ onAddNote }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState(NOTE_COLORS[0]);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleClose = () => {
    if (title.trim() || body.trim()) {
      onAddNote({
        id: Date.now().toString(),
        title: title.trim(),
        body: body.trim(),
        color,
        isPinned: false,
        isArchived: false,
        isTrashed: false,
        createdAt: new Date().toISOString()
      });
    }
    setTitle('');
    setBody('');
    setColor(NOTE_COLORS[0]);
    setIsExpanded(false);
    setShowColorPicker(false);
  };

  return (
    <div className={`note-input-wrapper ${isExpanded ? 'expanded' : ''}`} style={{ backgroundColor: color }}>
      <div className="note-input-form">
        <input
          type="text"
          className="note-title-input"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="note-body-input"
          placeholder="Take a note..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onClick={() => setIsExpanded(true)}
          rows={isExpanded ? 3 : 1}
        />
        
        <div className="note-input-actions">
          <div className="action-buttons">
            <button className="icon-button" title="Add Image"><ImageIcon size={18} /></button>
            <div style={{ position: 'relative' }}>
              <button 
                className="icon-button" 
                title="Change Color"
                onClick={() => setShowColorPicker(!showColorPicker)}
              >
                <Palette size={18} />
              </button>
              {showColorPicker && (
                <ColorPicker 
                  selectedColor={color} 
                  onChangeColor={setColor} 
                  onClose={() => setShowColorPicker(false)} 
                />
              )}
            </div>
            <button className="icon-button" title="Archive"><Archive size={18} /></button>
            <button className="icon-button" title="More"><MoreVertical size={18} /></button>
          </div>
          <button className="close-btn" onClick={handleClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const NoteCard = ({ note, onEdit, onDelete, onRestore, onArchive, onPin, onChangeColor, onShare }) => {
  const [showColorPicker, setShowColorPicker] = useState(false);

  return (
    <div 
      className="note-card" 
      style={{ backgroundColor: note.color || NOTE_COLORS[0] }}
      onClick={() => {
        if (!note.isTrashed) onEdit(note);
      }}
    >
      {!note.isTrashed && (
        <Pin 
          className={`pin-icon ${note.isPinned ? 'pinned' : ''}`} 
          size={20} 
          fill={note.isPinned ? "currentColor" : "none"}
          onClick={(e) => {
            e.stopPropagation();
            onPin(note);
          }}
        />
      )}
      {note.title && <div className="note-card-title">{note.title}</div>}
      <div className="note-card-body">{note.body}</div>
      
      {/* Show shared indicator if not owner */}
      {!note.isOwner && note.ownerEmail && (
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <User size={12} /> Shared by {note.ownerEmail}
        </div>
      )}

      <div className="note-card-actions" onClick={(e) => e.stopPropagation()}>
        {note.isTrashed ? (
          <>
            <button className="icon-button" title="Restore" onClick={() => onRestore(note)}><CornerUpLeft size={16} /></button>
            <button className="icon-button" title="Delete Forever" onClick={() => onDelete(note.id, true)}><Trash2 size={16} /></button>
          </>
        ) : (
          <>
            <button className="icon-button" title="Remind me"><Bell size={16} /></button>
            {note.isOwner && (
              <button className="icon-button" title="Collaborator" onClick={() => onShare(note)}><Share2 size={16} /></button>
            )}
            <div style={{ position: 'relative' }}>
              <button className="icon-button" title="Change Color" onClick={() => setShowColorPicker(!showColorPicker)}><Palette size={16} /></button>
              {showColorPicker && (
                <ColorPicker selectedColor={note.color} onChangeColor={(c) => onChangeColor(note, c)} onClose={() => setShowColorPicker(false)} />
              )}
            </div>
            <button className="icon-button" title="Add Image"><ImageIcon size={16} /></button>
            <button className="icon-button" title={note.isArchived ? "Unarchive" : "Archive"} onClick={() => onArchive(note)}><Archive size={16} /></button>
            <button className="icon-button" title="Trash" onClick={() => onDelete(note.id)}><Trash2 size={16} /></button>
          </>
        )}
      </div>
    </div>
  );
};

const EditModal = ({ note, onClose, onSave, onArchive, onDelete }) => {
  const [title, setTitle] = useState(note?.title || '');
  const [body, setBody] = useState(note?.body || '');
  const [color, setColor] = useState(note?.color || NOTE_COLORS[0]);
  const [showColorPicker, setShowColorPicker] = useState(false);

  if (!note) return null;

  const handleSave = () => {
    onSave({ ...note, title, body, color });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleSave}>
      <div className="modal-content" style={{ backgroundColor: color }} onClick={(e) => e.stopPropagation()}>
        <div className="note-input-form">
          <input type="text" className="note-title-input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="note-body-input" placeholder="Take a note..." value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="note-input-actions" style={{ display: 'flex' }}>
            <div className="action-buttons">
              <button className="icon-button" title="Remind me"><Bell size={18} /></button>
              <div style={{ position: 'relative' }}>
                <button className="icon-button" title="Change Color" onClick={() => setShowColorPicker(!showColorPicker)}><Palette size={18} /></button>
                {showColorPicker && <ColorPicker selectedColor={color} onChangeColor={setColor} onClose={() => setShowColorPicker(false)} />}
              </div>
              <button className="icon-button" title="Add Image"><ImageIcon size={18} /></button>
              <button className="icon-button" title="Archive" onClick={() => { onArchive(note); onClose(); }}><Archive size={18} /></button>
              <button className="icon-button" title="Trash" onClick={() => { onDelete(note.id); onClose(); }}><Trash2 size={18} /></button>
            </div>
            <button className="close-btn" onClick={handleSave}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShareModal = ({ note, onClose, onShareSubmit }) => {
  const [email, setEmail] = useState('');

  if (!note) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)' }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>Share with others</h2>
        <div style={{ marginBottom: '24px' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>
            Note: {note.title ? `"${note.title}"` : 'Untitled note'}
          </p>
          <input
            type="email"
            placeholder="Enter user email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)', marginTop: '8px'
            }}
            autoFocus
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: 'var(--radius-sm)', backgroundColor: 'transparent' }} className="close-btn">Cancel</button>
          <button 
            onClick={() => { if(email.trim()) onShareSubmit(note.id, email); }}
            style={{ padding: '8px 16px', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--accent-primary)', color: 'var(--bg-primary)', fontWeight: '600' }}
            className="add-btn"
          >Share</button>
        </div>
      </div>
    </div>
  );
};

const SettingsModal = ({ isOpen, onClose, isDarkMode, toggleDarkMode }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ padding: '24px', backgroundColor: 'var(--bg-secondary)' }} onClick={e => e.stopPropagation()}>
        <h2 style={{ marginBottom: '24px', fontSize: '20px' }}>Settings</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Enable Dark Mode</span>
            <input type="checkbox" checked={isDarkMode} onChange={toggleDarkMode} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Auto-save notes</span>
            <input type="checkbox" defaultChecked style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="add-btn">Done</button>
        </div>
      </div>
    </div>
  );
};

const AccountModal = ({ isOpen, onClose, onSignOut, user }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ alignItems: 'flex-start', justifyContent: 'flex-end', backgroundColor: 'transparent' }}>
      <div className="modal-content" style={{ marginTop: '64px', marginRight: '16px', width: '320px', backgroundColor: 'var(--bg-secondary)', padding: '0', overflow: 'hidden', animation: 'scaleIn var(--transition-fast)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-lg)' }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '28px', marginBottom: '16px' }}>{user?.name?.[0]?.toUpperCase() || 'U'}</div>
          <h3 style={{ fontSize: '18px', margin: '0 0 4px 0' }}>{user?.name}</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>{user?.email}</p>
        </div>
        <div style={{ padding: '8px 0' }}>
          <button onClick={() => { onClose(); onSignOut(); }} style={{ width: '100%', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left', color: 'var(--danger)', background: 'transparent' }} className="nav-item">
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---
function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [notes, setNotes] = useState([]);
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('notes');
  const [editingNote, setEditingNote] = useState(null);
  const [sharingNote, setSharingNote] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isListView, setIsListView] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('notes_token');
    const user = localStorage.getItem('notes_user');
    if (token && user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) document.body.classList.remove('light-mode');
    else document.body.classList.add('light-mode');
  }, [isDarkMode]);

  const fetchNotes = async () => {
    try {
      setIsRefreshing(true);
      const res = await fetch(`${API_URL}/notes`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('notes_token')}` }
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) handleSignOut();
        throw new Error('Failed to fetch');
      }
      const data = await res.json();
      setNotes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchNotes();
    }
  }, [currentUser]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSignOut = () => {
    localStorage.removeItem('notes_token');
    localStorage.removeItem('notes_user');
    setCurrentUser(null);
    setNotes([]);
  };

  const syncNoteUpdate = async (note) => {
    try {
      await fetch(`${API_URL}/notes/${note.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('notes_token')}`
        },
        body: JSON.stringify(note)
      });
    } catch (e) { console.error('Failed to update sync', e); }
  };

  const addNote = async (newNote) => {
    // Add isOwner so the creator immediately sees it properly without a refresh
    const noteToSave = { ...newNote, isOwner: true };
    setNotes([noteToSave, ...notes]);
    if (activeTab === 'trash' || activeTab === 'archive') setActiveTab('notes');
    try {
      await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('notes_token')}`
        },
        body: JSON.stringify(noteToSave)
      });
    } catch (e) { console.error('Add failed', e); }
  };

  const updateNote = (updatedNote) => {
    setNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
    syncNoteUpdate(updatedNote);
  };

  const changeNoteColor = (note, color) => {
    const updated = { ...note, color };
    updateNote(updated);
  };

  const togglePin = (note) => {
    const updated = { ...note, isPinned: !note.isPinned };
    updateNote(updated);
  };

  const deleteNote = async (id, force = false) => {
    if (force) {
      setNotes(notes.filter(n => n.id !== id));
      showToast('Note deleted forever');
      try {
        await fetch(`${API_URL}/notes/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('notes_token')}` }
        });
      } catch (e) {}
    } else {
      const note = notes.find(n => n.id === id);
      const updated = { ...note, isTrashed: true, isPinned: false };
      updateNote(updated);
      showToast('Note moved to trash');
    }
  };

  const restoreNote = (note) => {
    const updated = { ...note, isTrashed: false };
    updateNote(updated);
    showToast('Note restored');
  };

  const toggleArchive = (note) => {
    const updated = { ...note, isArchived: !note.isArchived, isTrashed: false, isPinned: false };
    updateNote(updated);
    showToast(updated.isArchived ? 'Note archived' : 'Note unarchived');
  };

  const handleShareSubmit = async (noteId, email) => {
    setSharingNote(null);
    try {
      const res = await fetch(`${API_URL}/notes/${noteId}/share`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('notes_token')}`
        },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Note shared with ${email}`);
      } else {
        showToast(data.error || 'Failed to share note');
      }
    } catch (e) {
      showToast('Error sharing note');
    }
  };

  const emptyTrash = async () => {
    const trashedNotes = notes.filter(n => n.isTrashed);
    setNotes(notes.filter(n => !n.isTrashed));
    showToast('Trash emptied');
    for (let note of trashedNotes) {
      try {
        await fetch(`${API_URL}/notes/${note.id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('notes_token')}` }
        });
      } catch (e) {}
    }
  };

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  // Filter logic
  let displayNotes = notes.filter(n => 
    (n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     n.body.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (activeTab === 'notes') {
    displayNotes = displayNotes.filter(n => !n.isArchived && !n.isTrashed);
  } else if (activeTab === 'archive') {
    displayNotes = displayNotes.filter(n => n.isArchived && !n.isTrashed);
  } else if (activeTab === 'trash') {
    displayNotes = displayNotes.filter(n => n.isTrashed);
  }

  const pinnedNotes = displayNotes.filter(n => n.isPinned);
  const unpinnedNotes = displayNotes.filter(n => !n.isPinned);

  return (
    <div className="app-container">
      <Header 
        toggleSidebar={() => setSidebarCollapsed(!isSidebarCollapsed)} 
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onRefresh={fetchNotes}
        isRefreshing={isRefreshing}
        onSettings={() => setIsSettingsOpen(true)}
        onAccount={() => setIsAccountOpen(true)}
        isListView={isListView}
        toggleListView={() => setIsListView(!isListView)}
        user={currentUser}
      />
      
      <div style={{ display: 'flex', width: '100%' }}>
        <Sidebar 
          isCollapsed={isSidebarCollapsed} 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        
        <div className="main-wrapper">
          <main className="main-content">
            {activeTab === 'notes' && <NoteInput onAddNote={addNote} />}
            
            {activeTab === 'trash' && displayNotes.length > 0 && (
              <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                <span style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>Notes in Trash are deleted after 7 days.</span>
                <button onClick={emptyTrash} style={{ marginLeft: '16px', color: 'var(--accent-primary)', textDecoration: 'underline' }}>Empty Trash</button>
              </div>
            )}

            {displayNotes.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '40vh', color: 'var(--text-tertiary)' }}>
                <StickyNote size={64} style={{ marginBottom: '16px', opacity: 0.2 }} />
                <p style={{ fontSize: '18px' }}>No notes to display</p>
              </div>
            ) : (
              <>
                {pinnedNotes.length > 0 && (
                  <div style={{ width: '100%', marginBottom: '32px' }}>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)', marginBottom: '16px', marginLeft: '8px' }}>Pinned</h3>
                    <div className={`notes-grid ${isListView ? 'list-view' : ''}`}>
                      {pinnedNotes.map(note => (
                        <NoteCard 
                          key={note.id} note={note} onEdit={setEditingNote} onDelete={deleteNote} onArchive={toggleArchive}
                          onRestore={restoreNote} onPin={togglePin} onChangeColor={changeNoteColor} onShare={setSharingNote}
                        />
                      ))}
                    </div>
                  </div>
                )}
                
                {(pinnedNotes.length > 0 && unpinnedNotes.length > 0) && (
                  <h3 style={{ width: '100%', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--text-secondary)', marginBottom: '16px', marginLeft: '8px' }}>Others</h3>
                )}
                
                <div className={`notes-grid ${isListView ? 'list-view' : ''}`}>
                  {unpinnedNotes.map(note => (
                    <NoteCard 
                      key={note.id} note={note} onEdit={setEditingNote} onDelete={deleteNote} onArchive={toggleArchive}
                      onRestore={restoreNote} onPin={togglePin} onChangeColor={changeNoteColor} onShare={setSharingNote}
                    />
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      <EditModal note={editingNote} onClose={() => setEditingNote(null)} onSave={updateNote} onArchive={toggleArchive} onDelete={deleteNote} />
      <ShareModal note={sharingNote} onClose={() => setSharingNote(null)} onShareSubmit={handleShareSubmit} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} isDarkMode={isDarkMode} toggleDarkMode={() => setIsDarkMode(!isDarkMode)} />
      <AccountModal isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} onSignOut={handleSignOut} user={currentUser} />

      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: '24px', left: '24px', backgroundColor: 'var(--text-primary)', color: 'var(--bg-primary)',
          padding: '12px 24px', borderRadius: '4px', zIndex: 9999, boxShadow: 'var(--shadow-md)', animation: 'fadeIn var(--transition-fast)'
        }}>
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
