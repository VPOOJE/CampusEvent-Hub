import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const BASE = 'http://localhost:8080/api';

export default function MyRegistrations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/registrations`).then(r => r.json()),
      fetch(`${BASE}/events`).then(r => r.json())
    ]).then(([regs, evs]) => {
      const mine = regs.filter(r => String(r.userId) === String(user?.id));
      setRegistrations(mine);
      setEvents(evs);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  const getEvent = (eventId) => events.find(e => String(e.id) === String(eventId));
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isUpcoming = (d) => new Date(d) >= new Date();

  const filtered = filter === 'upcoming'
    ? registrations.filter(r => isUpcoming(getEvent(r.eventId)?.date))
    : filter === 'past'
    ? registrations.filter(r => !isUpcoming(getEvent(r.eventId)?.date))
    : registrations;

  if (loading) return <div style={loadWrap}><div className="loading-spinner" style={{borderColor:'#16a34a',borderTopColor:'transparent',width:40,height:40,borderWidth:3}} /></div>;

  return (
    <div style={page}>
      <div style={container}>
        {/* Header */}
        <div style={header}>
          <div>
            <h1 style={title}>My Registrations</h1>
            <p style={subtitle}>All events you have registered for</p>
          </div>
          <button style={backBtn} onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
        </div>

        {/* Stats Row */}
        <div style={statsRow}>
          {[
            { label: 'Total Registered', value: registrations.length, color: '#6366f1', bg: '#eef2ff', icon: '📋' },
            { label: 'Upcoming Events', value: registrations.filter(r => isUpcoming(getEvent(r.eventId)?.date)).length, color: '#16a34a', bg: '#f0fdf4', icon: '✨' },
            { label: 'Attended', value: registrations.filter(r => r.checkedIn).length, color: '#f59e0b', bg: '#fffbeb', icon: '✅' },
            { label: 'Certificates', value: registrations.filter(r => r.certificateIssued).length, color: '#ec4899', bg: '#fdf2f8', icon: '🏅' },
          ].map(s => (
            <div key={s.label} style={statCard}>
              <div style={{...statIcon, background: s.bg}}>{s.icon}</div>
              <div>
                <div style={{...statVal, color: s.color}}>{s.value}</div>
                <div style={statLabel}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div style={filterBar}>
          {['all', 'upcoming', 'past'].map(f => (
            <button key={f} style={filterBtn(filter === f)} onClick={() => setFilter(f)}>
              {f === 'all' ? '🗓 All' : f === 'upcoming' ? '✨ Upcoming' : '📁 Past'}
            </button>
          ))}
        </div>

        {/* Registration Cards */}
        {filtered.length === 0 ? (
          <div style={emptyBox}>
            <div style={{fontSize:48,marginBottom:12}}>📋</div>
            <div style={{fontSize:18,fontWeight:700,color:'#0f172a',marginBottom:6}}>No registrations found</div>
            <div style={{color:'#94a3b8',fontSize:14,marginBottom:20}}>You haven't registered for any events yet</div>
            <button style={browsBtn} onClick={() => navigate('/dashboard')}>Browse Events</button>
          </div>
        ) : (
          <div style={regList}>
            {filtered.map(reg => {
              const ev = getEvent(reg.eventId);
              const past = !isUpcoming(ev?.date);
              return (
                <div key={reg.id} style={regCard}>
                  {/* Left color bar */}
                  <div style={{...colorBar, background: reg.checkedIn ? '#16a34a' : past ? '#94a3b8' : '#6366f1'}} />

                  {/* Event Image */}
                  <div style={regImg}>
                    {ev?.image
                      ? <img src={ev.image} alt={ev.title} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                      : <div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:'center',background:'#f0fdf4',fontSize:28}}>🎯</div>}
                  </div>

                  {/* Info */}
                  <div style={regInfo}>
                    <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,flexWrap:'wrap'}}>
                      <h3 style={regTitle}>{ev?.title || 'Event'}</h3>
                      {reg.certificateIssued && <span style={certBadge}>🏅 Certificate Ready</span>}
                      {reg.checkedIn && <span style={checkedBadge}>✓ Attended</span>}
                      {past && !reg.checkedIn && <span style={pastBadge}>Ended</span>}
                    </div>
                    <div style={regMeta}>
                      <span>📅 {formatDate(ev?.date)}</span>
                      <span>📍 {ev?.venue}</span>
                      <span>🏛️ {ev?.hall}</span>
                    </div>
                    <div style={teamInfo}>
                      <span style={teamTag}>Team: <strong>{reg.teamName}</strong></span>
                      <span style={teamTag}>👥 {reg.memberCount} members</span>
                      <span style={teamTag}>📞 {reg.leaderPhone}</span>
                    </div>
                    <div style={{marginTop:8}}>
                      <div style={{fontSize:12,color:'#94a3b8',marginBottom:4}}>Members:</div>
                      <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
                        {(reg.members||[]).map((m,i) => (
                          <span key={i} style={memberChip}>{m.name} <span style={{color:'#94a3b8'}}>({m.department})</span></span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Side */}
                  <div style={regRight}>
                    <div style={amountBig}>₹{(reg.memberCount||1) * (ev?.price||250)}</div>
                    <div style={{fontSize:11,color:'#94a3b8',marginBottom:12}}>Total Paid</div>
                    <div style={{...statusPill,
                      background: reg.status==='confirmed'?'#f0fdf4':reg.status==='rejected'?'#fef2f2':'#fef3c7',
                      color: reg.status==='confirmed'?'#16a34a':reg.status==='rejected'?'#dc2626':'#d97706',
                      border: `1px solid ${reg.status==='confirmed'?'#bbf7d0':reg.status==='rejected'?'#fecaca':'#fde68a'}`
                    }}>{reg.status?.toUpperCase()}</div>
                    {reg.paymentScreenshot && (
                      <div style={{fontSize:11,color:'#16a34a',marginTop:8,fontWeight:600}}>📷 Screenshot uploaded</div>
                    )}
                    <div style={{fontSize:11,color:'#94a3b8',marginTop:8}}>
                      Registered: {reg.createdAt ? new Date(reg.createdAt).toLocaleDateString() : 'N/A'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const page = { minHeight:'calc(100vh - 56px)', background:'#f1f5f9', padding:'24px' };
const container = { maxWidth:1100, margin:'0 auto' };
const loadWrap = { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'60vh' };
const header = { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 };
const title = { fontSize:26, fontWeight:900, color:'#0f172a', marginBottom:4 };
const subtitle = { color:'#64748b', fontSize:14 };
const backBtn = { background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 18px', fontWeight:600, fontSize:14, cursor:'pointer', color:'#374151' };
const statsRow = { display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:20 };
const statCard = { background:'#fff', borderRadius:12, padding:'16px', display:'flex', alignItems:'center', gap:12, boxShadow:'0 1px 4px rgba(0,0,0,0.06)', border:'1px solid #f1f5f9' };
const statIcon = { width:44, height:44, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 };
const statVal = { fontSize:26, fontWeight:800, lineHeight:1 };
const statLabel = { fontSize:12, color:'#64748b', marginTop:3 };
const filterBar = { display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' };
const filterBtn = (a) => ({ background:a?'#16a34a':'#fff', color:a?'#fff':'#64748b', border:'1.5px solid '+(a?'#16a34a':'#e2e8f0'), borderRadius:20, padding:'7px 18px', fontSize:13, fontWeight:600, cursor:'pointer' });
const emptyBox = { textAlign:'center', padding:'60px 20px', background:'#fff', borderRadius:16 };
const browsBtn = { background:'#16a34a', color:'#fff', border:'none', borderRadius:10, padding:'11px 24px', fontWeight:700, fontSize:14, cursor:'pointer' };
const regList = { display:'flex', flexDirection:'column', gap:16 };
const regCard = { background:'#fff', borderRadius:16, display:'flex', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', border:'1px solid #f1f5f9' };
const colorBar = { width:5, flexShrink:0 };
const regImg = { width:120, flexShrink:0, background:'#f1f5f9' };
const regInfo = { flex:1, padding:'16px' };
const regTitle = { fontSize:17, fontWeight:800, color:'#0f172a' };
const regMeta = { display:'flex', gap:16, flexWrap:'wrap', fontSize:12, color:'#64748b', margin:'6px 0 8px' };
const teamInfo = { display:'flex', gap:8, flexWrap:'wrap' };
const teamTag = { background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:6, padding:'3px 8px', fontSize:12, color:'#374151' };
const memberChip = { background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:20, padding:'2px 10px', fontSize:12, color:'#16a34a' };
const regRight = { width:140, flexShrink:0, padding:'16px', borderLeft:'1px solid #f1f5f9', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', background:'#fafafa' };
const amountBig = { fontSize:22, fontWeight:900, color:'#16a34a' };
const statusPill = { borderRadius:20, padding:'4px 12px', fontSize:11, fontWeight:700 };
const certBadge = { background:'#fef3c7', color:'#d97706', borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:700, border:'1px solid #fde68a' };
const checkedBadge = { background:'#f0fdf4', color:'#16a34a', borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:700, border:'1px solid #bbf7d0' };
const pastBadge = { background:'#f1f5f9', color:'#94a3b8', borderRadius:20, padding:'2px 10px', fontSize:11, fontWeight:700 };
