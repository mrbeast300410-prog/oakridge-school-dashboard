import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  GraduationCap,
  Megaphone,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {
  PERFORMANCE_TREND,
  REVENUE_SERIES,
  ROLE_PROFILES,
  SCHOOL_METRICS,
  TOP_HONOR_STUDENTS,
} from '../data/mockData';
import { AvatarBadge, ChartTooltip, ProgressRing } from './UiPrimitives';

export function RoleOverview({
  role,
  invoices,
  gradingQueue,
  gradedCount,
  onGradeItem,
  deadlines,
  onToggleDeadline,
  events,
  onToggleRsvp,
  announcements,
  onNavigate,
  onSelectPerson,
  directory,
  onOpenNewAnnouncement,
}) {
  const profile = ROLE_PROFILES[role];

  const paidTotal = invoices
    .filter((i) => i.status === 'Paid')
    .reduce((sum, i) => sum + i.amount, 0);
  const grandTotal = invoices.reduce((sum, i) => sum + i.amount, 0);
  const collectionPct = grandTotal ? Math.round((paidTotal / grandTotal) * 100) : 0;
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  const totalGrading = gradingQueue.length + gradedCount;
  const gradingPct = totalGrading ? Math.round((gradedCount / totalGrading) * 100) : 100;

  const doneDeadlines = deadlines.filter((d) => d.done).length;
  const deadlinePct = deadlines.length ? Math.round((doneDeadlines / deadlines.length) * 100) : 100;

  const nextEvents = events.slice(0, 3);
  const latestNotices = announcements.slice(0, 2);

  return (
    <div className="animate-view">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {profile.greeting}, <em>{profile.name.split(' ')[role === 'student' ? 0 : 1]}</em>
          </h1>
          <p className="page-subtitle">
            {role === 'admin' &&
              `${SCHOOL_METRICS.termName} · ${SCHOOL_METRICS.totalStudents.toLocaleString()} enrolled students across 4 grade divisions.`}
            {role === 'teacher' &&
              `You have ${gradingQueue.length} submission${gradingQueue.length === 1 ? '' : 's'} left to grade and 3 classes remaining today.`}
            {role === 'student' &&
              `You're on a 14-day study streak! ${deadlines.length - doneDeadlines} task${deadlines.length - doneDeadlines === 1 ? '' : 's'} left this week.`}
          </p>
        </div>
        <div className="header-actions">
          {role !== 'student' && (
            <button className="btn btn-secondary" onClick={onOpenNewAnnouncement}>
              <Megaphone size={15} />
              Post Update
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => onNavigate(role === 'student' ? 'academics' : role === 'teacher' ? 'academics' : 'finance')}
          >
            {role === 'admin' && (
              <>
                <Wallet size={15} />
                Review Fees
              </>
            )}
            {role === 'teacher' && (
              <>
                <BookOpen size={15} />
                Open Gradebook
              </>
            )}
            {role === 'student' && (
              <>
                <Sparkles size={15} />
                GPA Simulator
              </>
            )}
          </button>
        </div>
      </div>

      {/* Role-Specific Hero Pulse Card */}
      <section className="pulse-hero">
        <div className="pulse-hero-meta">
          <span className="pulse-hero-eyebrow">
            {role === 'admin' && (
              <>
                <TrendingUp size={14} /> Campus Pulse · Live Overview
              </>
            )}
            {role === 'teacher' && (
              <>
                <Flame size={14} /> Grading Sprint · 9-Day Streak
              </>
            )}
            {role === 'student' && (
              <>
                <Award size={14} /> Autumn Term Momentum
              </>
            )}
          </span>
          <h2 className="pulse-hero-title">
            {role === 'admin' &&
              `Academic scores climbed +4.1% this quarter with ${collectionPct}% of current invoices settled.`}
            {role === 'teacher' &&
              (gradingQueue.length === 0
                ? 'Inbox zero! Every pending submission in Grades 11 & 12 is graded.'
                : `Clear ${gradingQueue.length} more submission${gradingQueue.length === 1 ? '' : 's'} to lock in your 10-day grading streak.`)}
            {role === 'student' &&
              (doneDeadlines === deadlines.length
                ? 'All weekly assignments complete — you are Honor Roll ready!'
                : `Current GPA 3.92 · ranked #2 in Grade 11. Finish ${deadlines.length - doneDeadlines} more tasks to hit 100%.`)}
          </h2>
          <p className="pulse-hero-copy">
            {role === 'admin' &&
              'Click any KPI card below to jump straight into its module, or press ⌘K to search students, faculty, and actions.'}
            {role === 'teacher' &&
              'Use the quick-grade buttons in your sprint queue below to record scores and watch your progress ring fill.'}
            {role === 'student' &&
              'Check off tasks directly below or open the interactive What-If GPA Simulator to preview your final term score.'}
          </p>
        </div>

        <div className="pulse-hero-stats">
          {role === 'admin' && (
            <>
              <ProgressRing
                value={SCHOOL_METRICS.pulseScore}
                size={92}
                strokeWidth={9}
                color="var(--accent-emerald)"
                label={`${SCHOOL_METRICS.pulseScore}`}
                sublabel="Pulse"
              />
              <ProgressRing
                value={collectionPct}
                size={92}
                strokeWidth={9}
                color="var(--accent-amber)"
                label={`${collectionPct}%`}
                sublabel="Fees Paid"
              />
            </>
          )}
          {role === 'teacher' && (
            <ProgressRing
              value={gradingPct}
              size={98}
              strokeWidth={9}
              color="var(--accent-cobalt)"
              label={`${gradingPct}%`}
              sublabel="Graded"
            />
          )}
          {role === 'student' && (
            <>
              <ProgressRing
                value={3.92}
                max={4}
                size={92}
                strokeWidth={9}
                color="var(--accent-emerald)"
                label="3.92"
                sublabel="GPA"
              />
              <ProgressRing
                value={deadlinePct}
                size={92}
                strokeWidth={9}
                color="var(--accent-amber)"
                label={`${doneDeadlines}/${deadlines.length}`}
                sublabel="Tasks"
              />
            </>
          )}
        </div>
      </section>

      {/* Role-Specific KPI Strip */}
      <div className="kpi-grid">
        {role === 'admin' && (
          <>
            <div className="card card-interactive kpi-card" onClick={() => onNavigate('directory')}>
              <div className="kpi-top">
                <span className="kpi-label">Total Students</span>
                <span className="kpi-icon-box emerald"><Users size={17} /></span>
              </div>
              <div className="kpi-value">{SCHOOL_METRICS.totalStudents.toLocaleString()}</div>
              <div className="kpi-footer">
                <span className="trend-pill up">+4.8%</span>
                <span>{SCHOOL_METRICS.activeFaculty} active faculty</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('academics')}>
              <div className="kpi-top">
                <span className="kpi-label">School Avg. GPA</span>
                <span className="kpi-icon-box cobalt"><GraduationCap size={17} /></span>
              </div>
              <div className="kpi-value">{SCHOOL_METRICS.averageGpa.toFixed(2)}</div>
              <div className="kpi-footer">
                <span className="trend-pill up">+0.14</span>
                <span>vs. Spring term</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('finance')}>
              <div className="kpi-top">
                <span className="kpi-label">Batch Fee Settled</span>
                <span className="kpi-icon-box amber"><Wallet size={17} /></span>
              </div>
              <div className="kpi-value">${paidTotal.toLocaleString()}</div>
              <div className="kpi-footer">
                <span className={`trend-pill ${overdueCount > 0 ? 'down' : 'up'}`}>
                  {overdueCount} overdue
                </span>
                <span>of ${grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('announcements')}>
              <div className="kpi-top">
                <span className="kpi-label">Attendance & Events</span>
                <span className="kpi-icon-box coral"><CalendarDays size={17} /></span>
              </div>
              <div className="kpi-value">{SCHOOL_METRICS.attendanceRate}%</div>
              <div className="kpi-footer">
                <span className="trend-pill neutral">{events.length} upcoming</span>
                <span>this month</span>
              </div>
            </div>
          </>
        )}

        {role === 'teacher' && (
          <>
            <div className="card card-interactive kpi-card" onClick={() => onNavigate('academics')}>
              <div className="kpi-top">
                <span className="kpi-label">My Class Avg.</span>
                <span className="kpi-icon-box emerald"><TrendingUp size={17} /></span>
              </div>
              <div className="kpi-value">89.4%</div>
              <div className="kpi-footer">
                <span className="trend-pill up">+4.2%</span>
                <span>MATH-301 & 302</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('directory')}>
              <div className="kpi-top">
                <span className="kpi-label">Students Taught</span>
                <span className="kpi-icon-box cobalt"><Users size={17} /></span>
              </div>
              <div className="kpi-value">142</div>
              <div className="kpi-footer">
                <span className="trend-pill neutral">5 sections</span>
                <span>Grades 11–12</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">Pending Reviews</span>
                <span className="kpi-icon-box amber"><Clock size={17} /></span>
              </div>
              <div className="kpi-value">{gradingQueue.length}</div>
              <div className="kpi-footer">
                <span className={`trend-pill ${gradingQueue.length === 0 ? 'up' : 'neutral'}`}>
                  {gradedCount} done
                </span>
                <span>this session</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('announcements')}>
              <div className="kpi-top">
                <span className="kpi-label">Upcoming Events</span>
                <span className="kpi-icon-box coral"><CalendarDays size={17} /></span>
              </div>
              <div className="kpi-value">{events.length}</div>
              <div className="kpi-footer">
                <span className="trend-pill up">Next Fri</span>
                <span>Science Showcase</span>
              </div>
            </div>
          </>
        )}

        {role === 'student' && (
          <>
            <div className="card card-interactive kpi-card" onClick={() => onNavigate('academics')}>
              <div className="kpi-top">
                <span className="kpi-label">Current GPA</span>
                <span className="kpi-icon-box emerald"><Award size={17} /></span>
              </div>
              <div className="kpi-value">3.92</div>
              <div className="kpi-footer">
                <span className="trend-pill up">Rank #2</span>
                <span>Grade 11-A</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('academics')}>
              <div className="kpi-top">
                <span className="kpi-label">Attendance Rate</span>
                <span className="kpi-icon-box cobalt"><CheckCircle2 size={17} /></span>
              </div>
              <div className="kpi-value">98.4%</div>
              <div className="kpi-footer">
                <span className="trend-pill up">Excellent</span>
                <span>1 excused day</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('finance')}>
              <div className="kpi-top">
                <span className="kpi-label">Tuition Balance</span>
                <span className="kpi-icon-box amber"><Wallet size={17} /></span>
              </div>
              <div className="kpi-value">$0.00</div>
              <div className="kpi-footer">
                <span className="trend-pill up">All Paid</span>
                <span>Autumn Term 2026</span>
              </div>
            </div>

            <div className="card card-interactive kpi-card" onClick={() => onNavigate('announcements')}>
              <div className="kpi-top">
                <span className="kpi-label">Study Streak</span>
                <span className="kpi-icon-box coral"><Flame size={17} /></span>
              </div>
              <div className="kpi-value">14 days</div>
              <div className="kpi-footer">
                <span className="trend-pill up">Personal best</span>
                <span>Keep it rolling!</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Analytics & Action Grid */}
      <div className="grid-12">
        {/* Primary Chart Card */}
        <div className="card col-span-8">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {role === 'admin' && 'Academic Score & Fee Momentum'}
                {role === 'teacher' && 'Subject Average Progression'}
                {role === 'student' && 'Your Score Trend vs. Grade 11 Average'}
              </h3>
              <p className="card-subtitle">
                {role === 'admin'
                  ? 'Six-month school performance trajectory across core subjects'
                  : role === 'teacher'
                  ? 'Monthly exam scores across Math, Science, English, and History'
                  : 'Steady upward climb since July — +8.6 points overall'}
              </p>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => onNavigate('academics')}>
              Details <ArrowUpRight size={14} />
            </button>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PERFORMANCE_TREND} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0d7a5f" stopOpacity={0.26} />
                    <stop offset="100%" stopColor="#0d7a5f" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="cobaltGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1f64c7" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#1f64c7" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[72, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip suffix="%" />} />
                <Area
                  type="monotone"
                  dataKey="math"
                  name={role === 'student' ? 'Your Score' : 'Mathematics'}
                  stroke="var(--accent-emerald)"
                  strokeWidth={2.6}
                  fill="url(#emeraldGrad)"
                  dot={{ r: 3.5, fill: 'var(--accent-emerald)', strokeWidth: 0 }}
                  activeDot={{ r: 5.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="overall"
                  name={role === 'student' ? 'Grade 11 Avg' : 'School Avg'}
                  stroke="var(--accent-cobalt)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#cobaltGrad)"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Interactive Action Card */}
        <div className="card col-span-4">
          {role === 'admin' && (
            <>
              <div className="card-header">
                <div>
                  <h3 className="card-title">Honor Roll Leaders</h3>
                  <p className="card-subtitle">Top GPA & active study streaks</p>
                </div>
                <Award size={18} color="var(--accent-amber)" />
              </div>
              <div className="list-stack">
                {TOP_HONOR_STUDENTS.map((s, idx) => (
                  <div
                    key={s.name}
                    className="list-row"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      const match = directory.find((p) => p.name === s.name);
                      if (match) onSelectPerson(match);
                    }}
                  >
                    <div className="cell-person">
                      <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', width: 14 }}>
                        {idx + 1}
                      </span>
                      <AvatarBadge initials={s.initials} tone={s.tone} size="sm" />
                      <div>
                        <div className="cell-person-name" style={{ fontSize: 13 }}>{s.name}</div>
                        <div className="cell-person-sub">Grade {s.grade} · 🔥 {s.streak}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{s.gpa.toFixed(2)}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--accent-emerald-text)', fontWeight: 600 }}>
                        {s.delta}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {role === 'teacher' && (
            <>
              <div className="card-header">
                <div>
                  <h3 className="card-title">Quick Grading Sprint</h3>
                  <p className="card-subtitle">Click a score to clear each item</p>
                </div>
                <span className="pill pill-cobalt mono">{gradingQueue.length} left</span>
              </div>
              <div className="progress-track lg mb-16">
                <div className="progress-fill cobalt" style={{ width: `${gradingPct}%` }} />
              </div>
              {gradingQueue.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 10px' }} className="celebrate-pop">
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: 'var(--accent-emerald-soft)',
                      color: 'var(--accent-emerald-text)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 10,
                    }}
                  >
                    <CheckCircle2 size={24} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>All caught up!</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                    10-day grading streak unlocked.
                  </div>
                </div>
              ) : (
                <div className="list-stack">
                  {gradingQueue.slice(0, 3).map((item) => (
                    <div key={item.id} className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 9 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <div className="cell-person">
                          <AvatarBadge initials={item.initials} tone={item.tone} size="sm" />
                          <div>
                            <div className="cell-person-name" style={{ fontSize: 13 }}>{item.student}</div>
                            <div className="cell-person-sub">{item.assignment}</div>
                          </div>
                        </div>
                        <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.submitted}</span>
                      </div>
                      <div className="grade-btn-group">
                        {['A 96', 'A- 91', 'B+ 88', 'B 83'].map((g) => (
                          <button
                            key={g}
                            className="grade-btn"
                            onClick={() => onGradeItem(item.id, g)}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {role === 'student' && (
            <>
              <div className="card-header">
                <div>
                  <h3 className="card-title">This Week's Checklist</h3>
                  <p className="card-subtitle">Tap to check off completed work</p>
                </div>
                <span className="pill pill-amber mono">{doneDeadlines}/{deadlines.length}</span>
              </div>
              <div className="progress-track lg mb-16">
                <div className="progress-fill amber" style={{ width: `${deadlinePct}%` }} />
              </div>
              <div className="list-stack">
                {deadlines.map((d) => (
                  <button
                    key={d.id}
                    className="list-row"
                    onClick={() => onToggleDeadline(d.id)}
                    style={{ textAlign: 'left', width: '100%', opacity: d.done ? 0.68 : 1 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      {d.done ? (
                        <CheckCircle2 size={18} color="var(--accent-emerald)" style={{ flexShrink: 0 }} />
                      ) : (
                        <Circle size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 700,
                            textDecoration: d.done ? 'line-through' : 'none',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {d.title}
                        </div>
                        <div className="cell-person-sub">{d.course} · {d.due}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Lower Left: Fee Summary Chart or Events */}
        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h3 className="card-title">Fee Collection Trend</h3>
              <p className="card-subtitle">Collected vs. pending tuition across recent months</p>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => onNavigate('finance')}>
              Open Finance <ArrowUpRight size={14} />
            </button>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_SERIES} margin={{ top: 6, right: 8, left: -10, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip prefix="$" />} />
                <Bar dataKey="collected" name="Collected" fill="var(--accent-emerald)" radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="pending" name="Pending" fill="var(--accent-amber)" radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lower Right: Upcoming Events & Pinned Notices */}
        <div className="card col-span-6">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upcoming Events & Notices</h3>
              <p className="card-subtitle">RSVP directly from your dashboard</p>
            </div>
            <button className="btn btn-sm btn-ghost" onClick={() => onNavigate('announcements')}>
              View All <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="list-stack">
            {nextEvents.map((ev) => (
              <div key={ev.id} className="list-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <div className="event-date-tile">
                    <span className="event-date-month">{ev.month}</span>
                    <span className="event-date-day">{ev.day}</span>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div className="cell-person-name" style={{ fontSize: 13.5 }}>{ev.title}</div>
                    <div className="cell-person-sub">
                      {ev.time} · {ev.location}
                    </div>
                  </div>
                </div>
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
            ))}
            {latestNotices[0] && (
              <button
                onClick={() => onNavigate('announcements')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 11,
                  background: 'var(--accent-amber-soft)',
                  color: 'var(--accent-amber-text)',
                  fontSize: 12.5,
                  fontWeight: 600,
                  textAlign: 'left',
                  marginTop: 2,
                }}
              >
                <Bell size={15} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1 }}>
                  Pinned: {latestNotices[0].title}
                </span>
                <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
