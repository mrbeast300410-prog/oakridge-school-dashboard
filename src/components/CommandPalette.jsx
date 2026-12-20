import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import { AvatarBadge } from './UiPrimitives';

export function CommandPalette({
  onClose,
  directory,
  onNavigate,
  onSelectPerson,
  onSwitchRole,
  onToggleTheme,
  theme,
  onOpenNewAnnouncement,
}) {
  const [query, setQuery] = useState('');

  const actions = useMemo(
    () => [
      { id: 'nav-overview', group: 'Navigate', label: 'Overview Dashboard', icon: LayoutDashboard, run: () => onNavigate('overview') },
      { id: 'nav-academics', group: 'Navigate', label: 'Academics & Grades', icon: BookOpen, run: () => onNavigate('academics') },
      { id: 'nav-directory', group: 'Navigate', label: 'Students & Staff Directory', icon: Users, run: () => onNavigate('directory') },
      { id: 'nav-finance', group: 'Navigate', label: 'Fee Collection & Finance', icon: Wallet, run: () => onNavigate('finance') },
      { id: 'nav-announcements', group: 'Navigate', label: 'Announcements & Events', icon: Bell, run: () => onNavigate('announcements') },
      { id: 'act-admin', group: 'Quick Actions', label: 'Switch to Admin View', icon: GraduationCap, run: () => onSwitchRole('admin') },
      { id: 'act-teacher', group: 'Quick Actions', label: 'Switch to Teacher View', icon: GraduationCap, run: () => onSwitchRole('teacher') },
      { id: 'act-student', group: 'Quick Actions', label: 'Switch to Student View', icon: GraduationCap, run: () => onSwitchRole('student') },
      { id: 'act-theme', group: 'Quick Actions', label: theme === 'dark' ? 'Switch to Daylight Theme' : 'Switch to Graphite Dark Theme', icon: theme === 'dark' ? Sun : Moon, run: onToggleTheme },
      { id: 'act-post', group: 'Quick Actions', label: 'Create New Announcement', icon: Plus, run: onOpenNewAnnouncement },
    ],
    [onNavigate, onSwitchRole, onToggleTheme, theme, onOpenNewAnnouncement]
  );

  const q = query.trim().toLowerCase();

  const matchedActions = useMemo(
    () => actions.filter((a) => !q || a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)),
    [actions, q]
  );

  const matchedPeople = useMemo(
    () =>
      directory
        .filter(
          (p) =>
            !q ||
            p.name.toLowerCase().includes(q) ||
            p.gradeOrDept.toLowerCase().includes(q) ||
            p.rollOrCode.toLowerCase().includes(q)
        )
        .slice(0, q ? 8 : 4),
    [directory, q]
  );

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick command palette">
      <div className="cmd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <Search size={18} color="var(--text-muted)" />
          <input
            autoFocus
            className="cmd-input"
            placeholder="Search students, faculty, pages, or actions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
          />
          <span className="cmd-kbd">ESC</span>
        </div>

        <div className="cmd-results">
          {matchedActions.length > 0 && (
            <>
              <div className="cmd-group-label">Pages & Actions</div>
              {matchedActions.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className="cmd-item"
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                  >
                    <Icon size={16} />
                    <span style={{ flex: 1, fontWeight: 600 }}>{item.label}</span>
                    <ArrowRight size={14} opacity={0.5} />
                  </button>
                );
              })}
            </>
          )}

          {matchedPeople.length > 0 && (
            <>
              <div className="cmd-group-label" style={{ marginTop: 8 }}>Students & Staff</div>
              {matchedPeople.map((p) => (
                <button
                  key={p.id}
                  className="cmd-item"
                  onClick={() => {
                    onSelectPerson(p);
                    onClose();
                  }}
                >
                  <AvatarBadge initials={p.initials} tone={p.tone} size="sm" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{p.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {p.gradeOrDept} · {p.rollOrCode}
                    </div>
                  </div>
                  <span className="pill pill-neutral" style={{ textTransform: 'capitalize' }}>
                    {p.type}
                  </span>
                </button>
              ))}
            </>
          )}

          {matchedActions.length === 0 && matchedPeople.length === 0 && (
            <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
              No matches found for “{query}”.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
