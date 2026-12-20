import { useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Megaphone,
  Pin,
  Plus,
  Users,
} from 'lucide-react';
import campusCourtyardImg from '../assets/courtyard.webp?inline';

const CATEGORIES = ['All', 'Events', 'Academics', 'Finance', 'Spotlight'];

export function AnnouncementsView({
  role,
  announcements,
  events,
  userReactions,
  onToggleReaction,
  onToggleRsvp,
  onOpenNewAnnouncement,
}) {
  const [category, setCategory] = useState('All');

  const filtered = useMemo(
    () =>
      announcements
        .filter((a) => category === 'All' || a.category === category)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    [announcements, category]
  );

  return (
    <div className="animate-view">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Announcements & <em>Events</em>
          </h1>
          <p className="page-subtitle">
            Stay synced with campus notices, react to updates, and RSVP to upcoming showcases.
          </p>
        </div>
        {role !== 'student' && (
          <div className="header-actions">
            <button className="btn btn-primary" onClick={onOpenNewAnnouncement}>
              <Plus size={16} />
              New Announcement
            </button>
          </div>
        )}
      </div>

      {/* Campus Hero Highlight */}
      <section className="campus-hero">
        <img
          src={campusCourtyardImg}
          alt="Oakridge Academy sunlit courtyard"
          className="campus-hero-img"
        />
        <div className="campus-hero-overlay" />
        <div className="campus-hero-content">
          <span className="pill" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(6px)' }}>
            <CalendarDays size={12} /> Featured · Dec 22, 2026
          </span>
          <h2>Winter Science & Robotics Showcase</h2>
          <p>
            Join 184 families and faculty in the Main Atrium & Courtyard this Friday at 3:30 PM to explore 42 student-built prototypes and live robotics trials.
          </p>
        </div>
      </section>

      <div className="grid-12">
        {/* Announcements Stream */}
        <div className="col-span-7" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="chip-group">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                className={`filter-chip ${category === c ? 'active' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {filtered.map((notice) => {
            const catTone =
              notice.category === 'Events'
                ? 'cobalt'
                : notice.category === 'Finance'
                ? 'amber'
                : notice.category === 'Spotlight'
                ? 'emerald'
                : 'neutral';
            return (
              <article
                key={notice.id}
                className={`card announcement-card ${notice.pinned ? 'pinned' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    {notice.pinned && (
                      <span className="pill pill-emerald">
                        <Pin size={11} /> Pinned
                      </span>
                    )}
                    <span className={`pill pill-${catTone}`}>{notice.category}</span>
                    <span className="cell-person-sub">{notice.audience}</span>
                  </div>
                  <span className="mono" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {notice.date}
                  </span>
                </div>

                <div>
                  <h3 style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>
                    {notice.title}
                  </h3>
                  <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {notice.body}
                  </p>
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Posted by <strong style={{ color: 'var(--text-primary)' }}>{notice.author}</strong> · {notice.authorRole}
                </div>

                <div className="reaction-row">
                  {Object.entries(notice.reactions).map(([emoji, count]) => {
                    const key = `${notice.id}:${emoji}`;
                    const active = Boolean(userReactions[key]);
                    return (
                      <button
                        key={emoji}
                        className={`reaction-btn ${active ? 'active' : ''}`}
                        onClick={() => onToggleReaction(notice.id, emoji)}
                      >
                        <span>{emoji}</span>
                        <span className="mono">{count + (active ? 1 : 0)}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        {/* Events Calendar Sidebar */}
        <div className="col-span-5" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Upcoming Campus Events</h3>
                <p className="card-subtitle">Tap RSVP to save your spot</p>
              </div>
              <Megaphone size={17} color="var(--accent-emerald)" />
            </div>

            <div className="list-stack">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'var(--bg-surface-inset)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div className="event-date-tile" style={{ background: 'var(--bg-surface)' }}>
                      <span className="event-date-month">{ev.month}</span>
                      <span className="event-date-day">{ev.day}</span>
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span className="pill pill-cobalt" style={{ marginBottom: 4, fontSize: 10.5 }}>
                        {ev.tag}
                      </span>
                      <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>{ev.title}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={13} color="var(--text-muted)" /> {ev.time}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={13} color="var(--text-muted)" /> {ev.location}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
                      <Users size={13} />
                      <span className="mono">{ev.going}</span> attending
                    </span>
                    <button
                      className={`btn btn-sm ${ev.rsvped ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => onToggleRsvp(ev.id)}
                    >
                      {ev.rsvped ? (
                        <>
                          <Check size={13} /> Going
                        </>
                      ) : (
                        'RSVP'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
