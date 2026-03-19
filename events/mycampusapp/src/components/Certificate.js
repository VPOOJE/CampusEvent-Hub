import React, { useState } from 'react';

export default function Certificate({ registration, event, onClose }) {
  const [selectedMember, setSelectedMember] = useState(0);
  const members = registration.members || [];
  const member = members[selectedMember] || { name: registration.teamName, department: 'N/A' };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const eventDate = event?.date
      ? new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Certificate_${member.name}_${event?.title || 'Event'}</title>
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'DM Sans', sans-serif;
            background: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            padding: 20px;
          }
          .cert {
            width: 780px;
            min-height: 540px;
            border: 3px solid #16a34a;
            border-radius: 16px;
            padding: 50px 60px;
            text-align: center;
            position: relative;
            background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 50%, #f0fdf4 100%);
          }
          .corner { position: absolute; width: 44px; height: 44px; }
          .tl { top: 10px; left: 10px; border-top: 3px solid #16a34a; border-left: 3px solid #16a34a; border-radius: 8px 0 0 0; }
          .tr { top: 10px; right: 10px; border-top: 3px solid #16a34a; border-right: 3px solid #16a34a; border-radius: 0 8px 0 0; }
          .bl { bottom: 10px; left: 10px; border-bottom: 3px solid #16a34a; border-left: 3px solid #16a34a; border-radius: 0 0 0 8px; }
          .br { bottom: 10px; right: 10px; border-bottom: 3px solid #16a34a; border-right: 3px solid #16a34a; border-radius: 0 0 8px 0; }
          .watermark {
            position: absolute; top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            font-size: 90px; font-weight: 900;
            color: rgba(22,163,74,0.05);
            white-space: nowrap; user-select: none; z-index: 0;
            font-family: 'DM Sans', sans-serif;
          }
          .content { position: relative; z-index: 1; }
          .college { font-size: 14px; font-weight: 800; color: #16a34a; letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 4px; }
          .tagline { font-size: 11px; color: #64748b; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 16px; }
          .medal { font-size: 40px; margin-bottom: 6px; }
          .official { font-size: 11px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 20px; padding: 3px 14px; display: inline-block; color: #16a34a; font-weight: 600; margin-bottom: 16px; }
          .cert-title { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #0f172a; margin-bottom: 16px; }
          .certify-text { font-size: 14px; color: #64748b; margin-bottom: 8px; }
          .member-name { font-size: 30px; font-weight: 800; color: #16a34a; margin-bottom: 4px; font-family: 'Playfair Display', serif; }
          .dept { font-size: 13px; color: #16a34a; font-weight: 600; margin-bottom: 14px; }
          .participated { font-size: 14px; color: #64748b; margin-bottom: 8px; }
          .event-name { font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 6px; }
          .event-date { font-size: 13px; color: #64748b; margin-bottom: 4px; }
          .team-info { font-size: 13px; color: #374151; margin-bottom: 30px; }
          .divider { height: 1px; background: linear-gradient(90deg, transparent, #16a34a, transparent); margin: 20px 0; }
          .sig-row { display: flex; justify-content: space-around; margin-top: 20px; }
          .sig { text-align: center; min-width: 140px; }
          .sig-name { font-family: 'Playfair Display', serif; font-size: 17px; font-weight: 700; color: #0f172a; font-style: italic; margin-bottom: 5px; }
          .sig-line { height: 1px; background: #0f172a; margin-bottom: 5px; }
          .sig-title { font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
          .footer { font-size: 10px; color: #94a3b8; margin-top: 20px; letter-spacing: 0.05em; }
          @media print {
            body { padding: 0; }
            .cert { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="cert">
          <div class="corner tl"></div>
          <div class="corner tr"></div>
          <div class="corner bl"></div>
          <div class="corner br"></div>
          <div class="watermark">KPRIET</div>
          <div class="content">
            <div class="college">KPRIET College of Engineering</div>
            <div class="tagline">Excellence in Education</div>
            <div class="medal">🏅</div>
            <div class="official">Official Recognition</div>
            <div class="cert-title">Certificate of Participation</div>
            <div class="certify-text">This is to certify that</div>
            <div class="member-name">${member.name}</div>
            <div class="dept">from Department of ${member.department}</div>
            <div class="participated">has successfully participated in the event</div>
            <div class="event-name">${event?.title || ''}</div>
            <div class="event-date">held on ${eventDate}</div>
            <div class="team-info">as a member of team <strong>${registration.teamName}</strong></div>
            <div class="divider"></div>
            <div class="sig-row">
              <div class="sig">
                <div class="sig-name">Arun Kumar</div>
                <div class="sig-line"></div>
                <div class="sig-title">Event Coordinator</div>
              </div>
              <div class="sig">
                <div class="sig-name">Dr. Rajesh W.</div>
                <div class="sig-line"></div>
                <div class="sig-title">Principal</div>
              </div>
            </div>
            <div class="footer">ISSUED ON ${new Date().toLocaleDateString()} &bull; KPRIET COLLEGE OF ENGINEERING</div>
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 500);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div style={overlay}>
      <div style={modal}>
        <button style={closeTopBtn} onClick={onClose}>✕</button>

        {/* Preview */}
        <div style={certPreview}>
          <div style={cert}>
            <div style={cornerTL} /><div style={cornerTR} /><div style={cornerBL} /><div style={cornerBR} />
            <div style={watermark}>KPRIET</div>
            <div style={college}>KPRIET College of Engineering</div>
            <div style={tagline}>Excellence in Education</div>
            <div style={{fontSize:32,margin:'8px 0 4px'}}>🏅</div>
            <div style={officialBadge}>Official Recognition</div>
            <h1 style={certTitle}>Certificate of Participation</h1>
            <p style={certText}>This is to certify that</p>
            <div style={memberName}>{member.name}</div>
            <div style={deptText}>from Department of {member.department}</div>
            <p style={certText}>has successfully participated in the event</p>
            <div style={eventName}>{event?.title}</div>
            <div style={dateText}>
              held on {event?.date ? new Date(event.date).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : ''}
            </div>
            <div style={teamText}>as a member of team <strong>{registration.teamName}</strong></div>
            <div style={divider} />
            <div style={sigRow}>
              <div style={sig}><div style={sigName}>Arun Kumar</div><div style={sigLine} /><div style={sigTitle}>Event Coordinator</div></div>
              <div style={sig}><div style={sigName}>Dr. Rajesh W.</div><div style={sigLine} /><div style={sigTitle}>Principal</div></div>
            </div>
          </div>
        </div>

        {/* Member selector */}
        {members.length > 1 && (
          <div style={memberSelect}>
            <span style={{fontSize:13,fontWeight:600,color:'#374151'}}>Select Member:</span>
            {members.map((m, i) => (
              <button key={i} style={memberBtn(selectedMember === i)} onClick={() => setSelectedMember(i)}>
                {m.name}
              </button>
            ))}
          </div>
        )}

        <div style={actions}>
          <button style={printBtn} onClick={handlePrint}>🖨️ Save as PDF / Print</button>
          <button style={closeBtn} onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

const overlay = { position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000, padding:20, overflowY:'auto' };
const modal = { background:'#fff', borderRadius:16, maxWidth:680, width:'100%', padding:'24px', position:'relative', maxHeight:'90vh', overflowY:'auto' };
const closeTopBtn = { position:'absolute', top:12, right:12, background:'#f1f5f9', border:'none', borderRadius:'50%', width:30, height:30, cursor:'pointer', fontSize:14, fontWeight:700, zIndex:2, display:'flex', alignItems:'center', justifyContent:'center' };
const certPreview = { padding:'8px 0' };
const cert = { border:'2.5px solid #16a34a', borderRadius:12, padding:'32px 44px', textAlign:'center', position:'relative', background:'linear-gradient(135deg,#f0fdf4 0%,#ffffff 50%,#f0fdf4 100%)', overflow:'hidden' };
const cornerTL = { position:'absolute', top:8, left:8, width:36, height:36, borderTop:'2.5px solid #16a34a', borderLeft:'2.5px solid #16a34a', borderRadius:'6px 0 0 0' };
const cornerTR = { position:'absolute', top:8, right:8, width:36, height:36, borderTop:'2.5px solid #16a34a', borderRight:'2.5px solid #16a34a', borderRadius:'0 6px 0 0' };
const cornerBL = { position:'absolute', bottom:8, left:8, width:36, height:36, borderBottom:'2.5px solid #16a34a', borderLeft:'2.5px solid #16a34a', borderRadius:'0 0 0 6px' };
const cornerBR = { position:'absolute', bottom:8, right:8, width:36, height:36, borderBottom:'2.5px solid #16a34a', borderRight:'2.5px solid #16a34a', borderRadius:'0 0 6px 0' };
const watermark = { position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontSize:72, fontWeight:900, color:'rgba(22,163,74,0.05)', userSelect:'none', whiteSpace:'nowrap', zIndex:0 };
const college = { fontSize:13, fontWeight:800, color:'#16a34a', letterSpacing:'0.1em', textTransform:'uppercase', marginBottom:3, position:'relative', zIndex:1 };
const tagline = { fontSize:10, color:'#94a3b8', letterSpacing:'0.15em', textTransform:'uppercase', marginBottom:12, position:'relative', zIndex:1 };
const officialBadge = { fontSize:11, background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:20, padding:'2px 12px', display:'inline-block', color:'#16a34a', fontWeight:600, marginBottom:12, position:'relative', zIndex:1 };
const certTitle = { fontFamily:"'Playfair Display',serif", fontSize:24, fontWeight:700, color:'#0f172a', marginBottom:12, position:'relative', zIndex:1 };
const certText = { fontSize:13, color:'#64748b', marginBottom:6, position:'relative', zIndex:1 };
const memberName = { fontSize:24, fontWeight:800, color:'#16a34a', marginBottom:3, position:'relative', zIndex:1 };
const deptText = { fontSize:12, color:'#16a34a', fontWeight:600, marginBottom:10, position:'relative', zIndex:1 };
const eventName = { fontSize:18, fontWeight:800, color:'#0f172a', marginBottom:4, position:'relative', zIndex:1 };
const dateText = { fontSize:12, color:'#64748b', marginBottom:3, position:'relative', zIndex:1 };
const teamText = { fontSize:12, color:'#374151', marginBottom:16, position:'relative', zIndex:1 };
const divider = { height:1, background:'linear-gradient(90deg,transparent,#16a34a,transparent)', margin:'12px 0', position:'relative', zIndex:1 };
const sigRow = { display:'flex', justifyContent:'space-around', marginTop:16, position:'relative', zIndex:1 };
const sig = { textAlign:'center', minWidth:120 };
const sigName = { fontFamily:"'Playfair Display',serif", fontSize:15, fontWeight:700, color:'#0f172a', fontStyle:'italic', marginBottom:4 };
const sigLine = { height:1, background:'#0f172a', marginBottom:4 };
const sigTitle = { fontSize:10, color:'#64748b', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em' };
const memberSelect = { display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', background:'#f8fafc', borderRadius:8, padding:'10px 12px', marginTop:12 };
const memberBtn = (active) => ({ background: active?'#16a34a':'#fff', color: active?'#fff':'#374151', border:'1.5px solid '+(active?'#16a34a':'#e2e8f0'), borderRadius:6, padding:'5px 12px', fontSize:13, fontWeight:600, cursor:'pointer' });
const actions = { display:'flex', gap:10, marginTop:14 };
const printBtn = { flex:1, background:'linear-gradient(135deg,#16a34a,#22c55e)', color:'#fff', border:'none', borderRadius:8, padding:'11px', fontWeight:700, fontSize:14, cursor:'pointer', boxShadow:'0 4px 12px rgba(22,163,74,0.3)' };
const closeBtn = { background:'#f1f5f9', color:'#374151', border:'none', borderRadius:8, padding:'11px 20px', fontWeight:600, fontSize:14, cursor:'pointer' };
