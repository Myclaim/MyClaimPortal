import React from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import api from '../../../services/api';
import useAuth from '../../../hooks/useAuth';

const CATEGORY = 'Pre IPOs';
const MIN_QTY = 1;
const priceOf = (ipo) => String(ipo.price ?? '').replace(/[^0-9.]/g, '');

// Partner store: sells only what the admin has put in the Pre-IPO list
function PartnerStore({ clients = [], partners = [] }) {
  const { user } = useAuth();
  const [step, setStep] = React.useState(1);
  const [selectedFund, setSelectedFund] = React.useState(null);
  const [selectedClient, setSelectedClient] = React.useState(null);
  const [accountDetails, setAccountDetails] = React.useState('');
  const [price, setPrice] = React.useState('');
  const [qty, setQty] = React.useState('');
  const [isProposalSubmitting, setIsProposalSubmitting] = React.useState(false);
  const [mode, setMode] = React.useState('create'); // 'create' or 'history'
  const [proposals, setProposals] = React.useState([]);
  const [loadingProposals, setLoadingProposals] = React.useState(false);
  const [filterStatus, setFilterStatus] = React.useState('All');
  const [filterPartner, setFilterPartner] = React.useState('');
  const [products, setProducts] = React.useState([]);
  const [loadError, setLoadError] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');

  const loadProducts = async () => {
    try {
      const { data } = await api.get('/pre-ipo');
      setProducts(data.filter(ipo => ipo.status !== false));
      setLoadError('');
    } catch (err) {
      console.error('Failed to fetch the Pre-IPO list', err);
      setLoadError('The list could not be loaded. Please reload the page.');
    } finally {
      setLoading(false);
    }
  };
  const loadProposals = async () => {
    setLoadingProposals(true);
    try {
      const { data } = await api.get('/proposals');
      setProposals(data);
    } catch (err) {
      console.error(err);
    }
    setLoadingProposals(false);
  };
  React.useEffect(() => { loadProducts(); loadProposals(); }, []);

  const term = search.trim().toLowerCase();
  const displayProducts = products.filter(p => !term || [p.name, p.code, p.subCategory].some(v => String(v || '').toLowerCase().includes(term)));
  const today = new Date().toDateString();

  const filteredProposals = proposals.filter(p => {
    const s = p.status?.toLowerCase() || '';
    const isAccepted = s.includes('accepted') || s.includes('active') || s.includes('converted');
    const isDeclined = s.includes('declined');

    let matchStatus = true;
    if (filterStatus === 'Accepted') matchStatus = isAccepted;
    else if (filterStatus === 'Declined') matchStatus = isDeclined;
    else if (filterStatus === 'In Progress') matchStatus = !isAccepted && !isDeclined;
    else if (filterStatus !== 'All') matchStatus = (s === filterStatus.toLowerCase());

    let matchPartner = true;
    if (filterPartner) {
      const clientData = clients.find(c => c.name === p.clientName);
      const proposalPartnerId = clientData ? clientData.parent_id : null;
      if (filterPartner === 'self') {
        matchPartner = (!proposalPartnerId || proposalPartnerId === user?._id);
      } else {
        matchPartner = (proposalPartnerId === filterPartner);
      }
    }

    return matchStatus && matchPartner;
  });


  const handleFundSelect = (fund) => {
    setSelectedFund(fund);
    setPrice(priceOf(fund));
    setStep(2);
  };

  const handleClientSelect = (client) => {
    setSelectedClient(client);
    setStep(3);
  };

  const handleAccountSubmit = () => {
    if (!accountDetails) return;
    setStep(4);
  };

  const handleQtySubmit = () => {
    if (!qty || isNaN(qty) || !Number.isInteger(Number(qty)) || Number(qty) < MIN_QTY || Number(qty) > selectedFund.availableEquity || !price) return;
    setStep(5);
  };

  const handleConfirm = async () => {
    try {
      setIsProposalSubmitting(true);
      const totalInvestment = Number(qty) * Number(price);
      const payload = {
        clientName: selectedClient?.name || selectedClient?.username || selectedClient?.email || 'Unknown Client',
        serviceRequest: `${CATEGORY} - ${selectedFund?.name}`,
        category: CATEGORY,
        priority: 'High',
        status: 'Proposal Sent',
        notes: `Share Price: ₹${price} | No. of Shares: ${qty} | Total Investment: ₹${totalInvestment.toLocaleString('en-IN')} | Account Details: ${accountDetails} | Code: ${selectedFund?.code}`,
        sendToUserType: 'client'
      };

      const res = await api.post('/proposals', payload);
      if (res.status === 201 || res.status === 200) {
        // Also create a ticket for this proposal
        if (selectedClient) {
          try {
            await api.post('/tickets', {
              ticketNo: String(Date.now()),
              clientId: selectedClient._id || selectedClient.id,
              hubType: 'Store Hub',
              subject: `${CATEGORY} Proposal: ${selectedFund?.name || 'Shares'}`,
              service: `${CATEGORY} - ${selectedFund?.name || 'Order'}`,
              companyName: selectedFund?.name || '',
              priority: 'high',
              notes: `Proposal Sent | Price: ₹${price} | Qty: ${qty} | Total: ₹${totalInvestment.toLocaleString('en-IN')} | Code: ${selectedFund?.code}`,
              shares: Number(qty) || 0,
              estValue: `₹${totalInvestment.toLocaleString('en-IN')}`
            });
          } catch (tErr) {
            console.error('Failed to create ticket for proposal:', tErr);
          }
        }

        // Reserve the shares
        let message = 'Proposal shared with client successfully!';
        try {
          await api.post(`/pre-ipo/${selectedFund._id}/allocate`, {
            clientId: selectedClient._id || selectedClient.id,
            clientName: selectedClient.name || 'Unknown',
            quantity: Number(qty)
          });
        } catch (allocErr) {
          console.error('Allocation error:', allocErr);
          message = 'The proposal was sent, but the shares were not reserved: ' + (allocErr.response?.data?.message || allocErr.message);
        }
        loadProducts();
        loadProposals();
        alert(message);
        setStep(1);
        setSelectedFund(null);
        setSelectedClient(null);
        setAccountDetails('');
        setPrice('');
        setQty('');
      } else {
        alert("Failed to confirm order.");
      }
    } catch (err) {
      console.error(err);
      alert("Error confirming order.");
    } finally {
      setIsProposalSubmitting(false);
    }
  };

  return (
    <div style={{ paddingBottom: '40px', color: '#fff' }}>
      {/* Top Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        {[
          { label: 'SHARES ON SALE', val: products.length, color: '#3b82f6' },
          { label: 'REGISTERED CLIENTS', val: clients.length, color: '#22c55e' },
          { label: 'MY PROPOSALS', val: proposals.length, color: '#a855f7' },
          { label: 'PROPOSALS TODAY', val: proposals.filter(p => new Date(p.createdAt).toDateString() === today).length, color: '#f97316' },
        ].map((s, i) => (
          <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderLeft: `3px solid ${s.color}`, borderRadius: '12px', padding: '16px 20px' }}>
            <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em', marginBottom: '8px' }}>{s.label}</div>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>{s.val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '16px', marginBottom: '32px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
        <button onClick={() => setMode('create')} style={{ background: 'transparent', border: 'none', color: mode === 'create' ? '#22c55e' : 'var(--text-muted)', fontSize: '15px', fontWeight: mode === 'create' ? 800 : 600, cursor: 'pointer', borderBottom: mode === 'create' ? '2px solid #22c55e' : 'none', paddingBottom: '12px', marginBottom: '-14px' }}>
          Create New Proposal
        </button>
        <button onClick={() => setMode('history')} style={{ background: 'transparent', border: 'none', color: mode === 'history' ? '#22c55e' : 'var(--text-muted)', fontSize: '15px', fontWeight: mode === 'history' ? 800 : 600, cursor: 'pointer', borderBottom: mode === 'history' ? '2px solid #22c55e' : 'none', paddingBottom: '12px', marginBottom: '-14px' }}>
          History & Status
        </button>
      </div>

      {mode === 'history' ? (
        <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '24px' }}>Proposals</h3>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {['All', 'In Progress', 'Accepted', 'Declined'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  border: filterStatus === status ? 'none' : '1px solid rgba(255,255,255,0.1)',
                  background: filterStatus === status ? '#22c55e' : 'transparent',
                  color: filterStatus === status ? '#fff' : 'var(--text-muted)',
                  transition: 'all 0.2s ease'
                }}
              >
                {status}
              </button>
            ))}

            {partners.length > 0 && (
            <>
            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)', margin: '0 8px' }}></div>

            <select
              value={filterPartner || ''}
              onChange={(e) => setFilterPartner(e.target.value)}
              style={{
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '8px 16px',
                color: '#fff',
                outline: 'none',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              <option value="">All Partners</option>
              <option value="self">My Clients</option>
              {partners.filter(p => p.role === 'partner').map(p => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
            </>
            )}
          </div>
          {loadingProposals ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0' }}>Loading history...</div>
          ) : filteredProposals.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 0', background: 'rgba(255,255,255,0.01)', borderRadius: '12px' }}>No proposals match the current filter.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredProposals.map((p, i) => {
                const isAccepted = p.status?.toLowerCase().includes('accept');
                const isDeclined = p.status?.toLowerCase().includes('declin');
                const badgeColor = isAccepted ? '#10b981' : isDeclined ? '#ef4444' : '#f59e0b';

                return (
                  <div key={p._id || i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '8px' }}>{p.serviceRequest}</div>
                      <div style={{ fontSize: '14px', color: 'var(--text)', marginBottom: '8px', fontWeight: 600 }}>Client: <span style={{ color: '#fff', fontWeight: 800 }}>{p.clientName}</span></div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, maxWidth: '600px' }}>{p.notes}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                      <div style={{ background: `${badgeColor}20`, color: badgeColor, border: `1px solid ${badgeColor}40`, padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 800 }}>
                        {p.status}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        {new Date(p.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <ArrowLeft size={16} /> Back
            </button>
          )}

          {/* Stepper */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px', position: 'relative', overflowX: 'auto', paddingBottom: '10px' }}>
            <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 0 }} />
            {[
              { num: 1, label: 'Select Fund' },
              { num: 2, label: 'Choose Client' },
              { num: 3, label: 'Account Details' },
              { num: 4, label: 'Set Price & Quantity' },
              { num: 5, label: 'Proposal Summary' }
            ].map(s => {
              const isActive = step === s.num;
              const isDone = step > s.num;
              return (
                <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg)', padding: '0 12px', position: 'relative', zIndex: 1, whiteSpace: 'nowrap' }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: isDone ? '#22c55e' : isActive ? 'transparent' : 'rgba(255,255,255,0.1)', border: isActive ? '1px solid #a855f7' : 'none', color: isDone ? '#000' : isActive ? '#a855f7' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800 }}>
                    {isDone ? '✓' : s.num}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: isDone ? '#22c55e' : isActive ? '#a855f7' : 'rgba(255,255,255,0.4)' }}>{s.label}</span>
                </div>
              );
            })}
          </div>

          {/* Content based on Step */}
          {step === 1 && (
            <>
            <input aria-label="Search shares" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, code or sector..." style={{ width: '100%', maxWidth: 420, boxSizing: 'border-box', padding: '12px 16px', marginBottom: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'inherit' }} />
            {displayProducts.length === 0 && (
              <p role="status" style={{ color: 'var(--text-muted)' }}>{loadError || (loading ? 'Loading…' : term ? 'Nothing found.' : 'No Pre-IPO shares are on sale right now.')}</p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {displayProducts.map(fund => (
                <div key={fund._id} onClick={() => handleFundSelect(fund)} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid rgba(255,255,255,0.1)`, borderRadius: '16px', padding: '24px', cursor: 'pointer', transition: 'all 0.2s' }} className="pre-ipo-card">
                  <style>{`
                .pre-ipo-card:hover { border-color: #22c55e !important; }
              `}</style>
                  <div style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>{fund.name}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>{fund.subCategory || 'Pre-IPO'}</div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>CODE</span>
                    <span style={{ fontSize: '13px', fontWeight: 800 }}>{fund.code}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)' }}>PRICE / AVAILABLE</span>
                    <span style={{ fontSize: '13px', fontWeight: 800 }}>₹{priceOf(fund)} / {fund.availableEquity}</span>
                  </div>

                  <div style={{ color: '#22c55e', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Choose Client <ArrowRight size={16} />
                  </div>
                </div>
              ))}
            </div>
            </>
          )}

          {step === 2 && (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '32px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '24px' }}>Select Client for {selectedFund?.name}</h3>

              <div style={{ display: 'grid', gap: '12px', maxHeight: '400px', overflowY: 'auto', paddingRight: '8px' }}>
                {clients.map((c, i) => {
                  return (
                    <div key={i} onClick={() => handleClientSelect(c)} style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="pre-ipo-client">
                      <style>{`.pre-ipo-client:hover { background: rgba(255,255,255,0.08) !important; }`}</style>
                      <div>
                        <span style={{ fontWeight: 700, display: 'block' }}>{c.name || c.username || c.email}</span>
                      </div>
                      <ArrowRight size={16} color="#22c55e" />
                    </div>
                  )
                })}
                {clients.length === 0 && (
                  <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No clients found. Please add a client first.</div>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '24px' }}>
                <button onClick={() => setStep(1)} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 24px', fontSize: '14px', fontWeight: 800, cursor: 'pointer' }}>Back to Products</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '32px', maxWidth: '600px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>Account Details</div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '32px' }}>Enter client's demat or holding account details for {selectedFund?.name}</div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>ACCOUNT DETAILS / BOID</label>
                  <input type="text" value={accountDetails} onChange={e => setAccountDetails(e.target.value)} placeholder="Enter Demat ID or equivalent" style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 20px', color: '#fff', fontSize: '15px', outline: 'none' }} onFocus={e => e.target.style.borderColor = '#a855f7'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '40px' }}>
                <button onClick={() => setStep(2)} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 24px', fontSize: '14px', fontWeight: 800, cursor: 'pointer' }}>Back</button>
                <button onClick={handleAccountSubmit} disabled={!accountDetails} style={{ background: '#a855f7', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px 24px', fontSize: '14px', fontWeight: 800, cursor: (!accountDetails) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: (!accountDetails) ? 0.5 : 1 }}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '32px', maxWidth: '600px' }}>
              <div style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px' }}>Set Price & Quantity</div>
              <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '32px' }}>{CATEGORY} • {selectedFund?.name}</div>

              <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>SHARE PRICE (₹)</label>
                  <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="e.g. 6" style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 20px', color: '#fff', fontSize: '16px', outline: 'none' }} onFocus={e => e.target.style.borderColor = '#a855f7'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>NO. OF SHARES</label>
                  <input type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder={`Min: ${MIN_QTY}`} style={{ width: '100%', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 20px', color: '#fff', fontSize: '16px', outline: 'none' }} onFocus={e => e.target.style.borderColor = '#a855f7'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.2)'} />
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>Available: {selectedFund?.availableEquity}</div>
                </div>
              </div>

              {(price && qty) && (
                <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: '#d8b4fe', fontWeight: 700 }}>Total Investment</span>
                  <span style={{ fontSize: '18px', color: '#fff', fontWeight: 800 }}>₹{(Number(price) * Number(qty)).toLocaleString('en-IN')}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '40px' }}>
                <button onClick={() => setStep(3)} style={{ background: 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '14px 24px', fontSize: '14px', fontWeight: 800, cursor: 'pointer' }}>Back</button>
                <button onClick={handleQtySubmit} disabled={!qty || !price || !Number.isInteger(Number(qty)) || Number(qty) < MIN_QTY || Number(qty) > selectedFund?.availableEquity} style={{ background: '#a855f7', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px 24px', fontSize: '14px', fontWeight: 800, cursor: (!qty || !price || !Number.isInteger(Number(qty)) || Number(qty) < MIN_QTY || Number(qty) > selectedFund?.availableEquity) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: (!qty || !price || !Number.isInteger(Number(qty)) || Number(qty) < MIN_QTY || Number(qty) > selectedFund?.availableEquity) ? 0.5 : 1 }}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '32px', maxWidth: '600px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>Proposal Summary</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '32px' }}>Please Check & Confirm the Proposal before sending</p>

              <div style={{ background: '#fff', color: '#000', borderRadius: '12px', padding: '24px', marginBottom: '32px' }}>
                {/* Client Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fca5a5', color: '#991b1b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800 }}>
                    {selectedClient?.name ? selectedClient.name.charAt(0).toUpperCase() : 'C'}
                  </div>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827' }}>{selectedClient?.name || selectedClient?.username || 'Unknown Client'}</div>
                    <div style={{ fontSize: '12px', color: '#6b7280' }}>{selectedClient?.phone || ''}</div>
                    <div style={{ fontSize: '12px', color: '#9ca3af' }}>{selectedClient?.email || ''}</div>
                  </div>
                </div>

                {/* Fund Info */}
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827', marginBottom: '24px' }}>
                  {selectedFund?.name}
                </div>

                {/* Price & Qty */}
                <div style={{ display: 'flex', gap: '48px', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Share Price</div>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827' }}>{price}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>No. of Shares</div>
                    <div style={{ fontSize: '16px', fontWeight: 800, color: '#111827' }}>{qty}</div>
                  </div>
                </div>

                {/* Total Investment & Share button */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '4px' }}>Total Investment</div>
                    <div style={{ fontSize: '20px', fontWeight: 900, color: '#111827' }}>₹{(Number(price) * Number(qty)).toLocaleString('en-IN')}</div>
                  </div>
                  <button onClick={handleConfirm} disabled={isProposalSubmitting} style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontSize: '14px', fontWeight: 700, cursor: isProposalSubmitting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isProposalSubmitting ? 0.7 : 1, transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#6d28d9'} onMouseLeave={e => e.currentTarget.style.background = '#7c3aed'}>
                    {isProposalSubmitting ? 'Sharing...' : 'Share Proposal →'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <button onClick={() => setStep(4)} style={{ background: 'transparent', color: '#fff', border: 'none', padding: '8px 0', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  ← Back to Set Price & Quantity
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default PartnerStore;
