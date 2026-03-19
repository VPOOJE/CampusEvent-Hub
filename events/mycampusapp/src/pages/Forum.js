import React, { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function Forum() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [replyText, setReplyText] = useState({});
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    api.getEvents().then(ev => { setEvents(ev); if (ev.length > 0) setSelectedEvent(ev[0].id); });
  }, []);

  useEffect(() => {
    if (selectedEvent) api.getForumPosts(selectedEvent).then(setPosts);
  }, [selectedEvent]);

  const handlePost = async () => {
    if (!newPost.trim() || !user) return;
    setPosting(true);
    await api.createPost({ userId: user.id, eventId: selectedEvent, content: newPost, userName: user.name });
    const updated = await api.getForumPosts(selectedEvent);
    setPosts(updated);
    setNewPost('');
    setPosting(false);
  };

  const handleReply = async (postId) => {
    const text = replyText[postId];
    if (!text?.trim() || !user) return;
    await api.replyPost(postId, { userId: user.id, userName: user.name, content: text });
    const updated = await api.getForumPosts(selectedEvent);
    setPosts(updated);
    setReplyText({ ...replyText, [postId]: '' });
  };

  const formatTime = (d) => new Date(d).toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });

  return (
    <div style={page}>
      <div style={container}>
        <div style={header}>
          <div>
            <h1 style={title}>Discussion Forum</h1>
            <p style={subtitle}>Ask questions and share feedback about campus events</p>
          </div>
          <select style={eventSelect} value={selectedEvent || ''} onChange={e => setSelectedEvent(parseInt(e.target.value))}>
            {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
          </select>
        </div>

        <div style={postBox}>
          <h3 style={boxTitle}>Post a Question</h3>
          <div style={postInputRow}>
            <textarea style={postInput} placeholder="What's on your mind?" value={newPost} onChange={e => setNewPost(e.target.value)} rows={2} disabled={!user} />
            <button style={postBtn} onClick={handlePost} disabled={posting || !newPost.trim() || !user}>
              {posting ? <span className="loading-spinner" /> : 'Post'}
            </button>
          </div>
          {!user && <p style={{fontSize:13,color:'#94a3b8',marginTop:8}}>Sign in to post</p>}
        </div>

        <div style={{marginTop:20}}>
          {posts.length === 0 ? <div style={emptyState}>No posts yet. Start the discussion!</div> :
            posts.map(post => (
              <div key={post.id} style={postCard}>
                <div style={postHeader}>
                  <div style={postAvatar}>{post.userName?.[0] || '?'}</div>
                  <div>
                    <div style={postUser}>{post.userName}</div>
                    <div style={postTime}>{formatTime(post.createdAt)}</div>
                  </div>
                </div>
                <p style={postContent}>{post.content}</p>

                {post.replies && post.replies.map(r => (
                  <div key={r.id} style={replyCard}>
                    <div style={postHeader}>
                      <div style={{...postAvatar, width:26,height:26,fontSize:11}}>{r.userName?.[0] || '?'}</div>
                      <div>
                        <div style={{...postUser,fontSize:12}}>{r.userName}</div>
                        <div style={postTime}>{formatTime(r.createdAt)}</div>
                      </div>
                    </div>
                    <p style={{...postContent,marginLeft:36}}>{r.content}</p>
                  </div>
                ))}

                <div style={replyRow}>
                  <input style={replyInput} placeholder="Write a reply..." value={replyText[post.id] || ''} onChange={e => setReplyText({...replyText,[post.id]:e.target.value})} onKeyDown={e => e.key === 'Enter' && handleReply(post.id)} />
                  <button style={replyBtn} onClick={() => handleReply(post.id)} disabled={!replyText[post.id]?.trim() || !user}>Reply</button>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

const page = { minHeight: 'calc(100vh - 56px)', background: '#f8fafc', padding: '24px' };
const container = { maxWidth: 800, margin: '0 auto' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 };
const title = { fontSize: 24, fontWeight: 800, color: '#0f172a', marginBottom: 4 };
const subtitle = { color: '#64748b', fontSize: 14 };
const eventSelect = { border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '8px 36px 8px 12px', fontSize: 14, fontWeight: 600, color: '#0f172a', background: '#fff', cursor: 'pointer', appearance: 'none', backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\'%3E%3Cpath fill=\'%2316a34a\' d=\'M7 10l5 5 5-5z\'/%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' };
const postBox = { background: '#fff', borderRadius: 14, padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' };
const boxTitle = { fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 12 };
const postInputRow = { display: 'flex', gap: 10, alignItems: 'flex-start' };
const postInput = { flex: 1, border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '10px 12px', fontSize: 14, outline: 'none', resize: 'none', background: '#f8fafc' };
const postBtn = { background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontWeight: 700, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' };
const postCard = { background: '#fff', borderRadius: 12, padding: '16px', marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9' };
const postHeader = { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 };
const postAvatar = { width: 32, height: 32, borderRadius: '50%', background: '#0f172a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, flexShrink: 0 };
const postUser = { fontWeight: 700, fontSize: 14, color: '#0f172a' };
const postTime = { fontSize: 11, color: '#94a3b8' };
const postContent = { fontSize: 14, color: '#374151', marginBottom: 12 };
const replyCard = { background: '#f8fafc', borderRadius: 8, padding: '12px', marginBottom: 8, marginLeft: 20 };
const replyRow = { display: 'flex', gap: 8, marginTop: 8 };
const replyInput = { flex: 1, border: '1.5px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', fontSize: 13, outline: 'none', background: '#f8fafc' };
const replyBtn = { background: '#0f172a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', fontWeight: 600, fontSize: 13, cursor: 'pointer' };
const emptyState = { color: '#94a3b8', fontSize: 14, textAlign: 'center', padding: '40px', background: '#fff', borderRadius: 12, border: '1px solid #f1f5f9' };
