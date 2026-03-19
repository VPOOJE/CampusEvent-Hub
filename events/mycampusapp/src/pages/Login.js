import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await api.login(email, password);
    setLoading(false);
    if (res.error) { setError(res.error); return; }
    login(res.user);
    navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
  };

  return (
    <div style={page}>
      <div style={card} className="animate-scale">
        <div style={header}>
          <div style={logoBox}>🎓</div>
          <h1 style={title}>CampusEvent Hub</h1>
          <p style={subtitle}>Sign in to your account</p>
        </div>
        {error && <div style={errBox}>{error}</div>}
        <form onSubmit={handleSubmit} style={form}>
          <div style={field}>
            <label style={label}>Email</label>
            <input style={input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required />
          </div>
          <div style={field}>
            <label style={label}>Password</label>
            <input style={input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button style={btn} type="submit" disabled={loading}>
            {loading ? <span className="loading-spinner" /> : 'Sign In'}
          </button>
        </form>
        <p style={footerText}>Don't have an account? <Link to="/register" style={lnk}>Register</Link></p>
        <div style={hint}>
          <p style={hintText}><strong>Admin:</strong> admin@kpriet.ac.in / admin123</p>
          <p style={hintText}><strong>Student:</strong> student@kpriet.ac.in / student123</p>
        </div>
      </div>
    </div>
  );
}

const page = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f2d1a 100%)', padding: 20 };
const card = { background: '#fff', borderRadius: 20, padding: 40, width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' };
const header = { textAlign: 'center', marginBottom: 28 };
const logoBox = { fontSize: 40, marginBottom: 12 };
const title = { fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 4 };
const subtitle = { color: '#64748b', fontSize: 15 };
const errBox = { background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: 14, marginBottom: 16 };
const form = { display: 'flex', flexDirection: 'column', gap: 16 };
const field = { display: 'flex', flexDirection: 'column', gap: 6 };
const label = { fontSize: 14, fontWeight: 600, color: '#374151' };
const input = { border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 14px', fontSize: 15, outline: 'none', transition: 'border-color 0.2s', background: '#f8fafc' };
const btn = { background: 'linear-gradient(135deg, #16a34a, #22c55e)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px', fontSize: 16, fontWeight: 700, cursor: 'pointer', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const footerText = { textAlign: 'center', fontSize: 14, color: '#64748b', marginTop: 20 };
const lnk = { color: '#16a34a', fontWeight: 600 };
const hint = { marginTop: 16, background: '#f0fdf4', borderRadius: 8, padding: '10px 14px' };
const hintText = { fontSize: 12, color: '#16a34a', marginBottom: 2 };
