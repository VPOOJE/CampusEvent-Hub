import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav style={nav}>
      <div style={brand} onClick={() => navigate('/dashboard')}>
        <div style={logo}><span>🎓</span></div>
        <span style={brandText}>CampusEvent Hub</span>
      </div>
      {user && (
        <div style={links}>
          <button style={navBtn(loc.pathname === '/dashboard')} onClick={() => navigate('/dashboard')}>Dashboard</button>
          {user.role === 'admin' && (
            <button style={navBtn(loc.pathname === '/admin')} onClick={() => navigate('/admin')}>Admin Panel</button>
          )}
          {user.role !== 'admin' && (
            <button style={navBtn(loc.pathname === '/my-registrations')} onClick={() => navigate('/my-registrations')}>My Registrations</button>
          )}
          <button style={navBtn(loc.pathname === '/forum')} onClick={() => navigate('/forum')}>Forum</button>

          {/* User Menu */}
          <div style={{position:'relative'}}>
            <button style={userBtn} onClick={() => setShowMenu(!showMenu)}>
              <div style={avatar}>{user.name[0]}</div>
              <span style={userName}>{user.name?.split(' ')[0]}</span>
              <span style={{color:'#94a3b8',fontSize:10}}>▼</span>
            </button>
            {showMenu && (
              <div style={dropdown}>
                <div style={dropHeader}>
                  <div style={dropAvatar}>{user.name[0]}</div>
                  <div>
                    <div style={{fontWeight:700,fontSize:14,color:'#0f172a'}}>{user.name}</div>
                    <div style={{fontSize:12,color:'#64748b'}}>{user.email}</div>
                  </div>
                </div>
                <div style={dropDivider} />
                {user.role !== 'admin' && (
                  <>
                    <button style={dropItem} onClick={() => { navigate('/profile'); setShowMenu(false); }}>👤 My Profile</button>
                    <button style={dropItem} onClick={() => { navigate('/my-registrations'); setShowMenu(false); }}>📋 My Registrations</button>
                  </>
                )}
                <button style={dropItem} onClick={() => { navigate('/forum'); setShowMenu(false); }}>💬 Discussion Forum</button>
                <div style={dropDivider} />
                <button style={{...dropItem,color:'#dc2626'}} onClick={handleLogout}>🚪 Sign Out</button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

const nav = { background:'#0f172a', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', height:'56px', position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 8px rgba(0,0,0,0.3)' };
const brand = { display:'flex', alignItems:'center', gap:'10px', cursor:'pointer' };
const logo = { width:32, height:32, background:'linear-gradient(135deg,#16a34a,#22c55e)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 };
const brandText = { color:'#fff', fontWeight:700, fontSize:18 };
const links = { display:'flex', alignItems:'center', gap:4 };
const navBtn = (active) => ({ background:active?'rgba(255,255,255,0.12)':'transparent', color:'#fff', border:'none', borderRadius:8, padding:'6px 12px', fontSize:13, fontWeight:500, cursor:'pointer' });
const userBtn = { display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:20, padding:'5px 12px 5px 5px', cursor:'pointer', marginLeft:6 };
const avatar = { width:28, height:28, borderRadius:'50%', background:'#16a34a', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13 };
const userName = { color:'#e2e8f0', fontSize:13, fontWeight:600 };
const dropdown = { position:'absolute', top:'calc(100% + 8px)', right:0, background:'#fff', borderRadius:14, boxShadow:'0 8px 30px rgba(0,0,0,0.2)', minWidth:220, overflow:'hidden', zIndex:200, border:'1px solid #f1f5f9' };
const dropHeader = { display:'flex', alignItems:'center', gap:10, padding:'14px 16px', background:'#f8fafc' };
const dropAvatar = { width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:15, flexShrink:0 };
const dropDivider = { height:1, background:'#f1f5f9', margin:'4px 0' };
const dropItem = { width:'100%', background:'none', border:'none', textAlign:'left', padding:'10px 16px', fontSize:14, fontWeight:500, color:'#374151', cursor:'pointer', display:'block' };
