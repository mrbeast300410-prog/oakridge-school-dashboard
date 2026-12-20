import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Award, CheckCircle2, RotateCcw, SlidersHorizontal, TrendingUp } from 'lucide-react';
import {
  GRADE_DISTRIBUTION,
  scoreToGpa,
  scoreToLetter,
  STUDENT_COURSES,
  SUBJECT_PERFORMANCE,
} from '../data/mockData';
import { AvatarBadge, ChartTooltip, ProgressRing } from './UiPrimitives';

const GRADE_FILTERS = [
  { id: 'avgScore', label: 'All Grades' },
  { id: 'grade9', label: 'Grade 9' },
  { id: 'grade10', label: 'Grade 10' },
  { id: 'grade11', label: 'Grade 11' },
  { id: 'grade12', label: 'Grade 12' },
];

export function AcademicsView({ role, gradingQueue, onGradeItem }) {
  const [gradeFilter, setGradeFilter] = useState('avgScore');
  const [simScores, setSimScores] = useState(() =>
    STUDENT_COURSES.reduce((acc, c) => ({ ...acc, [c.id]: c.examScore }), {})
  );

  const chartData = useMemo(
    () =>
      SUBJECT_PERFORMANCE.map((s) => ({
        subject: s.subject.replace(' & Lab', '').replace(' Lit.', ''),
        score: s[gradeFilter],
        passRate: s.passRate,
      })),
    [gradeFilter]
  );

  const projectedStats = useMemo(() => {
    let weightedGpa = 0;
    let totalCredits = 0;
    let totalScore = 0;
    STUDENT_COURSES.forEach((c) => {
      const simExam = simScores[c.id] ?? c.examScore;
      const blended = c.currentScore * ((100 - c.targetWeight) / 100) + simExam * (c.targetWeight / 100);
      weightedGpa += scoreToGpa(blended) * c.credits;
      totalCredits += c.credits;
      totalScore += blended;
    });
    const gpa = totalCredits ? weightedGpa / totalCredits : 0;
    const avg = STUDENT_COURSES.length ? totalScore / STUDENT_COURSES.length : 0;
    const tier =
      gpa >= 3.9
        ? 'Principal’s High Honors'
        : gpa >= 3.7
        ? 'First Honor Roll'
        : gpa >= 3.4
        ? 'Honor Standing'
        : 'Good Standing';
    return { gpa, avg, tier };
  }, [simScores]);

  const resetSim = () =>
    setSimScores(STUDENT_COURSES.reduce((acc, c) => ({ ...acc, [c.id]: c.examScore }), {}));

  return (
    <div className="animate-view">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Academics & <em>Performance</em>
          </h1>
          <p className="page-subtitle">
            {role === 'student'
              ? 'Drag the final exam sliders to simulate your term GPA in real time.'
              : 'Compare department averages, inspect grade distributions, and track class progression.'}
          </p>
        </div>
        <div className="header-actions">
          <div className="segmented" role="tablist" aria-label="Grade level filter">
            {GRADE_FILTERS.map((f) => (
              <button
                key={f.id}
                className={gradeFilter === f.id ? 'active' : ''}
                onClick={() => setGradeFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Student Interactive What-If GPA Simulator (Featured on top for Student, below for others) */}
      {role === 'student' && (
        <div className="card mb-20">
          <div className="card-header">
            <div>
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <SlidersHorizontal size={16} color="var(--accent-emerald)" />
                Interactive What-If GPA Simulator
              </h3>
              <p className="card-subtitle">
                Adjust expected final exam scores to preview your blended Autumn Term GPA
              </p>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={resetSim}>
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div className="grid-12" style={{ alignItems: 'center' }}>
            <div className="col-span-8">
              {STUDENT_COURSES.map((course) => {
                const exam = simScores[course.id];
                const blended =
                  course.currentScore * ((100 - course.targetWeight) / 100) +
                  exam * (course.targetWeight / 100);
                return (
                  <div key={course.id} className="slider-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{course.subject}</div>
                      <div className="cell-person-sub">
                        Now {course.currentScore}% · Exam {course.targetWeight}%
                      </div>
                    </div>
                    <input
                      type="range"
                      min={60}
                      max={100}
                      value={exam}
                      className="range-slider"
                      onChange={(e) =>
                        setSimScores((prev) => ({
                          ...prev,
                          [course.id]: Number(e.target.value),
                        }))
                      }
                      aria-label={`${course.subject} simulated final score`}
                    />
                    <div style={{ textAlign: 'right' }}>
                      <div className="mono" style={{ fontWeight: 700, fontSize: 14 }}>
                        {exam}%
                      </div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--accent-emerald-text)', fontWeight: 600 }}>
                        {scoreToLetter(blended)} ({blended.toFixed(1)})
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className="col-span-4"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                padding: '18px',
                borderRadius: 16,
                background: 'var(--bg-surface-inset)',
                gap: 12,
              }}
            >
              <ProgressRing
                value={projectedStats.gpa}
                max={4.0}
                size={124}
                strokeWidth={11}
                color={projectedStats.gpa >= 3.8 ? 'var(--accent-emerald)' : 'var(--accent-amber)'}
                label={projectedStats.gpa.toFixed(2)}
                sublabel="Projected GPA"
              />
              <div>
                <div className="pill pill-emerald" style={{ marginBottom: 6 }}>
                  <Award size={13} /> {projectedStats.tier}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                  Blended average: <strong className="mono">{projectedStats.avg.toFixed(1)}%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid-12 mb-20">
        <div className="card col-span-7">
          <div className="card-header">
            <div>
              <h3 className="card-title">Subject Average Scores</h3>
              <p className="card-subtitle">
                Filtered by: {GRADE_FILTERS.find((f) => f.id === gradeFilter)?.label}
              </p>
            </div>
            <span className="pill pill-emerald">
              <TrendingUp size={12} /> +3.1% YoY
            </span>
          </div>
          <div style={{ width: '100%', height: 265 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip suffix="%" />} />
                <Bar dataKey="score" name="Class Avg" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.subject}
                      fill={
                        entry.score >= 90
                          ? 'var(--accent-emerald)'
                          : entry.score >= 86
                          ? 'var(--accent-cobalt)'
                          : 'var(--accent-amber)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-5">
          <div className="card-header">
            <div>
              <h3 className="card-title">Grade Distribution</h3>
              <p className="card-subtitle">1,248 active students across Autumn Term</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 185 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={GRADE_DISTRIBUTION} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="band" width={104} tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip suffix=" students" />} />
                <Bar dataKey="count" name="Students" radius={[0, 8, 8, 0]} barSize={22}>
                  {GRADE_DISTRIBUTION.map((d) => (
                    <Cell key={d.band} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)', fontSize: 12.5 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Pass rate across all bands</span>
            <strong className="mono" style={{ color: 'var(--accent-emerald-text)' }}>94.9%</strong>
          </div>
        </div>
      </div>

      {/* Teacher Quick Gradebook Queue */}
      {role === 'teacher' && (
        <div className="card mb-20">
          <div className="card-header">
            <div>
              <h3 className="card-title">Pending Assignment Reviews</h3>
              <p className="card-subtitle">Tap any letter score to instantly record & clear from your queue</p>
            </div>
            <span className="pill pill-cobalt mono">{gradingQueue.length} pending</span>
          </div>
          {gradingQueue.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', background: 'var(--accent-emerald-soft)', borderRadius: 12, color: 'var(--accent-emerald-text)', fontWeight: 700, fontSize: 13.5 }}>
              <CheckCircle2 size={18} /> All submissions graded for this session!
            </div>
          ) : (
            <div className="list-stack">
              {gradingQueue.map((item) => (
                <div key={item.id} className="list-row" style={{ flexWrap: 'wrap' }}>
                  <div className="cell-person">
                    <AvatarBadge initials={item.initials} tone={item.tone} size="sm" />
                    <div>
                      <div className="cell-person-name">{item.student} · <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.grade}</span></div>
                      <div className="cell-person-sub">{item.assignment} · submitted {item.submitted}</div>
                    </div>
                  </div>
                  <div className="grade-btn-group">
                    {['A+ 98', 'A 95', 'A- 91', 'B+ 88', 'B 83'].map((g) => (
                      <button key={g} className="grade-btn" onClick={() => onGradeItem(item.id, g)}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Department Benchmark Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Department Benchmark Matrix</h3>
            <p className="card-subtitle">Pass rates, lead faculty, and term-over-term change</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Code</th>
                <th>Lead Faculty</th>
                <th>Selected Avg</th>
                <th>Pass Rate</th>
                <th>Momentum</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECT_PERFORMANCE.map((row) => (
                <tr key={row.code}>
                  <td style={{ fontWeight: 700 }}>{row.subject}</td>
                  <td className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.code}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.teacher}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="mono" style={{ fontWeight: 700, width: 46 }}>
                        {row[gradeFilter].toFixed(1)}%
                      </span>
                      <div className="progress-track" style={{ width: 92 }}>
                        <div
                          className={`progress-fill ${row[gradeFilter] < 85 ? 'amber' : ''}`}
                          style={{ width: `${row[gradeFilter]}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="mono" style={{ fontWeight: 600 }}>{row.passRate}%</td>
                  <td>
                    <span className={`trend-pill ${row.delta >= 0 ? 'up' : 'down'}`}>
                      {row.delta >= 0 ? '+' : ''}
                      {row.delta.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
