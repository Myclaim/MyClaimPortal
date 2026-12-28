import React from 'react';
import { Users, Zap, UserPlus, CheckSquare, Plus, FileText } from 'lucide-react';

const card = { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 20, padding: 24 };
const heading = { fontSize: 16, fontWeight: 800, color: 'var(--text)', marginBottom: 4 };
const small = { fontSize: 12, color: 'var(--text-muted)' };
const grid = (min) => ({ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`, gap: 20, marginBottom: 20 });

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const isOpen = (t) => ['active', 'in_process'].includes(t.status);
const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0);
const isRecent = (x) => Date.now() - new Date(x.createdAt).getTime() < WEEK_MS;
const clientIdOf = (t) => String(t.client?._id || t.client || '');

const STATUS = {
  active: ['Active', '#22c55e'],
  in_process: ['In Process', '#f59e0b'],
  completed: ['Completed', '#3b82f6'],
  closed: ['Closed', '#94a3b8'],
};

const Bar = ({ value, color }) => (
  <div style={{ width: '100%', height: 6, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden' }}>
    <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: 4 }} />
  </div>
);

// Home page of the partner and super partner portals. Every figure is counted
// from the partner's own leads, clients and tickets.
const PartnerHome = ({ leads = [], clients = [], tickets = [], onNavigate }) => {
  const openTickets = tickets.filter(isOpen).length;
  const doneTickets = tickets.filter((t) => t.status === 'completed').length;
  const converted = leads.filter((l) => l.status === 'converted').length;
  const newest = [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const kpis = [
    { title: 'My Clients', value: clients.length, icon: Users, note: `${clients.filter(isRecent).length} new in 7 days` },
    { title: 'Open Tickets', value: openTickets, icon: Zap, note: `${tickets.length} in total` },
    { title: 'My Leads', value: leads.length, icon: UserPlus, note: `${leads.filter(isRecent).length} new in 7 days` },
    { title: 'Leads Converted', value: converted, icon: CheckSquare, note: `${percent(converted, leads.length)}% of leads` },
  ];
  const actions = [
    { label: 'New Lead', icon: Plus, color: '#8b5cf6', to: 'leads' },
    { label: 'My Clients', icon: Users, color: '#22c55e', to: 'clients' },
    { label: 'Documents', icon: FileText, color: '#22c55e', to: 'document' },
    { label: 'Tasks', icon: CheckSquare, color: '#f59e0b', to: 'task' },
  ];

  return (
    <>
      <div style={grid(200)}>
        {kpis.map(({ title, value, icon: Icon, note }) => (
          <div key={title} style={card}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(34,197,94,0.1)', display: 'grid', placeItems: 'center', color: '#22c55e', marginBottom: 20 }}>
              <Icon size={20} />
            </div>
            <div style={{ ...small, fontSize: 13, marginBottom: 8 }}>{title}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text)', lineHeight: 1, marginBottom: 12 }}>{value}</div>
            <div style={small}>{note}</div>
          </div>
        ))}
      </div>

      <div style={grid(300)}>
        <div style={card}>
          <div style={heading}>Quick Actions</div>
          <div style={{ ...small, marginBottom: 20 }}>Shortcuts to common tasks</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {actions.map(({ label, icon: Icon, color, to }) => (
              <button key={label} type="button" onClick={() => onNavigate(to)} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 10px', cursor: 'pointer', color: 'var(--text)', fontSize: 12, fontWeight: 700 }}>
                <span style={{ width: 40, height: 40, margin: '0 auto 12px', borderRadius: 12, background: `${color}15`, color, display: 'grid', placeItems: 'center' }}><Icon size={18} /></span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div style={card}>
          <div style={heading}>Ticket Tracker</div>
          <div style={{ ...small, marginBottom: 20 }}>All tickets of your clients</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--text)', lineHeight: 1, marginBottom: 16 }}>{tickets.length}</div>
          {[['New in 7 days', tickets.filter(isRecent).length], ['Open', openTickets], ['Completed', doneTickets]].map(([label, n]) => (
            <div key={label} style={{ ...small, display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
              {label}<strong style={{ color: 'var(--text)' }}>{n}</strong>
            </div>
          ))}
          <div style={{ marginTop: 12 }}><Bar value={percent(doneTickets, tickets.length)} color="#8b5cf6" /></div>
          <div style={{ ...small, marginTop: 6 }}>{percent(doneTickets, tickets.length)}% completed</div>
        </div>
      </div>

      <div style={{ ...grid(300), marginBottom: 40, alignItems: 'start' }}>
        <div style={card}>
          <div style={heading}>Client Progress</div>
          <div style={{ ...small, marginBottom: 20 }}>Completed tickets of each client</div>
          {clients.length === 0 && <div style={small}>No clients yet.</div>}
          {clients.slice(0, 5).map((client) => {
            const own = tickets.filter((t) => clientIdOf(t) === String(client._id));
            const done = own.filter((t) => t.status === 'completed').length;
            return (
              <div key={client._id} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>
                  <span>{client.name}</span>
                  <span style={small}>{own.length ? `${done} of ${own.length} done` : 'No tickets'}</span>
                </div>
                <Bar value={percent(done, own.length)} color="#22c55e" />
              </div>
            );
          })}
        </div>

        <div style={card}>
          <div style={{ ...heading, marginBottom: 16 }}>Latest Tickets</div>
          {newest.length === 0 && <div style={small}>No tickets yet.</div>}
          {newest.map((t) => {
            const [label, color] = STATUS[t.status] || [t.status, '#94a3b8'];
            return (
              <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{t.service}</div>
                  <div style={small}>{t.client?.name || 'Client'} · {new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                </div>
                <span style={{ alignSelf: 'center', background: `${color}22`, color, padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default PartnerHome;
