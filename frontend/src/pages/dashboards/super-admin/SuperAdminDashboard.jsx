import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, BarChart2, Building2, CheckCircle, Clock, FileText, ShieldCheck, Target, Users } from 'lucide-react';

const card = { background: '#0D1526', border: '1px solid rgba(255,255,255,.06)', borderRadius: 18, padding: 24 };
const grid = (min) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 20, marginBottom: 24 });
const heading = { fontSize: 16, fontWeight: 800, color: 'var(--text)' };
const muted = { fontSize: 12, color: 'var(--text-muted)' };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const QUICK_ACTIONS = [
  { icon: <Building2 size={16} />, label: 'Partners', to: '/partner-list', color: '#00D084' },
  { icon: <Users size={16} />, label: 'Admins', to: '/admin-list', color: '#3b82f6' },
  { icon: <BarChart2 size={16} />, label: 'Reports', to: '/super-admin/analytics', color: '#a78bfa' },
  { icon: <ShieldCheck size={16} />, label: 'AI Workspace', to: '/super-admin/ai-workspace', color: '#f59e0b' },
];

// Every figure here comes from GET /api/dashboard
const SuperAdminDashboard = ({ stats, loading }) => {
  const navigate = useNavigate();
  const [year, setYear] = useState('thisYear');
  const show = (value) => (loading ? '…' : value ?? 0);

  const users = stats?.users || {};
  const tickets = stats?.tickets || {};
  const cards = [
    { label: 'Clients', value: users.client, note: `${show((users.partner || 0) + (users.super_partner || 0))} partners`, icon: <Users size={20} />, color: '#00D084' },
    { label: 'Tickets', value: tickets.total, note: `${show(tickets.completed)} completed`, icon: <FileText size={20} />, color: '#3b82f6' },
    { label: 'Not Started', value: tickets.active, note: 'Tickets still waiting for work', icon: <AlertTriangle size={20} />, color: '#f59e0b' },
    { label: 'Leads', value: stats?.leads?.total, note: `${show(stats?.leads?.new)} new`, icon: <Target size={20} />, color: '#a78bfa' },
    { label: 'Proposals', value: stats?.proposals?.total, note: `${show(stats?.proposals?.active)} active`, icon: <CheckCircle size={20} />, color: '#17E6A1' },
    { label: 'Team', value: (users.employee || 0) + (users.admin || 0), note: `${show(users.admin)} admins, ${show(users.employee)} employees`, icon: <ShieldCheck size={20} />, color: '#60a5fa' },
  ];

  const opened = stats?.monthly?.[year]?.opened || Array(12).fill(0);
  const completed = stats?.monthly?.[year]?.completed || Array(12).fill(0);
  const highest = Math.max(1, ...opened, ...completed);
  const activity = stats?.activity || [];

  return (
    <>
      <div style={grid(160)}>
        {cards.map((c) => (
          <div key={c.label} style={card}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: `${c.color}18`, color: c.color, display: 'grid', placeItems: 'center', marginBottom: 14 }}>{c.icon}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: 'var(--text)', lineHeight: 1, marginBottom: 6 }}>{show(c.value)}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{c.label}</div>
            <div style={muted}>{c.note}</div>
          </div>
        ))}
      </div>

      <div style={{ ...grid(320), alignItems: 'start' }}>
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
            <div>
              <div style={heading}>Tickets by Month</div>
              <div style={{ ...muted, marginTop: 4 }}>
                <span style={{ color: '#3b82f6' }}>■</span> Opened &nbsp; <span style={{ color: '#17E6A1' }}>■</span> Completed
              </div>
            </div>
            <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)} style={{ background: '#0D1526', border: '1px solid rgba(255,255,255,.12)', borderRadius: 10, color: 'var(--text)', fontSize: 12, padding: '6px 12px' }}>
              <option value="thisYear">This Year</option>
              <option value="lastYear">Last Year</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 180 }}>
            {MONTHS.map((month, i) => (
              <div key={month} title={`${month}: ${opened[i]} opened, ${completed[i]} completed`} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 6, minWidth: 0 }}>
                <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  <div style={{ flex: 1, height: `${(opened[i] / highest) * 100}%`, minHeight: 2, background: '#3b82f6', borderRadius: '4px 4px 0 0' }} />
                  <div style={{ flex: 1, height: `${(completed[i] / highest) * 100}%`, minHeight: 2, background: '#17E6A1', borderRadius: '4px 4px 0 0' }} />
                </div>
                <div style={{ fontSize: 10, textAlign: 'center', color: 'var(--text-light)' }}>{month}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ ...card, marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={heading}>Recent Activity</div>
              <button type="button" onClick={() => navigate('/super-admin/activity')} style={{ background: 'rgba(23,230,161,.1)', border: '1px solid rgba(23,230,161,.25)', color: '#17E6A1', fontSize: 11, fontWeight: 800, padding: '6px 12px', borderRadius: 8, cursor: 'pointer' }}>
                View All
              </button>
            </div>
            {!loading && activity.length === 0 && <div style={muted}>No activity yet.</div>}
            {activity.map((a) => (
              <div key={a._id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflowWrap: 'anywhere' }}>{a.action}</div>
                <div style={{ ...muted, fontSize: 11, marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={10} />
                  {new Date(a.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  {a.user?.name ? ` · ${a.user.name}` : ''}
                </div>
              </div>
            ))}
          </div>

          <div style={card}>
            <div style={{ ...heading, marginBottom: 14 }}>Shortcuts</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {QUICK_ACTIONS.map((a) => (
                <button key={a.label} type="button" onClick={() => navigate(a.to)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 12, color: 'var(--text)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                  <span style={{ color: a.color, display: 'flex' }}>{a.icon}</span>{a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SuperAdminDashboard;
