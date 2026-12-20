import { useMemo, useState } from 'react';
import { ArrowUpDown, LayoutGrid, List, Mail, Phone, Search, Star } from 'lucide-react';
import { AvatarBadge, StatusPill } from './UiPrimitives';

const FILTERS = [
  { id: 'all', label: 'Everyone' },
  { id: 'student', label: 'Students' },
  { id: 'staff', label: 'Faculty & Staff' },
  { id: 'honor', label: 'Honor Roll' },
  { id: 'watchlist', label: 'Needs Attention' },
];

export function DirectoryView({ directory, onSelectPerson }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('name');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return directory
      .filter((p) => {
        if (filter === 'student' && p.type !== 'student') return false;
        if (filter === 'staff' && p.type !== 'staff') return false;
        if (filter === 'honor' && p.status !== 'Honor Roll') return false;
        if (filter === 'watchlist' && p.status !== 'Watchlist' && p.feeStatus !== 'Overdue') return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.gradeOrDept.toLowerCase().includes(q) ||
          p.rollOrCode.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'attendance') return b.attendance - a.attendance;
        if (sortBy === 'gpa') return (b.gpa || 0) - (a.gpa || 0);
        return a.name.localeCompare(b.name);
      });
  }, [directory, query, filter, sortBy]);

  const studentCount = directory.filter((p) => p.type === 'student').length;
  const staffCount = directory.filter((p) => p.type === 'staff').length;

  return (
    <div className="animate-view">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Students & Staff <em>Directory</em>
          </h1>
          <p className="page-subtitle">
            Showing {filtered.length} of {directory.length} profiles ({studentCount} featured students · {staffCount} faculty). Click any profile for details.
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented" aria-label="Directory layout toggle">
            <button
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              aria-label="Card grid view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
              aria-label="Table list view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="filter-bar">
        <div className="chip-group">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`filter-chip ${filter === f.id ? 'active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              className="input search-input"
              style={{ minWidth: 260 }}
              placeholder="Search name, ID, or dept..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            className="btn btn-secondary"
            onClick={() =>
              setSortBy((prev) =>
                prev === 'name' ? 'attendance' : prev === 'attendance' ? 'gpa' : 'name'
              )
            }
            title="Cycle sort order"
          >
            <ArrowUpDown size={14} />
            Sort: {sortBy === 'name' ? 'Name' : sortBy === 'attendance' ? 'Attendance' : 'GPA'}
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="person-grid">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="card card-interactive person-card"
              onClick={() => onSelectPerson(p)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div className="cell-person">
                  <AvatarBadge initials={p.initials} tone={p.tone} />
                  <div>
                    <div className="cell-person-name">{p.name}</div>
                    <div className="cell-person-sub">
                      {p.gradeOrDept} · <span className="mono">{p.rollOrCode}</span>
                    </div>
                  </div>
                </div>
                <StatusPill status={p.status} />
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {p.highlights}
              </div>

              <div className="person-card-metrics">
                <div>
                  <div className="metric-mini-label">{p.type === 'student' ? 'Current GPA' : 'Faculty Rating'}</div>
                  <div className="metric-mini-val" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {p.type === 'student' ? (
                      p.gpa.toFixed(2)
                    ) : (
                      <>
                        {p.rating.toFixed(1)} <Star size={13} fill="var(--accent-amber)" color="var(--accent-amber)" />
                      </>
                    )}
                  </div>
                </div>
                <div>
                  <div className="metric-mini-label">Attendance</div>
                  <div className="metric-mini-val">{p.attendance.toFixed(1)}%</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <Mail size={12} /> {p.email}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Grade / Department</th>
                  <th>ID</th>
                  <th>Score / Rating</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="clickable" onClick={() => onSelectPerson(p)}>
                    <td>
                      <div className="cell-person">
                        <AvatarBadge initials={p.initials} tone={p.tone} size="sm" />
                        <div>
                          <div className="cell-person-name">{p.name}</div>
                          <div className="cell-person-sub">{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ textTransform: 'capitalize', color: 'var(--text-secondary)' }}>{p.type}</td>
                    <td>{p.gradeOrDept}</td>
                    <td className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.rollOrCode}</td>
                    <td className="mono" style={{ fontWeight: 700 }}>
                      {p.type === 'student' ? p.gpa.toFixed(2) : `${p.rating.toFixed(1)} ★`}
                    </td>
                    <td className="mono">{p.attendance.toFixed(1)}%</td>
                    <td>
                      <StatusPill status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px', marginTop: 16 }}>
          <Phone size={22} color="var(--text-muted)" style={{ margin: '0 auto 10px' }} />
          <div style={{ fontWeight: 700 }}>No matching profiles</div>
          <p className="card-subtitle">Try clearing your search or selecting a different filter chip.</p>
        </div>
      )}
    </div>
  );
}
