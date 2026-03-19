import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const BASE = 'http://localhost:8080/api';

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [step, setStep] = useState(0);
  const [regForm, setRegForm] = useState({ teamName: '', leaderPhone: '', memberCount: 1, members: [{ name: '', department: '' }] });
  const [payFile, setPayFile] = useState(null);
  const [payPreview, setPayPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [registration, setRegistration] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 0, comment: '' });
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbSuccess, setFbSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${BASE}/events/${id}`)
      .then(r => r.json())
      .then(setEvent)
      .catch(err => {
        console.error('Failed to load event:', err);
        setError('Failed to load event. Make sure Spring Boot is running on port 8080.');
      });

    fetch(`${BASE}/feedback?eventId=${id}`)
      .then(r => r.json())
      .then(setFeedback)
      .catch(() => setFeedback([]));
  }, [id]);

  const handleMemberCount = (count) => {
    const c = parseInt(count);
    const members = Array.from({ length: c }, (_, i) => regForm.members[i] || { name: '', department: '' });
    setRegForm({ ...regForm, memberCount: c, members });
  };

  const handleMember = (i, field, val) => {
    const members = [...regForm.members];
    members[i] = { ...members[i], [field]: val };
    setRegForm({ ...regForm, members });
  };

  const handlePayFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPayFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPayPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleRegSubmit = async () => {
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('userId', String(user.id));
      fd.append('eventId', String(id));
      fd.append('teamName', regForm.teamName);
      fd.append('leaderPhone', regForm.leaderPhone);
      fd.append('members', JSON.stringify(regForm.members));
      if (payFile) fd.append('paymentScreenshot', payFile);

      const response = await fetch(`${BASE}/registrations`, {
        method: 'POST',
        body: fd,
      });

      const text = await response.text();
      let res;
      try {
        res = JSON.parse(text);
      } catch (e) {
        console.error('Server response:', text);
        alert('Server error. Check Spring Boot terminal.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);

      if (res.error) {
        alert(res.error);
        return;
      }
      if (res.id) {
        setRegistration(res);
        setStep(3);
      } else {
        alert('Registration failed. Please try again.');
      }
    } catch (err) {
      setSubmitting(false);
      console.error('Error:', err);
      alert('Cannot connect to server. Make sure Spring Boot is running on port 8080.');
    }
  };

  const handleFeedback = async () => {
    setFbSubmitting(true);
    try {
      await fetch(`${BASE}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          eventId: parseInt(id),
          rating: feedbackForm.rating,
          comment: feedbackForm.comment,
          userName: user.name
        })
      });
      const fb = await fetch(`${BASE}/feedback?eventId=${id}`).then(r => r.json());
      setFeedback(fb);
      setFbSuccess(true);
      setFeedbackForm({ rating: 0, comment: '' });
      setTimeout(() => setFbSuccess(false), 3000);
    } catch (err) {
      console.error('Feedback error:', err);
    }
    setFbSubmitting(false);
  };

  const totalAmount = regForm.memberCount * (event?.price || 250);
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (error) return (
    <div style={loadWrap}>
      <div style={{textAlign:'center',padding:40}}>
        <div style={{fontSize:48,marginBottom:16}}>⚠️</div>
        <div style={{fontSize:16,fontWeight:700,color:'#dc2626',marginBottom:8}}>Connection Error</div>
        <div style={{fontSize:14,color:'#64748b',marginBottom:20}}>{error}</div>
        <button style={{background:'#16a34a',color:'#fff',border:'none',borderRadius:8,padding:'10px 24px',fontWeight:700,cursor:'pointer'}} onClick={() => window.location.reload()}>Retry</button>
      </div>
    </div>
  );

  if (!event) return (
    <div style={loadWrap}>
      <div style={{textAlign:'center'}}>
        <div className="loading-spinner" style={{borderColor:'#16a34a',borderTopColor:'transparent',width:40,height:40,borderWidth:3,margin:'0 auto 16px'}} />
        <div style={{fontSize:14,color:'#64748b'}}>Loading event...</div>
      </div>
    </div>
  );

  return (
    <div style={page}>
      <div style={container}>
        <div style={tabBar}>
          {['overview', 'feedback'].map(t => (
            <button key={t} style={tabBtn(activeTab === t)} onClick={() => setActiveTab(t)}>
              {t === 'overview' ? 'Event Overview' : `Feedback (${feedback.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div style={tabContent} className="animate-fade">
            {step === 0 && (
              <div style={formCard}>
                <div style={evtHeader}>
                  <div style={evtBadge}>{event.hall}</div>
                  <h1 style={evtTitle}>{event.title}</h1>
                  <p style={evtDesc}>{event.description}</p>
                </div>
                <div style={evtInfoGrid}>
                  <div style={evtInfoItem}><span style={evtInfoIcon}>📅</span><div><div style={evtInfoLabel}>Date</div><div style={evtInfoVal}>{formatDate(event.date)}</div></div></div>
                  <div style={evtInfoItem}><span style={evtInfoIcon}>📍</span><div><div style={evtInfoLabel}>Venue</div><div style={evtInfoVal}>{event.venue}</div><div style={{fontSize:12,color:'#64748b',marginTop:2}}>{event.address}</div></div></div>
                  <div style={evtInfoItem}><span style={evtInfoIcon}>💰</span><div><div style={evtInfoLabel}>Registration Fee</div><div style={evtInfoVal}>₹{event.price} per person</div></div></div>
                  <div style={evtInfoItem}><span style={evtInfoIcon}>👥</span><div><div style={evtInfoLabel}>Team Size</div><div style={evtInfoVal}>1-4 members</div></div></div>
                </div>
                <div style={{display:'flex',gap:12,marginTop:20}}>
                  <button style={registerBtn} onClick={() => setStep(1)}>Register Now</button>
                  <button style={feedbackNavBtn} onClick={() => setActiveTab('feedback')}>View Feedback</button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div style={formCard}>
                <h2 style={formTitle}>Team Details</h2>
                <div style={formGrid}>
                  <div style={formField}>
                    <label style={fLabel}>Team Name</label>
                    <input style={fInput} placeholder="Enter team name" value={regForm.teamName} onChange={e => setRegForm({...regForm, teamName: e.target.value})} />
                  </div>
                  <div style={formField}>
                    <label style={fLabel}>Leader Phone</label>
                    <input style={fInput} placeholder="Enter phone number" value={regForm.leaderPhone} onChange={e => setRegForm({...regForm, leaderPhone: e.target.value})} />
                  </div>
                </div>
                <div style={formField}>
                  <label style={fLabel}>Number of Members (Max 4)</label>
                  <select style={fSelect} value={regForm.memberCount} onChange={e => handleMemberCount(e.target.value)}>
                    {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div style={formField}>
                  <label style={fLabel}>Member Details</label>
                  <div style={{display:'flex',flexDirection:'column',gap:12}}>
                    {regForm.members.map((m, i) => (
                      <div key={i} style={memberRow}>
                        <input style={fInput} placeholder={`Member ${i+1} Name`} value={m.name} onChange={e => handleMember(i, 'name', e.target.value)} />
                        <input style={fInput} placeholder={`Member ${i+1} Department`} value={m.department} onChange={e => handleMember(i, 'department', e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>
                <div style={btnRow}>
                  <button style={backBtn} onClick={() => setStep(0)}>Back</button>
                  <button style={nextBtn} onClick={() => setStep(2)} disabled={!regForm.teamName || regForm.members.some(m => !m.name)}>Continue to Payment</button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div style={formCard}>
                <h2 style={formTitle}>Payment Details</h2>
                <div style={amountBox}>
                  <div style={amountRow}><span>Members</span><span style={{fontWeight:700}}>{regForm.memberCount}</span></div>
                  <div style={amountRow}><span>Per Person</span><span style={{fontWeight:700}}>₹{event.price}</span></div>
                  <div style={{...amountRow, borderTop:'2px solid #16a34a', paddingTop:12, marginTop:4}}>
                    <span style={{fontWeight:700,fontSize:18}}>Total Amount</span>
                    <span style={{fontWeight:800,fontSize:22,color:'#16a34a'}}>₹{totalAmount}</span>
                  </div>
                </div>
                <div style={upiBox}>
                  <div style={upiTitle}>Pay via UPI</div>
                  <div style={upiId}>📱 9876543210@upi</div>
                  <div style={upiNote}>Or scan the QR code at the venue</div>
                </div>
                <div style={formField}>
                  <label style={fLabel}>Upload Payment Screenshot</label>
                  <div style={uploadArea} onClick={() => document.getElementById('payUpload').click()}>
                    {payPreview ? (
                      <img src={payPreview} alt="Payment" style={{maxHeight:160,maxWidth:'100%',borderRadius:8,objectFit:'contain'}} />
                    ) : (
                      <div style={{textAlign:'center'}}>
                        <div style={{fontSize:32,marginBottom:8}}>📷</div>
                        <div style={{color:'#64748b',fontSize:14}}>Click to upload payment screenshot</div>
                      </div>
                    )}
                    <input id="payUpload" type="file" accept="image/*" style={{display:'none'}} onChange={handlePayFile} />
                  </div>
                </div>
                <div style={btnRow}>
                  <button style={backBtn} onClick={() => setStep(1)}>Back</button>
                  <button style={nextBtn} onClick={handleRegSubmit} disabled={submitting}>
                    {submitting ? <span className="loading-spinner" /> : 'Submit Registration'}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div style={successCard} className="animate-scale">
                <div style={successIcon}>✓</div>
                <h2 style={successTitle}>Registration Successful!</h2>
                <p style={successSub}>You have successfully registered for {event.title}</p>
                <div style={venueBox}>
                  <div style={venueHeader}><span>📍</span> Venue Details</div>
                  <div style={venueName}>{event.venue}</div>
                  <div style={venueAddr}>{event.address}</div>
                </div>
                <button style={dashBtn} onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'feedback' && (
          <div style={tabContent} className="animate-fade">
            <div style={formCard}>
              {user ? (
                <>
                  <h3 style={formTitle}>Share Your Experience</h3>
                  <div style={starRow}>
                    {[1,2,3,4,5].map(s => (
                      <button key={s} style={starBtn(feedbackForm.rating >= s)} onClick={() => setFeedbackForm({...feedbackForm,rating:s})}>★</button>
                    ))}
                    {feedbackForm.rating > 0 && <span style={{fontSize:13,color:'#64748b',marginLeft:4}}>{feedbackForm.rating}/5</span>}
                  </div>
                  <textarea style={fTextarea} placeholder="Write your thoughts..." value={feedbackForm.comment} onChange={e => setFeedbackForm({...feedbackForm,comment:e.target.value})} rows={3} />
                  <div style={{display:'flex',alignItems:'center',gap:12}}>
                    <button style={nextBtn} onClick={handleFeedback} disabled={fbSubmitting || !feedbackForm.rating}>
                      {fbSubmitting ? <span className="loading-spinner" /> : 'Submit Feedback'}
                    </button>
                    {fbSuccess && <span style={{color:'#16a34a',fontSize:14,fontWeight:600}}>Feedback submitted! ✓</span>}
                  </div>
                </>
              ) : (
                <p style={{color:'#64748b'}}>Please <button style={{color:'#16a34a',background:'none',border:'none',cursor:'pointer',fontWeight:600}} onClick={() => navigate('/login')}>sign in</button> to share feedback.</p>
              )}
            </div>
            <div style={{marginTop:20}}>
              <h3 style={{fontSize:17,fontWeight:700,color:'#0f172a',marginBottom:14}}>All Reviews ({feedback.length})</h3>
              {feedback.length === 0
                ? <div style={emptyState}>No feedback yet. Be the first to review!</div>
                : feedback.map(fb => (
                  <div key={fb.id} style={fbCard}>
                    <div style={fbHeader}>
                      <div style={fbAvatar}>{fb.userName?.[0] || '?'}</div>
                      <div>
                        <div style={{fontWeight:600,fontSize:14}}>{fb.userName}</div>
                        <div style={{fontSize:11,color:'#94a3b8'}}>{new Date(fb.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div style={{marginLeft:'auto',color:'#f59e0b',fontSize:16}}>
                        {'★'.repeat(fb.rating)}<span style={{color:'#e2e8f0'}}>{'★'.repeat(5-fb.rating)}</span>
                      </div>
                    </div>
                    {fb.comment && <p style={{fontSize:14,color:'#475569',marginTop:8}}>{fb.comment}</p>}
                  </div>
                ))
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const page = { minHeight: 'calc(100vh - 56px)', background: '#f8fafc', padding: '24px' };
const container = { maxWidth: 800, margin: '0 auto' };
const loadWrap = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' };
const tabBar = { display: 'flex', background: '#fff', borderRadius: '12px 12px 0 0', overflow: 'hidden', borderBottom: '2px solid #f1f5f9' };
const tabBtn = (active) => ({ flex: 1, padding: '14px', fontWeight: 600, fontSize: 14, border: 'none', cursor: 'pointer', background: active ? '#fff' : '#f8fafc', color: active ? '#16a34a' : '#64748b', borderBottom: active ? '2px solid #16a34a' : '2px solid transparent', transition: 'all 0.2s' });
const tabContent = { background: '#fff', borderRadius: '0 0 12px 12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' };
const formCard = {};
const formTitle = { fontSize: 20, fontWeight: 700, color: '#0f172a', marginBottom: 20 };
const formGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 };
const formField = { marginBottom: 16 };
const fLabel = { display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 };
const fInput = { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', background: '#f8fafc', boxSizing: 'border-box' };
const fSelect = { width: '100%', border: '1.5px solid #16a34a', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', background: '#fff', cursor: 'pointer' };
const memberRow = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 };
const btnRow = { display: 'flex', gap: 12, marginTop: 20 };
const backBtn = { flex: 1, background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '12px', fontWeight: 600, fontSize: 14, cursor: 'pointer' };
const nextBtn = { flex: 2, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '12px', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const amountBox = { background: '#f8fafc', borderRadius: 10, padding: '16px', marginBottom: 16, border: '1px solid #e2e8f0' };
const amountRow = { display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#374151', marginBottom: 8 };
const upiBox = { background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '16px', marginBottom: 16, textAlign: 'center' };
const upiTitle = { fontSize: 13, color: '#16a34a', fontWeight: 600, marginBottom: 6 };
const upiId = { fontSize: 18, fontWeight: 800, color: '#0f172a', marginBottom: 4 };
const upiNote = { fontSize: 12, color: '#64748b' };
const uploadArea = { border: '2px dashed #cbd5e1', borderRadius: 10, padding: '30px', textAlign: 'center', cursor: 'pointer', background: '#f8fafc', minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' };
const successCard = { textAlign: 'center', padding: '40px 20px' };
const successIcon = { width: 64, height: 64, borderRadius: '50%', background: '#f0fdf4', border: '2px solid #16a34a', color: '#16a34a', fontSize: 28, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' };
const successTitle = { fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 8 };
const successSub = { color: '#64748b', marginBottom: 24 };
const venueBox = { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '16px', textAlign: 'left', marginBottom: 24 };
const venueHeader = { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 8 };
const venueName = { fontSize: 16, fontWeight: 700, color: '#0f172a' };
const venueAddr = { fontSize: 13, color: '#64748b', marginTop: 4 };
const dashBtn = { background: '#0f172a', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 700, fontSize: 15, cursor: 'pointer' };
const starRow = { display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12 };
const starBtn = (active) => ({ background: 'none', border: 'none', fontSize: 28, cursor: 'pointer', color: active ? '#f59e0b' : '#e2e8f0', transition: 'color 0.15s' });
const fTextarea = { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 14, resize: 'vertical', outline: 'none', background: '#f8fafc', marginBottom: 12, boxSizing: 'border-box' };
const fbCard = { background: '#f8fafc', borderRadius: 10, padding: '14px 16px', marginBottom: 10, border: '1px solid #f1f5f9' };
const fbHeader = { display: 'flex', alignItems: 'center', gap: 10 };
const fbAvatar = { width: 32, height: 32, borderRadius: '50%', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 };
const emptyState = { color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: '30px', background: '#f8fafc', borderRadius: 10 };
const evtHeader = { marginBottom: 20 };
const evtBadge = { display: 'inline-block', background: '#f0fdf4', color: '#16a34a', borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700, marginBottom: 10 };
const evtTitle = { fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 8 };
const evtDesc = { color: '#64748b', fontSize: 15, lineHeight: 1.6 };
const evtInfoGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 };
const evtInfoItem = { display: 'flex', gap: 12, padding: '14px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9' };
const evtInfoIcon = { fontSize: 20, flexShrink: 0 };
const evtInfoLabel = { fontSize: 11, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 };
const evtInfoVal = { fontSize: 14, fontWeight: 600, color: '#0f172a' };
const registerBtn = { flex: 2, background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 24px', fontWeight: 700, fontSize: 15, cursor: 'pointer' };
const feedbackNavBtn = { flex: 1, background: '#f1f5f9', color: '#374151', border: 'none', borderRadius: 8, padding: '12px 16px', fontWeight: 600, fontSize: 14, cursor: 'pointer' };
