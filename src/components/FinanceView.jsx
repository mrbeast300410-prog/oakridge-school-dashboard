import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertCircle,
  BellRing,
  Check,
  CheckCircle2,
  FileText,
  Printer,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import oakridgeCrestImg from '../assets/oakridge-crest.webp?inline';
import { FEE_CATEGORIES, REVENUE_SERIES } from '../data/mockData';
import { ChartTooltip, ProgressRing, StatusPill } from './UiPrimitives';

const STATUS_FILTERS = ['All', 'Paid', 'Pending', 'Overdue'];

export function FinanceView({ role, invoices, onMarkPaid, onSendReminder, onRemindAllOverdue }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [receiptInvoice, setReceiptInvoice] = useState(null);

  const visibleInvoices = useMemo(() => {
    const base = role === 'student' ? invoices.filter((i) => i.student === 'Ananya Rao') : invoices;
    const q = query.trim().toLowerCase();
    return base.filter((inv) => {
      if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.student.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q) ||
        inv.category.toLowerCase().includes(q)
      );
    });
  }, [invoices, role, statusFilter, query]);

  const paidSum = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0);
  const pendingSum = invoices.filter((i) => i.status === 'Pending').reduce((s, i) => s + i.amount, 0);
  const overdueSum = invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0);
  const totalSum = paidSum + pendingSum + overdueSum;
  const pct = totalSum ? Math.round((paidSum / totalSum) * 100) : 100;
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="animate-view">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Fee Collection & <em>Finance</em>
          </h1>
          <p className="page-subtitle">
            {role === 'student'
              ? 'View your tuition settlement status and download official digital receipts.'
              : 'Track tuition collections, reconcile invoices, and send gentle payment reminders.'}
          </p>
        </div>
        {role !== 'student' && overdueCount > 0 && (
          <div className="header-actions">
            <button className="btn btn-amber" onClick={onRemindAllOverdue}>
              <BellRing size={15} />
              Remind All Overdue ({overdueCount})
            </button>
          </div>
        )}
      </div>

      {/* Top KPI Row */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Batch Collected</span>
            <span className="kpi-icon-box emerald"><CheckCircle2 size={17} /></span>
          </div>
          <div className="kpi-value">${paidSum.toLocaleString()}</div>
          <div className="kpi-footer">
            <span className="trend-pill up">{pct}% settled</span>
            <span>of ${totalSum.toLocaleString()}</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending Due</span>
            <span className="kpi-icon-box amber"><Wallet size={17} /></span>
          </div>
          <div className="kpi-value">${pendingSum.toLocaleString()}</div>
          <div className="kpi-footer">
            <span className="trend-pill neutral">
              {invoices.filter((i) => i.status === 'Pending').length} invoices
            </span>
            <span>within grace window</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Overdue Balance</span>
            <span className="kpi-icon-box coral"><AlertCircle size={17} /></span>
          </div>
          <div className="kpi-value">${overdueSum.toLocaleString()}</div>
          <div className="kpi-footer">
            <span className={`trend-pill ${overdueCount > 0 ? 'down' : 'up'}`}>
              {overdueCount} overdue
            </span>
            <span>follow-up ready</span>
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Term Gross Revenue</span>
            <span className="kpi-icon-box cobalt"><FileText size={17} /></span>
          </div>
          <div className="kpi-value">$1.03M</div>
          <div className="kpi-footer">
            <span className="trend-pill up">+6.4%</span>
            <span>vs. last Autumn</span>
          </div>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid-12 mb-20">
        <div className="card col-span-7">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Collection vs. Pending</h3>
              <p className="card-subtitle">Tuition and campus fee receipts (Jul – Dec 2026)</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 245 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_SERIES} margin={{ top: 6, right: 10, left: -10, bottom: 0 }} barGap={5}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip prefix="$" />} />
                <Bar dataKey="collected" name="Collected" fill="var(--accent-emerald)" radius={[7, 7, 0, 0]} maxBarSize={30} />
                <Bar dataKey="pending" name="Pending" fill="var(--accent-amber)" radius={[7, 7, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card col-span-5" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="card-header">
            <div>
              <h3 className="card-title">Settlement Progress</h3>
              <p className="card-subtitle">Live batch ratio + revenue mix</p>
            </div>
            <ProgressRing
              value={pct}
              size={72}
              strokeWidth={7}
              color="var(--accent-emerald)"
              label={`${pct}%`}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {FEE_CATEGORIES.map((cat) => (
              <div key={cat.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
                  <span style={{ fontWeight: 600 }}>{cat.name}</span>
                  <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                    ${(cat.amount / 1000).toFixed(1)}k ({cat.value}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${cat.value}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="card">
        <div className="filter-bar">
          <div>
            <h3 className="card-title">Fee Invoices Ledger</h3>
            <p className="card-subtitle">Click Mark Paid to update the settlement ring live</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="segmented">
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  className={statusFilter === st ? 'active' : ''}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                className="input search-input"
                style={{ minWidth: 200 }}
                placeholder="Search invoice or student..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Student</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleInvoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="mono" style={{ fontWeight: 600, fontSize: 12.5 }}>{inv.id}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{inv.student}</div>
                    <div className="cell-person-sub">Grade {inv.grade}</div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{inv.category}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>${inv.amount.toLocaleString()}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{inv.dueDate}</td>
                  <td><StatusPill status={inv.status} /></td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      {inv.status !== 'Paid' && role !== 'student' && (
                        <>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => onSendReminder(inv.id)}
                            disabled={inv.reminded}
                            style={inv.reminded ? { opacity: 0.65 } : undefined}
                          >
                            {inv.reminded ? <Check size={12} /> : <BellRing size={12} />}
                            {inv.reminded ? 'Sent' : 'Remind'}
                          </button>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => onMarkPaid(inv.id)}
                          >
                            Mark Paid
                          </button>
                        </>
                      )}
                      {inv.status === 'Paid' && (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => setReceiptInvoice(inv)}
                        >
                          <FileText size={12} /> Receipt
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Preview Modal */}
      {receiptInvoice && (
        <div className="overlay" onClick={() => setReceiptInvoice(null)} role="dialog" aria-modal="true">
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3 className="card-title">Official Payment Receipt</h3>
                <p className="card-subtitle mono">{receiptInvoice.id}</p>
              </div>
              <button className="icon-btn" onClick={() => setReceiptInvoice(null)} aria-label="Close receipt">
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '1px solid var(--border-subtle)' }}>
                <img
                  src={oakridgeCrestImg}
                  alt="Oakridge Academy"
                  style={{ width: 44, height: 44, borderRadius: 10, border: '1px solid var(--border-subtle)' }}
                />
                <div>
                  <div style={{ fontWeight: 800 }}>Oakridge Academy</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Accounts & Bursar Office · Autumn Term 2026</div>
                </div>
                <span className="pill pill-emerald" style={{ marginLeft: 'auto' }}>PAID</span>
              </div>

              <div className="grid-2" style={{ fontSize: 13 }}>
                <div>
                  <div className="cell-person-sub">Student</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{receiptInvoice.student} (Grade {receiptInvoice.grade})</div>
                </div>
                <div>
                  <div className="cell-person-sub">Payment Method</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{receiptInvoice.method}</div>
                </div>
                <div>
                  <div className="cell-person-sub">Fee Category</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{receiptInvoice.category}</div>
                </div>
                <div>
                  <div className="cell-person-sub">Settled Date</div>
                  <div style={{ fontWeight: 700, marginTop: 2 }}>{receiptInvoice.dueDate}</div>
                </div>
              </div>

              <div style={{ background: 'var(--bg-surface-inset)', borderRadius: 12, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600 }}>Total Amount Paid</span>
                <span className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent-emerald-text)' }}>
                  ${receiptInvoice.amount.toLocaleString()}.00
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setReceiptInvoice(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={14} /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
