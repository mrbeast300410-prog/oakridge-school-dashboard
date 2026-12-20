import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Flame,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Phone,
  Search,
  Sparkles,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import oakridgeCrestImg from './assets/oakridge-crest.webp?inline';
import {
  DIRECTORY_PEOPLE,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_EVENTS,
  INITIAL_GRADING_QUEUE,
  INITIAL_INVOICES,
  ROLE_PROFILES,
  SCHOOL_METRICS,
  STUDENT_DEADLINES,
} from './data/mockData';
import { AvatarBadge, StatusPill } from './components/UiPrimitives';
import { RoleOverview } from './components/RoleOverview';
import { AcademicsView } from './components/AcademicsView';
import { DirectoryView } from './components/DirectoryView';
import { FinanceView } from './components/FinanceView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { CommandPalette } from './components/CommandPalette';

const STORAGE_KEY = 'oakridge-dashboard-state-v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function App() {
  const saved = loadSavedState();

  const [role, setRole] = useState(saved?.role || 'admin');
  const [activeTab, setActiveTab] = useState('overview');
  const [theme, setTheme] = useState(saved?.theme || 'light');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [newAnnouncementOpen, setNewAnnouncementOpen] = useState(false);

  const [invoices, setInvoices] = useState(saved?.invoices || INITIAL_INVOICES);
  const [announcements, setAnnouncements] = useState(saved?.announcements || INITIAL_ANNOUNCEMENTS);
  const [events, setEvents] = useState(saved?.events || INITIAL_EVENTS);
  const [userReactions, setUserReactions] = useState(saved?.userReactions || {});
  const [gradingQueue, setGradingQueue] = useState(saved?.gradingQueue || INITIAL_GRADING_QUEUE);
  const [gradedCount, setGradedCount] = useState(saved?.gradedCount || 0);
  const [deadlines, setDeadlines] = useState(saved?.deadlines || STUDENT_DEADLINES);

  const [toasts, setToasts] = useState([]);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftCategory, setDraftCategory] = useState('Events');
  const [draftAudience, setDraftAudience] = useState('All Campus');

  // Persist theme attribute on document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist dashboard state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          role,
          theme,
          invoices,
          announcements,
          events,
          userReactions,
          gradingQueue,
          gradedCount,
          deadlines,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [role, theme, invoices, announcements, events, userReactions, gradingQueue, gradedCount, deadlines]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setSelectedPerson(null);
        setNewAnnouncementOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pushToast = (message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleSwitchRole = (nextRole) => {
    setRole(nextRole);
    setSidebarOpen(false);
    pushToast(`Switched to ${ROLE_PROFILES[nextRole].label} view`);
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkPaid = (invoiceId) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'Paid', method: 'Online Transfer' } : inv
      )
    );
    pushToast(`Invoice ${invoiceId} marked as Paid`);
  };

  const handleSendReminder = (invoiceId) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, reminded: true } : inv))
    );
    pushToast(`Payment reminder sent for ${invoiceId}`);
  };

  const handleRemindAllOverdue = () => {
    let count = 0;
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.status === 'Overdue' && !inv.reminded) {
          count += 1;
          return { ...inv, reminded: true };
        }
        return inv;
      })
    );
    pushToast(count > 0 ? `Sent ${count} overdue payment reminder${count === 1 ? '' : 's'}` : 'All overdue families already reminded');
  };

  const handleGradeItem = (id, scoreLabel) => {
    const item = gradingQueue.find((g) => g.id === id);
    setGradingQueue((prev) => prev.filter((g) => g.id !== id));
    setGradedCount((c) => c + 1);
    if (item) {
      pushToast(`Recorded ${scoreLabel} for ${item.student}`);
    }
  };

  const handleToggleDeadline = (id) => {
    setDeadlines((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const nextDone = !d.done;
          if (nextDone) pushToast(`Nice! Completed “${d.title}”`);
          return { ...d, done: nextDone };
        }
        return d;
      })
    );
  };

  const handleToggleReaction = (noticeId, emoji) => {
    const key = `${noticeId}:${emoji}`;
    setUserReactions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleToggleRsvp = (eventId) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id === eventId) {
          const next = !ev.rsvped;
          pushToast(next ? `RSVP confirmed for ${ev.title}` : `Removed RSVP for ${ev.title}`);
          return { ...ev, rsvped: next, going: ev.going + (next ? 1 : -1) };
        }
        return ev;
      })
    );
  };

  const handleCreateAnnouncement = (e) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftBody.trim()) return;
    const profile = ROLE_PROFILES[role];
    const newNotice = {
      id: `an-${Date.now()}`,
      title: draftTitle.trim(),
      body: draftBody.trim(),
      category: draftCategory,
      author: profile.name,
      authorRole: profile.label,
      date: 'Just now',
      pinned: true,
      audience: draftAudience,
      reactions: { '👍': 1, '🎉': 0 },
    };
    setAnnouncements((prev) => [newNotice, ...prev]);
    setDraftTitle('');
    setDraftBody('');
    setNewAnnouncementOpen(false);
    setActiveTab('announcements');
    pushToast('Announcement published to campus feed');
  };

  const profile = ROLE_PROFILES[role];
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;
  const roleIndex = role === 'admin' ? 0 : role === 'teacher' ? 1 : 2;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'academics',
      label: 'Academics',
      icon: BookOpen,
      badge: role === 'teacher' && gradingQueue.length > 0 ? gradingQueue.length : null,
    },
    { id: 'directory', label: 'Directory', icon: Users, badge: DIRECTORY_PEOPLE.length },
    {
      id: 'finance',
      label: 'Fee & Finance',
      icon: Wallet,
      badge: role !== 'student' && overdueCount > 0 ? overdueCount : null,
      badgeAlert: true,
    },
    {
      id: 'announcements',
      label: 'Announcements',
      icon: Bell,
      badge: announcements.length,
    },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="app-shell">
      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="brand">
          <div className="brand-crest-wrap">
            <img src={oakridgeCrestImg} alt="Oakridge Academy crest" className="brand-crest" />
          </div>
          <div>
            <div className="brand-title">Oakridge</div>
            <div className="brand-subtitle">Academy Portal</div>
          </div>
        </div>

        <div className="sidebar-section-label">Active Perspective</div>
        <div className="role-switcher" role="tablist" aria-label="Switch dashboard role">
          <div
            className="role-switcher-indicator"
            style={{ transform: `translateX(${roleIndex * 100}%)` }}
          />
          {['admin', 'teacher', 'student'].map((r) => (
            <button
              key={r}
              role="tab"
              aria-selected={role === r}
              className={`role-switch-btn ${role === r ? 'active' : ''}`}
              onClick={() => handleSwitchRole(r)}
            >
              {ROLE_PROFILES[r].label}
            </button>
          ))}
        </div>

        <div className="sidebar-section-label">Modules</div>
        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleNavigate(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.badge !== null && item.badge !== undefined && (
                  <span className={`nav-badge ${item.badgeAlert ? 'alert' : ''}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-term-card">
          <div className="sidebar-term-header">
            <span>{SCHOOL_METRICS.termName}</span>
            <span className="mono" style={{ color: 'var(--accent-emerald-text)' }}>
              {SCHOOL_METRICS.termProgress}%
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${SCHOOL_METRICS.termProgress}%` }} />
          </div>
          <div className="sidebar-term-meta">
            <span>{SCHOOL_METRICS.termWeeksLeft} weeks left</span>
            <span>Dec 2026</span>
          </div>
        </div>

        <div className="sidebar-profile">
          <AvatarBadge initials={profile.initials} tone={profile.tone} />
          <div className="sidebar-profile-info">
            <div className="sidebar-profile-name">{profile.name}</div>
            <div className="sidebar-profile-role">{profile.title}</div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-breadcrumb">
              <span>Oakridge</span>
              <ChevronRight size={14} />
              <span>{profile.label}</span>
              <ChevronRight size={14} />
              <strong>{activeLabel}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button
              className="cmd-trigger"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command search"
            >
              <Search size={15} />
              <span className="cmd-trigger-text">Search anything...</span>
              <span className="cmd-kbd">⌘K</span>
            </button>

            <span className="streak-chip">
              {role === 'admin' ? <Sparkles size={14} /> : <Flame size={14} />}
              <span className="streak-chip-label">{profile.streakLabel}</span>
            </span>

            <button
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>

            <button
              className="icon-btn"
              onClick={() => handleNavigate('announcements')}
              aria-label="View announcements"
              title="Announcements"
            >
              <Bell size={16} />
              <span className="icon-btn-dot" />
            </button>
          </div>
        </header>

        <main className="content-wrap">
          {activeTab === 'overview' && (
            <RoleOverview
              key={`overview-${role}`}
              role={role}
              invoices={invoices}
              gradingQueue={gradingQueue}
              gradedCount={gradedCount}
              onGradeItem={handleGradeItem}
              deadlines={deadlines}
              onToggleDeadline={handleToggleDeadline}
              events={events}
              onToggleRsvp={handleToggleRsvp}
              announcements={announcements}
              onNavigate={handleNavigate}
              onSelectPerson={setSelectedPerson}
              directory={DIRECTORY_PEOPLE}
              onOpenNewAnnouncement={() => setNewAnnouncementOpen(true)}
            />
          )}

          {activeTab === 'academics' && (
            <AcademicsView
              key={`academics-${role}`}
              role={role}
              gradingQueue={gradingQueue}
              onGradeItem={handleGradeItem}
            />
          )}

          {activeTab === 'directory' && (
            <DirectoryView
              directory={DIRECTORY_PEOPLE}
              onSelectPerson={setSelectedPerson}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceView
              role={role}
              invoices={invoices}
              onMarkPaid={handleMarkPaid}
              onSendReminder={handleSendReminder}
              onRemindAllOverdue={handleRemindAllOverdue}
            />
          )}

          {activeTab === 'announcements' && (
            <AnnouncementsView
              role={role}
              announcements={announcements}
              events={events}
              userReactions={userReactions}
              onToggleReaction={handleToggleReaction}
              onToggleRsvp={handleToggleRsvp}
              onOpenNewAnnouncement={() => setNewAnnouncementOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Command Palette */}
      {cmdOpen && (
        <CommandPalette
          onClose={() => setCmdOpen(false)}
          directory={DIRECTORY_PEOPLE}
          onNavigate={handleNavigate}
          onSelectPerson={(p) => setSelectedPerson(p)}
          onSwitchRole={handleSwitchRole}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          theme={theme}
          onOpenNewAnnouncement={() => setNewAnnouncementOpen(true)}
        />
      )}

      {/* Profile Slide-Over Drawer */}
      {selectedPerson && (
        <div
          className="drawer-overlay"
          onClick={() => setSelectedPerson(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedPerson.name} profile`}
        >
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <span className="pill pill-neutral" style={{ textTransform: 'capitalize' }}>
                {selectedPerson.type} Profile
              </span>
              <button className="icon-btn" onClick={() => setSelectedPerson(null)} aria-label="Close drawer">
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <AvatarBadge initials={selectedPerson.initials} tone={selectedPerson.tone} size="lg" />
                <div>
                  <h2 style={{ fontSize: 21, fontWeight: 800, letterSpacing: '-0.02em' }}>
                    {selectedPerson.name}
                  </h2>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                    {selectedPerson.gradeOrDept} · <span className="mono">{selectedPerson.rollOrCode}</span>
                  </div>
                  <div style={{ marginTop: 7 }}>
                    <StatusPill status={selectedPerson.status} />
                  </div>
                </div>
              </div>

              <div className="grid-2">
                <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-surface-inset)' }}>
                  <div className="metric-mini-label">
                    {selectedPerson.type === 'student' ? 'Current GPA' : 'Faculty Rating'}
                  </div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>
                    {selectedPerson.type === 'student'
                      ? selectedPerson.gpa.toFixed(2)
                      : `${selectedPerson.rating.toFixed(1)} ★`}
                  </div>
                </div>
                <div style={{ padding: 14, borderRadius: 14, background: 'var(--bg-surface-inset)' }}>
                  <div className="metric-mini-label">Attendance</div>
                  <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>
                    {selectedPerson.attendance.toFixed(1)}%
                  </div>
                </div>
              </div>

              <div>
                <div className="form-label">Highlights</div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {selectedPerson.highlights}
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Mail size={15} color="var(--text-muted)" />
                  <span>{selectedPerson.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Phone size={15} color="var(--text-muted)" />
                  <span className="mono">{selectedPerson.phone}</span>
                </div>
                {selectedPerson.guardian && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Users size={15} color="var(--text-muted)" />
                    <span>Guardian: <strong>{selectedPerson.guardian}</strong></span>
                  </div>
                )}
                {selectedPerson.advisor && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Award size={15} color="var(--text-muted)" />
                    <span>Advisor: <strong>{selectedPerson.advisor}</strong></span>
                  </div>
                )}
                {selectedPerson.experience && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Award size={15} color="var(--text-muted)" />
                    <span>Experience: <strong>{selectedPerson.experience}</strong> · {selectedPerson.classesCount} classes</span>
                  </div>
                )}
              </div>

              <div>
                <div className="form-label">Clubs & Activities</div>
                <div className="chip-group">
                  {selectedPerson.clubs.map((club) => (
                    <span key={club} className="pill pill-emerald">{club}</span>
                  ))}
                </div>
              </div>

              {selectedPerson.feeStatus && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', borderRadius: 12, border: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Tuition Fee Status</span>
                  <StatusPill status={selectedPerson.feeStatus} />
                </div>
              )}

              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 'auto' }}
                onClick={() => {
                  pushToast(`Message draft opened for ${selectedPerson.name}`);
                  setSelectedPerson(null);
                }}
              >
                <Mail size={15} /> Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Announcement Modal */}
      {newAnnouncementOpen && (
        <div
          className="overlay"
          onClick={() => setNewAnnouncementOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Create new announcement"
        >
          <form className="modal" onSubmit={handleCreateAnnouncement} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="card-title">Publish Campus Announcement</h3>
                <p className="card-subtitle">Posts immediately as a pinned notice</p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setNewAnnouncementOpen(false)}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div>
                <label className="form-label" htmlFor="notice-title">Headline</label>
                <input
                  id="notice-title"
                  className="input"
                  required
                  placeholder="e.g., Library extended hours during finals week"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                />
              </div>
              <div className="grid-2">
                <div>
                  <label className="form-label" htmlFor="notice-cat">Category</label>
                  <select
                    id="notice-cat"
                    className="input"
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value)}
                  >
                    <option value="Events">Events</option>
                    <option value="Academics">Academics</option>
                    <option value="Finance">Finance</option>
                    <option value="Spotlight">Spotlight</option>
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="notice-aud">Audience</label>
                  <select
                    id="notice-aud"
                    className="input"
                    value={draftAudience}
                    onChange={(e) => setDraftAudience(e.target.value)}
                  >
                    <option value="All Campus">All Campus</option>
                    <option value="Students & Parents">Students & Parents</option>
                    <option value="Faculty & Staff">Faculty & Staff</option>
                    <option value="Parents & Guardians">Parents & Guardians</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label" htmlFor="notice-body">Message</label>
                <textarea
                  id="notice-body"
                  className="textarea"
                  required
                  placeholder="Write a clear, warm update for the Oakridge community..."
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setNewAnnouncementOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Publish Update
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toasts */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span className="toast-icon"><CheckCircle2 size={16} /></span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
