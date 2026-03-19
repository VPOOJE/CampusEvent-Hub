import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const BASE = 'http://localhost:8080/api';

export default function Profile() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name||'', email: user?.email||'', department: user?.department||'' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true); setError(''); setSuccess(false);
    try {
      const updated = { ...user, name: form.name, email: form.email, department: form.department };
      login(updated);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      setError('Failed to save. Try again.');
    }
    setSaving(false);
  };

  const initials = user?.name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);

  return (
    <div style={page}>
      <div style={container}>
        <div style={header}>
          <div>
            <h1 style={title}>My Profile</h1>
            <p style={subtitle}>Manage your personal information</p>
          </div>
          <button style={backBtn} onClick={() => navigate('/dashboard')}>← Back</button>
        </div>

        <div style={grid}>
          {/* Left - Avatar Card */}
          <div style={avatarCard}>
            <div style={avatarWrap}>
              {avatarPreview
                ? <img src={avatarPreview} alt="avatar" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}} />
                : <div style={avatarInitials}>{initials}</div>}
            </div>
            <div style={avatarName}>{user?.name}</div>
            <div style={avatarRole}>{user?.role?.toUpperCase()}</div>
            <div style={avatarDept}>{user?.department}</div>
            <button style={uploadBtn} onClick={() => document.getElementById('avatarInput').click()}>
              📷 Change Photo
            </button>
            <input id="avatarInput" type="file" accept="image/*" style={{display:'none'}} onChange={handleAvatarChange} />
            <div style={infoBox}>
              <div style={infoRow}><span style={infoIcon}>📧</span><span style={infoText}>{user?.email}</span></div>
              <div style={infoRow}><span style={infoIcon}>🎓</span><span style={infoText}>{user?.department}</span></div>
              <div style={infoRow}><span style={infoIcon}>👤</span><span style={infoText}>ID: {user?.id}</span></div>
            </div>
          </div>

          {/* Right - Edit Form */}
          <div style={formCard}>
            <h3 style={formTitle}>Edit Information</h3>
            {error && <div style={errBox}>{error}</div>}
            {success && <div style={successBox}>✓ Profile updated successfully!</div>}

            <div style={formField}>
              <label style={fLabel}>Full Name</label>
              <input style={fInput} value={form.name} onChange={e => setForm({...form,name:e.target.value})} placeholder="Your full name" />
            </div>
            <div style={formField}>
              <label style={fLabel}>Email Address</label>
              <input style={fInput} value={form.email} onChange={e => setForm({...form,email:e.target.value})} placeholder="your@email.com" type="email" />
            </div>
            <div style={formField}>
              <label style={fLabel}>Department</label>
              <select style={fInput} value={form.department} onChange={e => setForm({...form,department:e.target.value})}>
                {['CSE','IT','ECE','EEE','MECH','CIVIL','AIDS','AIML','CSD','Management','Other'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div style={formField}>
              <label style={fLabel}>Role</label>
              <input style={{...fInput,background:'#f1f5f9',color:'#94a3b8'}} value={user?.role} disabled />
              <div style={{fontSize:11,color:'#94a3b8',marginTop:4}}>Role cannot be changed</div>
            </div>

            <button style={saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? <span className="loading-spinner" /> : '💾 Save Changes'}
            </button>

            <div style={divider} />
            <h3 style={{...formTitle,marginBottom:16}}>Change Password</h3>
            <div style={formField}>
              <label style={fLabel}>Current Password</label>
              <input style={fInput} type="password" placeholder="••••••••" />
            </div>
            <div style={formField}>
              <label style={fLabel}>New Password</label>
              <input style={fInput} type="password" placeholder="••••••••" />
            </div>
            <div style={formField}>
              <label style={fLabel}>Confirm New Password</label>
              <input style={fInput} type="password" placeholder="••••••••" />
            </div>
            <button style={{...saveBtn, background:'linear-gradient(135deg,#6366f1,#818cf8)'}}>🔐 Update Password</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const page = { minHeight:'calc(100vh - 56px)', background:'#f1f5f9', padding:'24px' };
const container = { maxWidth:900, margin:'0 auto' };
const header = { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24, flexWrap:'wrap', gap:12 };
const title = { fontSize:26, fontWeight:900, color:'#0f172a', marginBottom:4 };
const subtitle = { color:'#64748b', fontSize:14 };
const backBtn = { background:'#fff', border:'1.5px solid #e2e8f0', borderRadius:10, padding:'9px 18px', fontWeight:600, fontSize:14, cursor:'pointer', color:'#374151' };
const grid = { display:'grid', gridTemplateColumns:'280px 1fr', gap:20 };
const avatarCard = { background:'#fff', borderRadius:16, padding:'28px 20px', textAlign:'center', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', border:'1px solid #f1f5f9', height:'fit-content' };
const avatarWrap = { width:100, height:100, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', margin:'0 auto 14px', overflow:'hidden', border:'4px solid #f0fdf4', boxShadow:'0 4px 16px rgba(22,163,74,0.3)' };
const avatarInitials = { width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:32, fontWeight:900, color:'#fff' };
const avatarName = { fontSize:17, fontWeight:800, color:'#0f172a', marginBottom:4 };
const avatarRole = { background:'#f0fdf4', color:'#16a34a', borderRadius:20, padding:'3px 12px', fontSize:11, fontWeight:700, display:'inline-block', marginBottom:4 };
const avatarDept = { fontSize:13, color:'#64748b', marginBottom:16 };
const uploadBtn = { background:'#f8fafc', border:'1.5px solid #e2e8f0', borderRadius:8, padding:'8px 16px', fontSize:13, fontWeight:600, cursor:'pointer', color:'#374151', marginBottom:20, width:'100%' };
const infoBox = { background:'#f8fafc', borderRadius:10, padding:'12px', textAlign:'left' };
const infoRow = { display:'flex', alignItems:'center', gap:8, marginBottom:8 };
const infoIcon = { fontSize:14, flexShrink:0 };
const infoText = { fontSize:12, color:'#64748b', wordBreak:'break-all' };
const formCard = { background:'#fff', borderRadius:16, padding:'28px', boxShadow:'0 2px 8px rgba(0,0,0,0.07)', border:'1px solid #f1f5f9' };
const formTitle = { fontSize:17, fontWeight:800, color:'#0f172a', marginBottom:20 };
const errBox = { background:'#fef2f2', border:'1px solid #fecaca', borderRadius:8, padding:'10px 14px', color:'#dc2626', fontSize:14, marginBottom:16 };
const successBox = { background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:8, padding:'10px 14px', color:'#16a34a', fontSize:14, fontWeight:600, marginBottom:16 };
const formField = { marginBottom:16 };
const fLabel = { display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 };
const fInput = { width:'100%', border:'1.5px solid #e2e8f0', borderRadius:9, padding:'10px 12px', fontSize:14, outline:'none', background:'#f8fafc', boxSizing:'border-box' };
const saveBtn = { width:'100%', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', border:'none', borderRadius:10, padding:'12px', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, boxShadow:'0 4px 12px rgba(22,163,74,0.3)', marginBottom:8 };
const divider = { height:1, background:'#f1f5f9', margin:'24px 0' };
