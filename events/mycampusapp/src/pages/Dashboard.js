import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const BASE = 'http://localhost:8080/api';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cols, setCols] = useState(3);
  const [memberModal, setMemberModal] = useState(null);
  const [dismissedCerts, setDismissedCerts] = useState([]);
  const [showCertDeleteModal, setShowCertDeleteModal] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const dm = darkMode;

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/events`).then(r => r.json()),
      fetch(`${BASE}/registrations`).then(r => r.json())
    ]).then(([ev, regs]) => {
      setEvents(ev);
      const mine = regs.filter(r => String(r.userId) === String(user?.id));
      setMyRegistrations(mine);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 600) setCols(1);
      else if (w < 960) setCols(2);
      else setCols(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isUpcoming = (d) => new Date(d) >= new Date();
  const firstName = user?.name?.split(' ')[0] || user?.name || 'Student';
  const categories = ['all', ...new Set(events.map(e => e.category).filter(Boolean))];
  const upcomingCount = events.filter(e => isUpcoming(e.date)).length;
  const getMyReg = (eventId) => myRegistrations.find(r => String(r.eventId) === String(eventId));
  const visibleCerts = myRegistrations.filter(r => r.certificateIssued && !dismissedCerts.includes(r.id));

  const filtered = events
    .filter(e => filter === 'upcoming' ? isUpcoming(e.date) : filter === 'past' ? !isUpcoming(e.date) : true)
    .filter(e => category === 'all' || e.category === category)
    .filter(e => e.title?.toLowerCase().includes(search.toLowerCase()) || e.description?.toLowerCase().includes(search.toLowerCase()) || e.venue?.toLowerCase().includes(search.toLowerCase()));

  const handleDownloadCert = (member, reg, ev) => {
    const eventDate = ev?.date ? new Date(ev.date).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : '';
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    printWindow.document.write(`<!DOCTYPE html><html><head>
      <title>Certificate_${member.name}_${ev?.title||'Event'}</title>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
      <style>
        *{margin:0;padding:0;box-sizing:border-box}body{font-family:'DM Sans',sans-serif;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:20px}
        .a{display:flex;gap:12px;margin-bottom:20px}.btn{padding:10px 24px;border:none;border-radius:8px;font-size:14px;font-weight:700;cursor:pointer}.g{background:#16a34a;color:#fff}.gr{background:#f1f5f9;color:#374151}
        .cert{width:780px;min-height:520px;border:3px solid #16a34a;border-radius:16px;padding:50px 60px;text-align:center;position:relative;background:linear-gradient(135deg,#f0fdf4,#fff,#f0fdf4)}
        .c{position:absolute;width:44px;height:44px}.tl{top:10px;left:10px;border-top:3px solid #16a34a;border-left:3px solid #16a34a;border-radius:8px 0 0 0}.tr{top:10px;right:10px;border-top:3px solid #16a34a;border-right:3px solid #16a34a;border-radius:0 8px 0 0}
        .bl{bottom:10px;left:10px;border-bottom:3px solid #16a34a;border-left:3px solid #16a34a;border-radius:0 0 0 8px}.br{bottom:10px;right:10px;border-bottom:3px solid #16a34a;border-right:3px solid #16a34a;border-radius:0 0 8px 0}
        .wm{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:90px;font-weight:900;color:rgba(22,163,74,0.05);white-space:nowrap;user-select:none}.ct{position:relative;z-index:1}
        .col{font-size:14px;font-weight:800;color:#16a34a;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:4px}.tg{font-size:10px;color:#94a3b8;letter-spacing:0.15em;text-transform:uppercase;margin-bottom:14px}
        .md{font-size:40px;margin-bottom:6px}.of{font-size:11px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:20px;padding:3px 14px;display:inline-block;color:#16a34a;font-weight:600;margin-bottom:14px}
        .ti{font-family:'Playfair Display',serif;font-size:32px;font-weight:700;color:#0f172a;margin-bottom:16px}.sb{font-size:14px;color:#64748b;margin-bottom:8px}
        .mn{font-family:'Playfair Display',serif;font-size:28px;font-weight:700;color:#16a34a;margin-bottom:4px}.dp{font-size:13px;color:#16a34a;font-weight:600;margin-bottom:12px}
        .en{font-size:22px;font-weight:800;color:#0f172a;margin-bottom:6px}.ed{font-size:13px;color:#64748b;margin-bottom:4px}.tm{font-size:13px;color:#374151;margin-bottom:24px}
        .dv{height:1px;background:linear-gradient(90deg,transparent,#16a34a,transparent);margin:16px 0}.sr{display:flex;justify-content:space-around;margin-top:20px}.sg{text-align:center;min-width:140px}
        .sn{font-family:'Playfair Display',serif;font-size:17px;font-weight:700;color:#0f172a;font-style:italic;margin-bottom:5px}.sl{height:1px;background:#0f172a;margin-bottom:5px}.st{font-size:11px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.08em}
        .ft{font-size:10px;color:#94a3b8;margin-top:16px}@media print{body{padding:0}.a{display:none!important}}
      </style></head><body>
      <div class="a"><button class="btn g" onclick="window.print()">🖨️ Save as PDF / Print</button><button class="btn gr" onclick="window.close()">✕ Close</button></div>
      <div class="cert"><div class="c tl"></div><div class="c tr"></div><div class="c bl"></div><div class="c br"></div><div class="wm">KPRIET</div>
      <div class="ct"><div class="col">KPRIET College of Engineering</div><div class="tg">Excellence in Education</div><div class="md">🏅</div><div class="of">Official Recognition</div>
      <div class="ti">Certificate of Participation</div><div class="sb">This is to certify that</div><div class="mn">${member.name}</div><div class="dp">from Department of ${member.department}</div>
      <div class="sb">has successfully participated in the event</div><div class="en">${ev?.title||''}</div><div class="ed">held on ${eventDate}</div>
      <div class="tm">as a member of team <strong>${reg.teamName}</strong></div><div class="dv"></div>
      <div class="sr"><div class="sg"><div class="sn">Arun Kumar</div><div class="sl"></div><div class="st">Event Coordinator</div></div>
      <div class="sg"><div class="sn">Dr. Rajesh W.</div><div class="sl"></div><div class="st">Principal</div></div></div>
      <div class="ft">ISSUED ON ${new Date().toLocaleDateString()} &bull; KPRIET COLLEGE OF ENGINEERING</div></div></div>
      <script>document.title='Certificate_${member.name}_${ev?.title||'Event'}';</script></body></html>`);
    printWindow.document.close();
    setMemberModal(null);
  };

  if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'60vh'}}><div className="loading-spinner" style={{borderColor:'#16a34a',borderTopColor:'transparent',width:44,height:44,borderWidth:3}} /></div>;

  const bg = dm ? '#0f172a' : '#f8fafc';
  const cardBg = dm ? '#1e293b' : '#fff';
  const textColor = dm ? '#f1f5f9' : '#0f172a';
  const subColor = dm ? '#94a3b8' : '#64748b';
  const borderColor = dm ? '#334155' : '#f1f5f9';

  return (
    <div style={{minHeight:'calc(100vh - 56px)', background: bg, transition:'background 0.3s'}}>

      {/* Member Modal */}
      {memberModal && (
        <div style={modalOverlay}>
          <div style={{...modalBox, background: cardBg}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:16}}>
              <div>
                <h3 style={{fontSize:19,fontWeight:800,color:textColor,marginBottom:3}}>Select Member</h3>
                <p style={{fontSize:13,color:subColor}}>Click a name to download their certificate</p>
              </div>
              <button style={closeBtn} onClick={() => setMemberModal(null)}>✕</button>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:10,background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:10,padding:'12px 14px',marginBottom:16}}>
              <span style={{fontSize:20}}>🎓</span>
              <div>
                <div style={{fontWeight:700,fontSize:15,color:'#0f172a'}}>{memberModal.ev?.title}</div>
                <div style={{fontSize:12,color:'#64748b'}}>Team: {memberModal.reg.teamName}</div>
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:16}}>
              {(memberModal.reg.members||[]).map((m,i) => (
                <button key={i} style={memberItem} onClick={() => handleDownloadCert(m, memberModal.reg, memberModal.ev)}>
                  <div style={memberAvatar}>{m.name?.[0]?.toUpperCase()}</div>
                  <div style={{flex:1,textAlign:'left'}}>
                    <div style={{fontWeight:700,fontSize:14,color:'#0f172a'}}>{m.name}</div>
                    <div style={{fontSize:12,color:'#64748b'}}>{m.department}</div>
                  </div>
                  <div style={{background:'#16a34a',color:'#fff',borderRadius:8,padding:'5px 12px',fontSize:12,fontWeight:700}}>⬇️ Download</div>
                </button>
              ))}
            </div>
            <button style={{width:'100%',background:'#f1f5f9',color:'#374151',border:'none',borderRadius:10,padding:'11px',fontWeight:700,fontSize:14,cursor:'pointer'}} onClick={() => setMemberModal(null)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Cert Delete Modal */}
      {showCertDeleteModal && (
        <div style={modalOverlay}>
          <div style={{...modalBox,textAlign:'center',background:cardBg}}>
            <div style={{fontSize:44,marginBottom:12}}>🗑️</div>
            <h3 style={{fontSize:19,fontWeight:800,color:textColor,marginBottom:8}}>Remove Certificate?</h3>
            <p style={{fontSize:14,color:subColor,lineHeight:1.6,marginBottom:24}}>This will hide it from your dashboard.<br/>Ask admin to reissue anytime.</p>
            <div style={{display:'flex',gap:10}}>
              <button style={{flex:1,background:'#f1f5f9',color:'#374151',border:'none',borderRadius:10,padding:'11px',fontWeight:700,fontSize:15,cursor:'pointer'}} onClick={() => setShowCertDeleteModal(null)}>Cancel</button>
              <button style={{flex:1,background:'linear-gradient(135deg,#dc2626,#ef4444)',color:'#fff',border:'none',borderRadius:10,padding:'11px',fontWeight:700,fontSize:15,cursor:'pointer'}} onClick={() => { setDismissedCerts(p=>[...p,showCertDeleteModal]); setShowCertDeleteModal(null); }}>Remove</button>
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <div style={{background:'linear-gradient(135deg,#0f172a 0%,#16a34a 60%,#22c55e 100%)',padding:'40px 0 60px'}}>
        <div style={{maxWidth:1200,margin:'0 auto',display:'flex',alignItems:'center',justifyContent:'space-between',gap:24,padding:'0 24px'}}>
          <div style={{flex:1}}>
            <div style={{display:'inline-block',background:'rgba(255,255,255,0.15)',color:'#fff',borderRadius:20,padding:'4px 14px',fontSize:13,fontWeight:600,marginBottom:10}}>👋 Welcome back</div>
            <h1 style={{fontSize:36,fontWeight:900,color:'#fff',marginBottom:8,lineHeight:1.1}}>Hello, {firstName}!</h1>
            <p style={{color:'rgba(255,255,255,0.75)',fontSize:15,marginBottom:24}}>Discover and register for exciting campus events</p>
            <div style={{display:'flex',alignItems:'center',gap:20,background:'rgba(255,255,255,0.1)',borderRadius:14,padding:'14px 20px',width:'fit-content',flexWrap:'wrap'}}>
              {[{n:events.length,l:'Total Events'},{n:upcomingCount,l:'Upcoming'},{n:myRegistrations.length,l:'Registered'},{n:visibleCerts.length,l:'Certificates'}].map((s,i) => (
                <React.Fragment key={i}>
                  {i>0 && <div style={{width:1,height:32,background:'rgba(255,255,255,0.2)'}} />}
                  <div style={{textAlign:'center'}}>
                    <span style={{display:'block',fontSize:20,fontWeight:800,color:'#fff',lineHeight:1}}>{s.n}</span>
                    <span style={{display:'block',fontSize:11,color:'rgba(255,255,255,0.7)',marginTop:3}}>{s.l}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',gap:8,alignItems:'flex-end'}}>
            {/* Dark Mode Toggle */}
            <button onClick={() => setDarkMode(!dm)} style={{background:'rgba(255,255,255,0.15)',border:'1px solid rgba(255,255,255,0.3)',borderRadius:20,padding:'7px 16px',color:'#fff',fontWeight:600,fontSize:13,cursor:'pointer',display:'flex',alignItems:'center',gap:6}}>
              {dm ? '☀️ Light' : '🌙 Dark'} Mode
            </button>
            {/* Quick Links */}
            <button onClick={() => navigate('/my-registrations')} style={{background:'rgba(255,255,255,0.15)',border:'1px solid rgba(255,255,255,0.3)',borderRadius:20,padding:'7px 16px',color:'#fff',fontWeight:600,fontSize:13,cursor:'pointer'}}>
              📋 My Registrations
            </button>
            <button onClick={() => navigate('/profile')} style={{background:'rgba(255,255,255,0.15)',border:'1px solid rgba(255,255,255,0.3)',borderRadius:20,padding:'7px 16px',color:'#fff',fontWeight:600,fontSize:13,cursor:'pointer'}}>
              👤 My Profile
            </button>
          </div>
        </div>
      </div>

      <div style={{maxWidth:1200,margin:'-24px auto 0',padding:'0 24px 40px',position:'relative',zIndex:2}}>

        {/* Certificates */}
        {visibleCerts.length > 0 && (
          <div style={{background: dm?'#1a2e1a':'linear-gradient(135deg,#f0fdf4,#dcfce7)',border:'2px solid #16a34a',borderRadius:16,padding:'20px 24px',marginBottom:20}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14,flexWrap:'wrap',gap:8}}>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <span style={{fontSize:24}}>🏅</span>
                <div>
                  <h3 style={{fontSize:17,fontWeight:800,color: dm?'#f1f5f9':'#0f172a'}}>Your Certificates</h3>
                  <p style={{fontSize:13,color:'#16a34a',marginTop:2}}>Click Download → Select your name → Save as PDF</p>
                </div>
              </div>
              <span style={{fontSize:12,color:'#16a34a',background:'#f0fdf4',borderRadius:20,padding:'3px 12px',fontWeight:700,border:'1px solid #bbf7d0'}}>{visibleCerts.length} certificate{visibleCerts.length>1?'s':''}</span>
            </div>
            <div style={{display:'flex',flexWrap:'wrap',gap:12}}>
              {visibleCerts.map(reg => {
                const ev = events.find(e => String(e.id)===String(reg.eventId));
                return (
                  <div key={reg.id} style={{background:cardBg,borderRadius:12,padding:'14px 16px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 2px 8px rgba(0,0,0,0.08)',border:'1px solid #bbf7d0',minWidth:280,flexWrap:'wrap'}}>
                    <div style={{fontSize:28,flexShrink:0}}>🎓</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:14,color:textColor}}>{ev?.title||'Event'}</div>
                      <div style={{fontSize:12,color:subColor,marginTop:2}}>Team: {reg.teamName} · {(reg.members||[]).length} members</div>
                      <div style={{fontSize:11,color:subColor,marginTop:2}}>{ev?.date}</div>
                    </div>
                    <div style={{display:'flex',flexDirection:'column',gap:6,flexShrink:0}}>
                      <button style={{background:'linear-gradient(135deg,#16a34a,#22c55e)',color:'#fff',border:'none',borderRadius:8,padding:'7px 14px',fontWeight:700,fontSize:12,cursor:'pointer'}} onClick={() => setMemberModal({reg,ev})}>⬇️ Download</button>
                      <button style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:8,padding:'6px 12px',fontWeight:600,fontSize:12,color:'#dc2626',cursor:'pointer'}} onClick={() => setShowCertDeleteModal(reg.id)}>🗑️ Remove</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Search + Filter Bar */}
        <div style={{background:cardBg,borderRadius:14,padding:'16px 20px',boxShadow:'0 4px 20px rgba(0,0,0,0.08)',marginBottom:20,border:`1px solid ${borderColor}`}}>
          {/* Search */}
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}>
            <div style={{flex:1,display:'flex',alignItems:'center',gap:8,background: dm?'#0f172a':'#f8fafc',border:`1.5px solid ${borderColor}`,borderRadius:10,padding:'9px 14px'}}>
              <span style={{fontSize:16}}>🔍</span>
              <input
                style={{flex:1,border:'none',outline:'none',fontSize:14,background:'transparent',color:textColor}}
                placeholder="Search events by name, venue..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && <button style={{background:'none',border:'none',cursor:'pointer',color:subColor,fontSize:16}} onClick={() => setSearch('')}>✕</button>}
            </div>
            <span style={{background:'#f0fdf4',color:'#16a34a',borderRadius:20,padding:'6px 12px',fontSize:13,fontWeight:700,border:'1px solid #bbf7d0',whiteSpace:'nowrap'}}>{filtered.length} events</span>
          </div>

          {/* Filters Row */}
          <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
            <span style={{fontSize:12,fontWeight:600,color:subColor}}>Status:</span>
            {['all','upcoming','past'].map(f => (
              <button key={f} style={{background:filter===f?'#16a34a': dm?'#334155':'#f1f5f9',color:filter===f?'#fff':subColor,border:'none',borderRadius:20,padding:'6px 14px',fontSize:12,fontWeight:600,cursor:'pointer'}} onClick={() => setFilter(f)}>
                {f==='all'?'🗓 All':f==='upcoming'?'✨ Upcoming':'📁 Past'}
              </button>
            ))}
            <div style={{width:1,height:20,background:borderColor,margin:'0 4px'}} />
            <span style={{fontSize:12,fontWeight:600,color:subColor}}>Category:</span>
            {categories.map(c => (
              <button key={c} style={{background:category===c?'#6366f1': dm?'#334155':'#f1f5f9',color:category===c?'#fff':subColor,border:'none',borderRadius:20,padding:'6px 14px',fontSize:12,fontWeight:600,cursor:'pointer',textTransform:'capitalize'}} onClick={() => setCategory(c)}>
                {c==='all'?'All Categories':c}
              </button>
            ))}
          </div>
        </div>

        {/* Events Grid */}
        {filtered.length === 0 ? (
          <div style={{textAlign:'center',padding:'60px 20px',background:cardBg,borderRadius:16,marginBottom:28,border:`1px solid ${borderColor}`}}>
            <div style={{fontSize:48,marginBottom:12}}>🔍</div>
            <div style={{fontSize:18,fontWeight:700,color:textColor,marginBottom:6}}>No events found</div>
            <div style={{color:subColor,fontSize:14}}>Try changing your search or filter</div>
          </div>
        ) : (
          <div style={{display:'grid',gridTemplateColumns:`repeat(${cols},1fr)`,gap:cols===1?16:20,marginBottom:28}}>
            {filtered.map(ev => {
              const past = !isUpcoming(ev.date);
              const myReg = getMyReg(ev.id);
              const isRegistered = !!myReg;
              const hasCert = myReg?.certificateIssued && !dismissedCerts.includes(myReg?.id);
              return (
                <div key={ev.id} style={{background:cardBg,borderRadius:16,overflow:'hidden',boxShadow:'0 2px 8px rgba(0,0,0,0.07)',border:`1px solid ${borderColor}`,transition:'transform 0.2s'}} className="animate-fade">
                  <div style={{height:180,overflow:'hidden',position:'relative',background: dm?'#334155':'#f1f5f9'}}>
                    {ev.image
                      ? <img src={ev.image} alt={ev.title} style={{width:'100%',height:'100%',objectFit:'cover'}} />
                      : <div style={{height:'100%',display:'flex',alignItems:'center',justifyContent:'center',background: dm?'#1e293b':'linear-gradient(135deg,#f0fdf4,#dcfce7)',fontSize:40}}>🎯</div>}
                    <div style={{position:'absolute',top:10,left:10,background:'rgba(15,23,42,0.75)',color:'#fff',borderRadius:6,padding:'3px 10px',fontSize:11,fontWeight:700}}>{ev.hall}</div>
                    {ev.category && <div style={{position:'absolute',top:10,right:10,background:'rgba(99,102,241,0.85)',color:'#fff',borderRadius:6,padding:'3px 10px',fontSize:11,fontWeight:700}}>{ev.category}</div>}
                    {past && <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.45)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:16}}>Ended</div>}
                    {isRegistered && !past && <div style={{position:'absolute',bottom:10,left:10,background:'#16a34a',color:'#fff',borderRadius:6,padding:'3px 10px',fontSize:11,fontWeight:700}}>✓ Registered</div>}
                  </div>
                  <div style={{padding:'16px'}}>
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8,flexWrap:'wrap',gap:4}}>
                      <span style={{fontSize:11,color:'#16a34a',fontWeight:700}}>📅 {formatDate(ev.date)}</span>
                    </div>
                    <h3 style={{fontSize:16,fontWeight:800,color:textColor,marginBottom:6,lineHeight:1.3}}>{ev.title}</h3>
                    <p style={{fontSize:12,color:subColor,marginBottom:12,lineHeight:1.5,overflow:'hidden',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical'}}>{ev.description}</p>
                    <div style={{borderTop:`1px solid ${borderColor}`,paddingTop:12}}>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                        <span style={{fontSize:12,color:subColor}}>📍 {ev.venue}</span>
                        <span style={{background:'#fef3c7',color:'#d97706',borderRadius:6,padding:'2px 8px',fontSize:12,fontWeight:700}}>₹{ev.price}/person</span>
                      </div>
                      {hasCert ? (
                        <button style={{width:'100%',background:'linear-gradient(135deg,#f59e0b,#fbbf24)',color:'#fff',border:'none',borderRadius:8,padding:'10px',fontWeight:700,fontSize:13,cursor:'pointer'}} onClick={() => setMemberModal({reg:myReg,ev})}>🏅 Download Certificate</button>
                      ) : isRegistered ? (
                        <button style={{width:'100%',background: dm?'#1a2e1a':'#f0fdf4',color:'#16a34a',border:'1.5px solid #bbf7d0',borderRadius:8,padding:'10px',fontWeight:700,fontSize:13,cursor:'not-allowed'}} disabled>✓ Already Registered</button>
                      ) : (
                        <button style={{width:'100%',background:past?( dm?'#334155':'#f1f5f9'):'linear-gradient(135deg,#16a34a,#22c55e)',color:past?(dm?'#64748b':'#94a3b8'):'#fff',border:'none',borderRadius:8,padding:'10px',fontWeight:700,fontSize:13,cursor:past?'not-allowed':'pointer'}} onClick={() => !past && navigate(`/event/${ev.id}`)} disabled={past}>
                          {past ? 'Event Ended' : 'View Details & Register →'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Forum Banner */}
        <div style={{background:'linear-gradient(135deg,#0f172a,#1e3a5f)',borderRadius:16,padding:'20px 24px',display:'flex',flexDirection:cols===1?'column':'row',justifyContent:'space-between',alignItems:cols===1?'flex-start':'center',cursor:'pointer',gap:16}} onClick={() => navigate('/forum')}>
          <div style={{display:'flex',alignItems:'center',gap:14}}>
            <div style={{width:44,height:44,borderRadius:12,background:'rgba(255,255,255,0.1)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>💬</div>
            <div>
              <div style={{color:'#fff',fontWeight:700,fontSize:15,marginBottom:3}}>Have questions about an event?</div>
              <div style={{color:'rgba(255,255,255,0.6)',fontSize:13}}>Join the discussion forum and get answers from organizers</div>
            </div>
          </div>
          <button style={{background:'#fff',color:'#0f172a',border:'none',borderRadius:8,padding:'10px 20px',fontWeight:700,fontSize:13,cursor:'pointer',whiteSpace:'nowrap',alignSelf:'center'}}>Go to Forum →</button>
        </div>
      </div>
    </div>
  );
}

const modalOverlay = { position:'fixed', inset:0, background:'rgba(15,23,42,0.65)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20, backdropFilter:'blur(4px)' };
const modalBox = { background:'#fff', borderRadius:20, padding:'28px', maxWidth:420, width:'100%', boxShadow:'0 24px 80px rgba(0,0,0,0.25)' };
const closeBtn = { background:'#f1f5f9', border:'none', borderRadius:'50%', width:30, height:30, cursor:'pointer', fontSize:14, fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 };
const memberItem = { display:'flex', alignItems:'center', gap:12, background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'12px 14px', cursor:'pointer', width:'100%' };
const memberAvatar = { width:38, height:38, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:15, flexShrink:0 };
