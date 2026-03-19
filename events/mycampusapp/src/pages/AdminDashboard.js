import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import Certificate from '../components/Certificate';

const BASE = 'http://localhost:8080/api';

const api = {
  get: (path) => fetch(`${BASE}${path}`).then(r => r.json()),
  post: (path, data) => fetch(`${BASE}${path}`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) }).then(r => r.json()),
  put: (path, data) => fetch(`${BASE}${path}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: data ? JSON.stringify(data) : undefined }).then(r => r.json()),
  del: (path) => fetch(`${BASE}${path}`, { method:'DELETE' }).then(r => r.json()),
};

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [showCert, setShowCert] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(null);
  const [showDeleteEvent, setShowDeleteEvent] = useState(null);
  const [showScreenshot, setShowScreenshot] = useState(null); // { reg }
  const [selectedPayments, setSelectedPayments] = useState([]);
  const [deletingSelected, setDeletingSelected] = useState(false);
  const [activeTab, setActiveTab] = useState('attendance');
  const [newEvent, setNewEvent] = useState({ title:'', description:'', date:'', venue:'', address:'', price:250, hall:'', image:'https://picsum.photos/seed/event/800/600' });
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [availableHalls, setAvailableHalls] = useState([]);
  const [verifying, setVerifying] = useState(false);

  const ALL_HALLS = ['Ragam Hall','Kalaiyaragam','Veena Hall','Sangamam','Ignitron','Pallavi Hall'];

  const load = async () => {
    const [regs, evs, st] = await Promise.all([
      api.get('/registrations'),
      api.get('/events'),
      api.get('/stats')
    ]);
    setRegistrations(regs); setEvents(evs); setStats(st); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCheckIn = async (id) => { await api.put(`/registrations/${id}/checkin`); load(); };
  const handleCertificate = async (id) => { await api.put(`/registrations/${id}/certificate`); load(); };
  const handleDelete = async (id) => { await api.del(`/registrations/${id}`); setShowDeleteModal(null); load(); };
  const handleDeleteEvent = async (id) => { await api.del(`/events/${id}`); setShowDeleteEvent(null); load(); };
  const isEventPast = (date) => new Date(date) < new Date();

  const handleVerify = async (id, action) => {
    setVerifying(true);
    await api.put(`/registrations/${id}/verify`, { action });
    setVerifying(false);
    setShowScreenshot(null);
    load();
  };

  const openCreateEvent = async () => {
    try {
      const hallData = await api.get('/halls');
      setAvailableHalls(hallData.available || ALL_HALLS);
    } catch(e) {
      const bookedHalls = events.map(e => e.hall).filter(Boolean);
      setAvailableHalls(ALL_HALLS.filter(h => !bookedHalls.includes(h)));
    }
    setShowCreateEvent(true);
  };

  const handleCreateEvent = async () => {
    if (!newEvent.title || !newEvent.hall) return;
    setCreating(true);
    await api.post('/events', newEvent);
    setShowCreateEvent(false);
    setNewEvent({ title:'', description:'', date:'', venue:'', address:'', price:250, hall:'', image:'https://picsum.photos/seed/event/800/600' });
    setCreating(false);
    load();
  };

  const filtered = registrations.filter(r =>
    r.teamName?.toLowerCase().includes(search.toLowerCase()) ||
    r.user?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const pendingVerification = registrations.filter(r => r.paymentScreenshot && r.status === 'pending_verification');
  const deptData = stats ? Object.entries(stats.departmentStats || {}).map(([name, count]) => ({ name, count })) : [];
  const trendData = stats ? Object.entries(stats.trend || {}).map(([month, count]) => ({ month, count })) : [];
  const ratingData = stats?.avgRatings || [];

  const statCards = stats ? [
    { label:'Total Events', value:stats.totalEvents, color:'#6366f1', bg:'linear-gradient(135deg,#6366f1,#818cf8)', icon:'📅' },
    { label:'Total Registrations', value:stats.totalRegistrations, color:'#16a34a', bg:'linear-gradient(135deg,#16a34a,#22c55e)', icon:'👥' },
    { label:'Checked-In Today', value:stats.checkedInToday, color:'#f59e0b', bg:'linear-gradient(135deg,#f59e0b,#fbbf24)', icon:'✅' },
    { label:'Feedback Received', value:stats.feedbackReceived, color:'#ec4899', bg:'linear-gradient(135deg,#ec4899,#f472b6)', icon:'⭐' }
  ] : [];

  if (loading) return <div style={loadWrap}><div style={{width:44,height:44,border:'3px solid #e2e8f0',borderTopColor:'#16a34a',borderRadius:'50%',animation:'spin 0.7s linear infinite'}} /></div>;

  const certReg = showCert ? registrations.find(r => r.id === showCert) : null;
  const certEvent = certReg ? events.find(e => e.id === certReg.eventId) : null;
  const eventToDelete = showDeleteEvent ? events.find(e => e.id === showDeleteEvent) : null;

  return (
    <div style={page}>
      {showCert && certReg && <Certificate registration={certReg} event={certEvent} onClose={() => setShowCert(null)} />}

      {/* Screenshot Verification Modal */}
      {showScreenshot && (
        <div style={overlay}>
          <div style={{...modalBox, maxWidth:560, textAlign:'left'}} className="animate-scale">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <div>
                <h3 style={{fontSize:19,fontWeight:800,color:'#0f172a',marginBottom:3}}>Verify Payment Screenshot</h3>
                <p style={{fontSize:13,color:'#64748b'}}>Team: <strong>{showScreenshot.reg.teamName}</strong></p>
              </div>
              <button style={closeX} onClick={() => setShowScreenshot(null)}>✕</button>
            </div>

            {/* Team Info */}
            <div style={{background:'#f8fafc',borderRadius:10,padding:'12px 14px',marginBottom:14,border:'1px solid #e2e8f0'}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                <div><div style={{fontSize:11,color:'#94a3b8',fontWeight:600,textTransform:'uppercase'}}>Team</div><div style={{fontWeight:700,fontSize:14}}>{showScreenshot.reg.teamName}</div></div>
                <div><div style={{fontSize:11,color:'#94a3b8',fontWeight:600,textTransform:'uppercase'}}>Members</div><div style={{fontWeight:700,fontSize:14}}>{showScreenshot.reg.memberCount}</div></div>
                <div><div style={{fontSize:11,color:'#94a3b8',fontWeight:600,textTransform:'uppercase'}}>Phone</div><div style={{fontWeight:600,fontSize:13}}>{showScreenshot.reg.leaderPhone}</div></div>
                <div><div style={{fontSize:11,color:'#94a3b8',fontWeight:600,textTransform:'uppercase'}}>Amount</div><div style={{fontWeight:700,fontSize:14,color:'#16a34a'}}>₹{(showScreenshot.reg.memberCount || 1) * 250}</div></div>
              </div>
              <div style={{marginTop:8}}>
                <div style={{fontSize:11,color:'#94a3b8',fontWeight:600,textTransform:'uppercase',marginBottom:3}}>Members</div>
                <div style={{fontSize:13,color:'#374151'}}>{(showScreenshot.reg.members||[]).map(m=>`${m.name} (${m.department})`).join(', ')}</div>
              </div>
            </div>

            {/* Screenshot */}
            <div style={{marginBottom:16}}>
              <div style={{fontSize:13,fontWeight:700,color:'#374151',marginBottom:8}}>Payment Screenshot:</div>
              {showScreenshot.reg.paymentScreenshot ? (
                <div style={{border:'2px solid #e2e8f0',borderRadius:10,overflow:'hidden',background:'#f8fafc',textAlign:'center',padding:8}}>
                  <img
                    src={`${BASE.replace('/api','')}${showScreenshot.reg.paymentScreenshot}`}
                    alt="Payment Screenshot"
                    style={{maxWidth:'100%',maxHeight:300,objectFit:'contain',borderRadius:8}}
                    onError={(e) => {
                      e.target.style.display='none';
                      e.target.nextSibling.style.display='flex';
                    }}
                  />
                  <div style={{display:'none',flexDirection:'column',alignItems:'center',padding:30,color:'#94a3b8'}}>
                    <div style={{fontSize:32,marginBottom:8}}>🖼️</div>
                    <div style={{fontSize:13}}>Screenshot uploaded but cannot be previewed</div>
                    <div style={{fontSize:11,marginTop:4}}>Path: {showScreenshot.reg.paymentScreenshot}</div>
                  </div>
                </div>
              ) : (
                <div style={{border:'2px dashed #e2e8f0',borderRadius:10,padding:30,textAlign:'center',color:'#94a3b8'}}>
                  <div style={{fontSize:32,marginBottom:8}}>📷</div>
                  <div style={{fontSize:13}}>No screenshot uploaded</div>
                </div>
              )}
            </div>

            {/* Current Status */}
            <div style={{marginBottom:16}}>
              <span style={{fontSize:13,fontWeight:600,color:'#374151'}}>Current Status: </span>
              <span style={{
                background: showScreenshot.reg.status==='confirmed'?'#f0fdf4':showScreenshot.reg.status==='rejected'?'#fef2f2':'#fef3c7',
                color: showScreenshot.reg.status==='confirmed'?'#16a34a':showScreenshot.reg.status==='rejected'?'#dc2626':'#d97706',
                borderRadius:20, padding:'3px 12px', fontSize:12, fontWeight:700
              }}>{showScreenshot.reg.status?.toUpperCase()}</span>
            </div>

            {/* Action Buttons */}
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              <button
                style={{...approveBtn, opacity: verifying?0.7:1}}
                onClick={() => handleVerify(showScreenshot.reg.id, 'approve')}
                disabled={verifying}
              >
                {verifying ? '...' : '✅ Approve Payment'}
              </button>
              <button
                style={{...rejectBtn, opacity: verifying?0.7:1}}
                onClick={() => handleVerify(showScreenshot.reg.id, 'reject')}
                disabled={verifying}
              >
                {verifying ? '...' : '❌ Reject & Remove'}
              </button>
            </div>
            <p style={{fontSize:11,color:'#94a3b8',marginTop:8,textAlign:'center'}}>Rejecting will mark this registration as rejected. You can delete it separately.</p>
          </div>
        </div>
      )}

      {/* Delete Registration Modal */}
      {showDeleteModal && (
        <div style={overlay}>
          <div style={modalBox} className="animate-scale">
            <div style={modalIcon}>🗑️</div>
            <h3 style={modalTitle}>Delete Registration?</h3>
            <p style={modalDesc}>This will permanently remove this team registration.</p>
            <div style={{display:'flex',gap:10}}>
              <button style={cancelBtn} onClick={() => setShowDeleteModal(null)}>Cancel</button>
              <button style={redBtn} onClick={() => handleDelete(showDeleteModal)}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Event Modal */}
      {showDeleteEvent && (
        <div style={overlay}>
          <div style={modalBox} className="animate-scale">
            <div style={modalIcon}>🗑️</div>
            <h3 style={modalTitle}>Delete Event?</h3>
            <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:8,padding:'10px 14px',margin:'8px 0 16px'}}>
              <div style={{fontWeight:700,color:'#dc2626',fontSize:15}}>{eventToDelete?.title}</div>
              <div style={{fontSize:12,color:'#64748b',marginTop:2}}>{eventToDelete?.date} · {eventToDelete?.venue}</div>
            </div>
            <p style={modalDesc}>All registrations for this event will also be removed.</p>
            <div style={{display:'flex',gap:10}}>
              <button style={cancelBtn} onClick={() => setShowDeleteEvent(null)}>Cancel</button>
              <button style={redBtn} onClick={() => handleDeleteEvent(showDeleteEvent)}>Delete Event</button>
            </div>
          </div>
        </div>
      )}

      {/* Create Event Modal */}
      {showCreateEvent && (
        <div style={overlay}>
          <div style={{...modalBox,maxWidth:520,textAlign:'left',maxHeight:'90vh',overflowY:'auto'}} className="animate-scale">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20}}>
              <h3 style={{fontSize:20,fontWeight:800,color:'#0f172a'}}>Create New Event</h3>
              <button style={closeX} onClick={() => setShowCreateEvent(false)}>✕</button>
            </div>
            <div style={fField}><label style={fLbl}>Event Title</label><input style={fInp} placeholder="e.g. Tech Symposium 2024" value={newEvent.title} onChange={e => setNewEvent({...newEvent,title:e.target.value})} /></div>
            <div style={fField}><label style={fLbl}>Description</label><textarea style={{...fInp,resize:'vertical',minHeight:75}} placeholder="Describe the event..." value={newEvent.description} onChange={e => setNewEvent({...newEvent,description:e.target.value})} /></div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div><label style={fLbl}>Date</label><input style={fInp} type="date" value={newEvent.date} onChange={e => setNewEvent({...newEvent,date:e.target.value})} /></div>
              <div><label style={fLbl}>Price per Person (₹)</label><input style={fInp} type="number" value={newEvent.price} onChange={e => setNewEvent({...newEvent,price:e.target.value})} /></div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:12}}>
              <div><label style={fLbl}>Venue</label><input style={fInp} placeholder="e.g. Main Auditorium" value={newEvent.venue} onChange={e => setNewEvent({...newEvent,venue:e.target.value})} /></div>
              <div>
                <label style={fLbl}>Hall <span style={{fontSize:11,color:'#16a34a',fontWeight:600}}>({availableHalls.length} available)</span></label>
                {availableHalls.length === 0
                  ? <div style={{...fInp,color:'#dc2626',background:'#fef2f2',border:'1.5px solid #fecaca',fontSize:13}}>⚠️ All halls are booked!</div>
                  : <select style={fInp} value={newEvent.hall} onChange={e => setNewEvent({...newEvent,hall:e.target.value,venue:e.target.value})}>
                      <option value="">-- Select a Hall --</option>
                      {availableHalls.map(h => <option key={h} value={h}>{h}</option>)}
                    </select>
                }
              </div>
            </div>
            <div style={fField}><label style={fLbl}>Address</label><input style={fInp} placeholder="e.g. Campus Block 4, Ground Floor" value={newEvent.address} onChange={e => setNewEvent({...newEvent,address:e.target.value})} /></div>
            <div style={fField}><label style={fLbl}>Image URL</label><input style={fInp} placeholder="https://picsum.photos/seed/event/800/600" value={newEvent.image} onChange={e => setNewEvent({...newEvent,image:e.target.value})} /></div>
            <div style={{display:'flex',gap:10,marginTop:8}}>
              <button style={cancelBtn} onClick={() => setShowCreateEvent(false)}>Cancel</button>
              <button style={greenBtn} onClick={handleCreateEvent} disabled={creating || !newEvent.title || !newEvent.hall}>
                {creating ? <span className="loading-spinner" /> : 'Create Event'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={container}>
        <div style={pageHeader}>
          <div>
            <h1 style={pageTitle}>Admin Dashboard</h1>
            <p style={pageSub}>Monitor event performance and registrations</p>
          </div>
          <button style={createBtn} onClick={openCreateEvent}>＋ Create Event</button>
        </div>

        {/* Stat Cards */}
        <div style={statsGrid}>
          {statCards.map(s => (
            <div key={s.label} style={statCard}>
              <div style={{...statGradient,background:s.bg}}>
                <div style={statIconBox}>{s.icon}</div>
                <div style={statNum}>{s.value}</div>
                <div style={statLbl}>{s.label}</div>
              </div>
              <div style={{padding:'8px 16px',background:'#f8fafc',display:'flex',justifyContent:'space-between'}}>
                <span style={{fontSize:11,color:s.color,fontWeight:600}}>Live data</span>
                <span style={{fontSize:11,color:s.color}}>●</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={chartsGrid}>
          <div style={chartCard}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h3 style={chartTtl}>Registration Trend</h3>
              <span style={chartBadge}>📈 Monthly</span>
            </div>
            {trendData.length > 0
              ? <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} />
                    <Tooltip contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                    <Line type="monotone" dataKey="count" stroke="#16a34a" strokeWidth={2.5} dot={{fill:'#16a34a',r:5,strokeWidth:0}} />
                  </LineChart>
                </ResponsiveContainer>
              : <div style={emptyChart}><div style={{fontSize:36,opacity:0.15,marginBottom:8}}>📈</div>No registration trend data yet</div>}
          </div>
          <div style={chartCard}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h3 style={chartTtl}>Department Stats</h3>
              <span style={chartBadge}>👥 By dept</span>
            </div>
            {deptData.length > 0
              ? <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={deptData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{fontSize:11}} /><YAxis tick={{fontSize:11}} />
                    <Tooltip contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                    <Bar dataKey="count" fill="#6366f1" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              : <div style={emptyChart}><div style={{fontSize:36,opacity:0.15,marginBottom:8}}>📊</div>No department data yet</div>}
          </div>
          <div style={chartCard}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16}}>
              <h3 style={chartTtl}>Average Ratings</h3>
              <span style={chartBadge}>⭐ Feedback</span>
            </div>
            {ratingData.length > 0
              ? <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={ratingData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="title" tick={{fontSize:9}} /><YAxis domain={[0,5]} tick={{fontSize:11}} />
                    <Tooltip contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 12px rgba(0,0,0,0.1)'}} />
                    <Bar dataKey="avg" fill="#f59e0b" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              : <div style={emptyChart}><div style={{fontSize:36,opacity:0.15,marginBottom:8}}>⭐</div>No feedback ratings yet</div>}
          </div>
        </div>

        {/* Tabs */}
        <div style={tabBar}>
          <button style={tabBtn(activeTab==='attendance')} onClick={() => setActiveTab('attendance')}>📋 Manage Attendance</button>
          <button style={tabBtn(activeTab==='payments')} onClick={() => setActiveTab('payments')}>
            💳 Payment Verification
            {registrations.filter(r => r.paymentScreenshot && r.status !== 'rejected').length > 0 && (
              <span style={pendBadge}>{registrations.filter(r => r.paymentScreenshot && r.status !== 'rejected').length}</span>
            )}
          </button>
          <button style={tabBtn(activeTab==='events')} onClick={() => setActiveTab('events')}>
            🗓 Manage Events
            {events.filter(e => isEventPast(e.date)).length > 0 && (
              <span style={pastBadge}>{events.filter(e => isEventPast(e.date)).length} ended</span>
            )}
          </button>
        </div>

        {/* Attendance Table */}
        {activeTab === 'attendance' && (
          <div style={tableCard}>
            <div style={tableHdr}>
              <div><h3 style={tableTtl}>Manage Attendance</h3><p style={{fontSize:13,color:'#64748b',marginTop:2}}>Search by team name or student name</p></div>
              <div style={searchBox}><span>🔍</span><input style={searchInp} placeholder="Search team name..." value={search} onChange={e => setSearch(e.target.value)} /></div>
            </div>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead><tr style={{background:'linear-gradient(135deg,#f8fafc,#f1f5f9)'}}>
                  {['USER / TEAM','EVENT','MEMBERS','STATUS','ATTENDANCE','CERTIFICATE','ACTIONS'].map(h => <th key={h} style={th}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {filtered.length === 0
                    ? <tr><td colSpan={7} style={{padding:40,textAlign:'center',color:'#94a3b8',fontSize:14}}><div style={{fontSize:32,marginBottom:8}}>🔍</div>No registrations found</td></tr>
                    : filtered.map((reg, i) => (
                      <tr key={reg.id} style={{borderBottom:'1px solid #f1f5f9',background:i%2===0?'#fff':'#fafafa'}}>
                        <td style={td}>
                          <div style={{fontWeight:700,fontSize:14,color:'#0f172a'}}>{reg.teamName}</div>
                          <div style={{fontSize:11,color:'#64748b',marginTop:2}}>Lead: {reg.user?.name} ({reg.user?.department})</div>
                          {reg.leaderPhone && <div style={{fontSize:11,color:'#94a3b8'}}>📞 {reg.leaderPhone}</div>}
                        </td>
                        <td style={td}><span style={evtTag}>{reg.event?.title}</span></td>
                        <td style={td}>
                          <div style={{fontWeight:800,fontSize:20,color:'#0f172a',lineHeight:1}}>{reg.memberCount}</div>
                          <div style={{fontSize:11,color:'#64748b',marginTop:3,maxWidth:140}}>{(reg.members||[]).map(m=>m.name).join(', ')}</div>
                        </td>
                        <td style={td}>
                          <span style={{
                            background: reg.status==='confirmed'?'#f0fdf4':reg.status==='rejected'?'#fef2f2':'#fef3c7',
                            color: reg.status==='confirmed'?'#16a34a':reg.status==='rejected'?'#dc2626':'#d97706',
                            borderRadius:8, padding:'4px 10px', fontSize:12, fontWeight:700,
                            border:`1px solid ${reg.status==='confirmed'?'#bbf7d0':reg.status==='rejected'?'#fecaca':'#fde68a'}`
                          }}>{reg.status?.toUpperCase()}</span>
                        </td>
                        <td style={td}>
                          <button style={{background:reg.checkedIn?'linear-gradient(135deg,#16a34a,#22c55e)':'#f1f5f9',color:reg.checkedIn?'#fff':'#374151',border:'none',borderRadius:8,padding:'8px 14px',fontSize:13,fontWeight:700,cursor:'pointer',display:'flex',alignItems:'center',gap:4,whiteSpace:'nowrap',boxShadow:reg.checkedIn?'0 2px 8px rgba(22,163,74,0.3)':'none'}} onClick={() => handleCheckIn(reg.id)}>
                            {reg.checkedIn ? '✓ Attended' : '◎ Mark Present'}
                          </button>
                        </td>
                        <td style={td}>
                          <div style={{display:'flex',gap:6}}>
                            <button style={{background:reg.certificateIssued?'#fef3c7':'#f8fafc',border:'1.5px solid '+(reg.certificateIssued?'#f59e0b':'#e2e8f0'),borderRadius:8,padding:'6px 10px',fontSize:16,cursor:'pointer',boxShadow:reg.certificateIssued?'0 2px 6px rgba(245,158,11,0.25)':'none'}} onClick={() => handleCertificate(reg.id)}>🏅</button>
                            {reg.certificateIssued && <button style={{background:'#f0fdf4',border:'1.5px solid #bbf7d0',borderRadius:8,padding:'6px 10px',fontSize:16,cursor:'pointer'}} onClick={() => setShowCert(reg.id)}>📄</button>}
                          </div>
                        </td>
                        <td style={td}><button style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:8,padding:'6px 10px',fontSize:16,cursor:'pointer'}} onClick={() => setShowDeleteModal(reg.id)}>🗑️</button></td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payment Verification Tab */}
        {activeTab === 'payments' && (
          <div style={tableCard}>
            <div style={{...tableHdr, flexWrap:'wrap', gap:12}}>
              <div>
                <h3 style={tableTtl}>Payment Verification</h3>
                <p style={{fontSize:13,color:'#64748b',marginTop:2}}>Review screenshots · approve or reject · delete fake entries</p>
              </div>
              <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
                {selectedPayments.length > 0 && (
                  <>
                    <span style={{fontSize:13,fontWeight:600,color:'#374151'}}>{selectedPayments.length} selected</span>
                    <button style={smApproveBtn} onClick={async () => {
                      for (const id of selectedPayments) await api.put(`/registrations/${id}/verify`,{action:'approve'});
                      setSelectedPayments([]); load();
                    }}>✅ Approve All</button>
                    <button style={smRejectBtn} onClick={async () => {
                      for (const id of selectedPayments) await api.put(`/registrations/${id}/verify`,{action:'reject'});
                      setSelectedPayments([]); load();
                    }}>❌ Reject All</button>
                    <button style={smDeleteBtn} onClick={async () => {
                      if (!window.confirm(`Delete ${selectedPayments.length} selected registrations?`)) return;
                      setDeletingSelected(true);
                      for (const id of selectedPayments) await api.del(`/registrations/${id}`);
                      setSelectedPayments([]); setDeletingSelected(false); load();
                    }} disabled={deletingSelected}>
                      {deletingSelected ? '...' : '🗑️ Delete Selected'}
                    </button>
                  </>
                )}
              </div>
            </div>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead>
                  <tr style={{background:'linear-gradient(135deg,#f8fafc,#f1f5f9)'}}>
                    <th style={th}>
                      <input
                        type="checkbox"
                        style={{width:16,height:16,cursor:'pointer'}}
                        checked={selectedPayments.length === registrations.length && registrations.length > 0}
                        onChange={e => setSelectedPayments(e.target.checked ? registrations.map(r=>r.id) : [])}
                      />
                    </th>
                    {['TEAM','EVENT','MEMBERS','AMOUNT','SCREENSHOT','STATUS','ACTIONS'].map(h => <th key={h} style={th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {registrations.length === 0
                    ? <tr><td colSpan={8} style={{padding:40,textAlign:'center',color:'#94a3b8',fontSize:14}}><div style={{fontSize:32,marginBottom:8}}>💳</div>No registrations yet</td></tr>
                    : registrations.map((reg, i) => {
                      const isSelected = selectedPayments.includes(reg.id);
                      return (
                        <tr key={reg.id} style={{borderBottom:'1px solid #f1f5f9', background: isSelected?'#f0fdf4':i%2===0?'#fff':'#fafafa', transition:'background 0.15s'}}>
                          <td style={td}>
                            <input
                              type="checkbox"
                              style={{width:16,height:16,cursor:'pointer'}}
                              checked={isSelected}
                              onChange={e => setSelectedPayments(prev =>
                                e.target.checked ? [...prev, reg.id] : prev.filter(id => id !== reg.id)
                              )}
                            />
                          </td>
                          <td style={td}>
                            <div style={{fontWeight:700,fontSize:14}}>{reg.teamName}</div>
                            <div style={{fontSize:11,color:'#64748b'}}>{reg.user?.name}</div>
                            <div style={{fontSize:11,color:'#94a3b8'}}>📞 {reg.leaderPhone}</div>
                          </td>
                          <td style={td}><span style={evtTag}>{reg.event?.title}</span></td>
                          <td style={td}>
                            <div style={{fontWeight:700,fontSize:15}}>{reg.memberCount}</div>
                            <div style={{fontSize:11,color:'#64748b'}}>{(reg.members||[]).map(m=>m.name).join(', ')}</div>
                          </td>
                          <td style={td}><div style={{fontWeight:800,fontSize:15,color:'#16a34a'}}>₹{(reg.memberCount||1)*250}</div></td>
                          <td style={td}>
                            {reg.paymentScreenshot
                              ? <button style={viewSsBtn} onClick={() => setShowScreenshot({reg})}>🖼️ View</button>
                              : <span style={{fontSize:12,color:'#94a3b8'}}>No screenshot</span>}
                          </td>
                          <td style={td}>
                            <span style={{
                              background: reg.status==='confirmed'?'#f0fdf4':reg.status==='rejected'?'#fef2f2':'#fef3c7',
                              color: reg.status==='confirmed'?'#16a34a':reg.status==='rejected'?'#dc2626':'#d97706',
                              borderRadius:8, padding:'4px 10px', fontSize:12, fontWeight:700,
                              border:`1px solid ${reg.status==='confirmed'?'#bbf7d0':reg.status==='rejected'?'#fecaca':'#fde68a'}`
                            }}>{reg.status?.toUpperCase()}</span>
                          </td>
                          <td style={td}>
                            <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                              <button style={smApproveBtn} onClick={() => handleVerify(reg.id,'approve')}>✅</button>
                              <button style={smRejectBtn} onClick={() => handleVerify(reg.id,'reject')}>❌</button>
                              <button style={smDeleteBtn} onClick={() => setShowDeleteModal(reg.id)} title="Delete">🗑️</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Events Table */}
        {activeTab === 'events' && (
          <div style={tableCard}>
            <div style={tableHdr}>
              <div><h3 style={tableTtl}>Manage Events</h3><p style={{fontSize:13,color:'#64748b',marginTop:2}}>Delete ended or incorrect events</p></div>
              <button style={createBtn} onClick={openCreateEvent}>＋ Create Event</button>
            </div>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                <thead><tr style={{background:'linear-gradient(135deg,#f8fafc,#f1f5f9)'}}>
                  {['EVENT','DATE','VENUE','HALL','PRICE','STATUS','ACTION'].map(h => <th key={h} style={th}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {events.map((ev, i) => {
                    const past = isEventPast(ev.date);
                    return (
                      <tr key={ev.id} style={{borderBottom:'1px solid #f1f5f9',background:past?'#fffbeb':i%2===0?'#fff':'#fafafa'}}>
                        <td style={td}>
                          <div style={{display:'flex',alignItems:'center',gap:10}}>
                            {ev.image && <img src={ev.image} alt={ev.title} style={{width:44,height:44,borderRadius:10,objectFit:'cover',border:'1px solid #f1f5f9'}} />}
                            <div>
                              <div style={{fontWeight:700,fontSize:14,color:'#0f172a'}}>{ev.title}</div>
                              <div style={{fontSize:11,color:'#64748b',marginTop:1}}>{ev.description?.slice(0,40)}{ev.description?.length>40?'...':''}</div>
                            </div>
                          </div>
                        </td>
                        <td style={td}><div style={{fontSize:13,fontWeight:600}}>{ev.date}</div></td>
                        <td style={td}><div style={{fontSize:13}}>{ev.venue}</div></td>
                        <td style={td}><span style={evtTag}>{ev.hall}</span></td>
                        <td style={td}><div style={{fontSize:13,fontWeight:700,color:'#16a34a'}}>₹{ev.price}</div></td>
                        <td style={td}>
                          {past
                            ? <span style={{background:'#fef2f2',color:'#dc2626',borderRadius:20,padding:'4px 10px',fontSize:11,fontWeight:700,border:'1px solid #fecaca'}}>⏱ Ended</span>
                            : <span style={{background:'#f0fdf4',color:'#16a34a',borderRadius:20,padding:'4px 10px',fontSize:11,fontWeight:700,border:'1px solid #bbf7d0'}}>✓ Active</span>}
                        </td>
                        <td style={td}>
                          <button style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:8,padding:'7px 14px',fontSize:13,fontWeight:600,color:'#dc2626',cursor:'pointer',display:'flex',alignItems:'center',gap:5}} onClick={() => setShowDeleteEvent(ev.id)}>
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const page = { minHeight:'calc(100vh - 56px)', background:'#f1f5f9' };
const container = { maxWidth:1300, margin:'0 auto', padding:'28px 24px' };
const loadWrap = { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' };
const pageHeader = { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 };
const pageTitle = { fontSize:28, fontWeight:900, color:'#0f172a', marginBottom:4 };
const pageSub = { color:'#64748b', fontSize:14 };
const createBtn = { background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', border:'none', borderRadius:12, padding:'11px 22px', fontWeight:700, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', gap:6, boxShadow:'0 4px 12px rgba(22,163,74,0.3)' };
const statsGrid = { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 };
const statCard = { borderRadius:16, overflow:'hidden', boxShadow:'0 4px 16px rgba(0,0,0,0.08)' };
const statGradient = { padding:'22px 20px 16px', color:'#fff' };
const statIconBox = { fontSize:28, marginBottom:10 };
const statNum = { fontSize:36, fontWeight:900, lineHeight:1, marginBottom:4 };
const statLbl = { fontSize:13, fontWeight:600, opacity:0.9 };
const chartsGrid = { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 };
const chartCard = { background:'#fff', borderRadius:16, padding:20, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9' };
const chartTtl = { fontSize:15, fontWeight:700, color:'#0f172a' };
const chartBadge = { background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:600, color:'#64748b' };
const emptyChart = { height:120, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#94a3b8', fontSize:13 };
const tabBar = { display:'flex', background:'#fff', borderRadius:'14px 14px 0 0', overflow:'hidden', border:'1px solid #e2e8f0', borderBottom:'none' };
const tabBtn = (a) => ({ flex:1, padding:'14px 20px', fontWeight:700, fontSize:14, border:'none', cursor:'pointer', background:a?'#fff':'#f8fafc', color:a?'#16a34a':'#94a3b8', borderBottom:a?'3px solid #16a34a':'3px solid transparent', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'all 0.2s' });
const pastBadge = { background:'#fef2f2', color:'#dc2626', borderRadius:20, padding:'2px 8px', fontSize:11, fontWeight:700 };
const pendBadge = { background:'#fef3c7', color:'#d97706', borderRadius:20, padding:'2px 8px', fontSize:11, fontWeight:700 };
const tableCard = { background:'#fff', borderRadius:'0 0 16px 16px', padding:24, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid #e2e8f0', borderTop:'none' };
const tableHdr = { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20, flexWrap:'wrap', gap:12 };
const tableTtl = { fontSize:17, fontWeight:800, color:'#0f172a' };
const searchBox = { display:'flex', alignItems:'center', gap:8, border:'1.5px solid #e2e8f0', borderRadius:10, padding:'8px 14px', background:'#f8fafc' };
const searchInp = { border:'none', outline:'none', fontSize:14, background:'transparent', width:200 };
const th = { padding:'12px 14px', textAlign:'left', fontSize:11, fontWeight:700, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', whiteSpace:'nowrap', borderBottom:'1px solid #e2e8f0' };
const td = { padding:'14px', fontSize:14, verticalAlign:'middle' };
const evtTag = { background:'#f0fdf4', color:'#16a34a', borderRadius:8, padding:'4px 10px', fontSize:12, fontWeight:700, border:'1px solid #bbf7d0' };
const viewSsBtn = { background:'#eff6ff', border:'1.5px solid #bfdbfe', borderRadius:8, padding:'7px 14px', fontSize:13, fontWeight:600, color:'#3b82f6', cursor:'pointer', whiteSpace:'nowrap' };
const smApproveBtn = { background:'#f0fdf4', border:'1.5px solid #bbf7d0', borderRadius:8, padding:'6px 12px', fontSize:12, fontWeight:700, color:'#16a34a', cursor:'pointer' };
const smRejectBtn = { background:'#fef2f2', border:'1.5px solid #fecaca', borderRadius:8, padding:'6px 12px', fontSize:12, fontWeight:700, color:'#dc2626', cursor:'pointer' };
const smDeleteBtn = { background:'#fef2f2', border:'1.5px solid #fecaca', borderRadius:8, padding:'6px 10px', fontSize:14, cursor:'pointer' };
const overlay = { position:'fixed', inset:0, background:'rgba(15,23,42,0.6)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:20, backdropFilter:'blur(4px)' };
const modalBox = { background:'#fff', borderRadius:20, padding:'32px 28px', maxWidth:400, width:'100%', textAlign:'center', boxShadow:'0 24px 80px rgba(0,0,0,0.25)' };
const modalIcon = { fontSize:48, marginBottom:14 };
const modalTitle = { fontSize:21, fontWeight:800, color:'#0f172a', marginBottom:8 };
const modalDesc = { fontSize:14, color:'#64748b', lineHeight:1.6, marginBottom:24 };
const cancelBtn = { flex:1, background:'#f1f5f9', color:'#374151', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:15, cursor:'pointer' };
const redBtn = { flex:1, background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:15, cursor:'pointer' };
const greenBtn = { flex:1, background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 };
const closeX = { background:'#f1f5f9', border:'none', borderRadius:'50%', width:32, height:32, cursor:'pointer', fontSize:14, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, flexShrink:0 };
const approveBtn = { background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:14, cursor:'pointer', boxShadow:'0 4px 12px rgba(22,163,74,0.3)' };
const rejectBtn = { background:'linear-gradient(135deg,#dc2626,#ef4444)', color:'#fff', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:14, cursor:'pointer', boxShadow:'0 4px 12px rgba(220,38,38,0.3)' };
const fField = { marginBottom:12 };
const fLbl = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:5 };
const fInp = { width:'100%', border:'1.5px solid #e2e8f0', borderRadius:9, padding:'10px 12px', fontSize:14, outline:'none', background:'#f8fafc', boxSizing:'border-box' };
