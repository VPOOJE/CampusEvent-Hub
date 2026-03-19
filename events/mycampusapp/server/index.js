const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

let db = {
  users: [
    { id: 1, name: 'Admin User', email: 'admin@kpriet.ac.in', password: 'admin123', role: 'admin', department: 'Management' },
    { id: 2, name: 'Student One', email: 'student@kpriet.ac.in', password: 'student123', role: 'student', department: 'CSE' }
  ],
  events: [
    { id: 1, title: 'Tech Innovate 2024', description: 'Annual technical symposium', date: '2024-05-25', venue: 'Ragam Hall', address: 'Main Campus, Block A, 2nd Floor', price: 250, image: 'https://picsum.photos/seed/tech/800/600', hall: 'Ragam Hall', category: 'Technical' },
    { id: 2, title: 'Cultural Fest', description: 'Inter-college cultural competition', date: '2024-05-30', venue: 'Kalaiyaragam', address: 'Main Campus, Block B, Ground Floor', price: 250, image: 'https://picsum.photos/seed/culture/800/600', hall: 'Kalaiyaragam', category: 'Cultural' },
    { id: 3, title: 'AI Workshop', description: 'Hands-on workshop on Generative AI', date: '2024-06-05', venue: 'Veena Hall', address: 'Main Campus, Block C, 1st Floor', price: 250, image: 'https://picsum.photos/seed/ai/800/600', hall: 'Veena Hall', category: 'Workshop' },
    { id: 4, title: 'Fiesta', description: 'International cultural fest', date: '2026-05-26', venue: 'Sangamam', address: 'Main Campus, Block D, Ground Floor', price: 250, image: 'https://picsum.photos/seed/fiesta/800/600', hall: 'Sangamam', category: 'Cultural' }
  ],
  registrations: [
    { id: 1, userId: 2, eventId: 1, teamName: 'TeamAlpha', leaderPhone: '9876543210', members: [{name:'Student One',department:'CSE'},{name:'Pavi',department:'IT'}], memberCount: 2, paymentScreenshot: '', status: 'confirmed', checkedIn: false, certificateIssued: false, createdAt: '2024-02-28T06:28:00Z' }
  ],
  feedback: [
    { id: 1, userId: 2, eventId: 1, rating: 5, comment: 'Amazing event!', userName: 'Student One', createdAt: '2024-02-28T07:00:00Z' }
  ],
  forumPosts: [
    { id: 1, userId: 2, eventId: 1, content: 'Is this event offline?', userName: 'Student One', createdAt: '2026-02-28T06:28:56Z', replies: [
      { id: 1, userId: 1, userName: 'Admin User', content: 'Yes it is!', createdAt: '2026-02-28T06:29:04Z' }
    ]}
  ],
  nextId: { users: 3, events: 5, registrations: 2, feedback: 2, forumPosts: 2 }
};

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const { password: _, ...userData } = user;
  res.json({ user: userData, token: 'token_' + user.id });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, department } = req.body;
  if (db.users.find(u => u.email === email)) return res.status(400).json({ error: 'Email already exists' });
  const user = { id: db.nextId.users++, name, email, password, role: 'student', department };
  db.users.push(user);
  const { password: _, ...userData } = user;
  res.json({ user: userData, token: 'token_' + user.id });
});

app.get('/api/users', (req, res) => {
  const users = db.users.map(({ password, ...u }) => u);
  res.json(users);
});

app.get('/api/events', (req, res) => res.json(db.events));
app.get('/api/events/:id', (req, res) => {
  const event = db.events.find(e => e.id === parseInt(req.params.id));
  if (!event) return res.status(404).json({ error: 'Not found' });
  res.json(event);
});
app.post('/api/events', (req, res) => {
  const event = { id: db.nextId.events++, ...req.body };
  db.events.push(event);
  res.json(event);
});
app.delete('/api/events/:id', (req, res) => {
  db.events = db.events.filter(e => e.id !== parseInt(req.params.id));
  res.json({ success: true });
});

app.get('/api/registrations', (req, res) => {
  const enriched = db.registrations.map(r => ({
    ...r,
    event: db.events.find(e => e.id === r.eventId),
    user: (() => { const u = db.users.find(u => u.id === r.userId); return u ? { id: u.id, name: u.name, email: u.email, department: u.department } : null; })()
  }));
  res.json(enriched);
});

app.get('/api/registrations/check', (req, res) => {
  const { userId, eventId } = req.query;
  const exists = db.registrations.find(r => r.userId === parseInt(userId) && r.eventId === parseInt(eventId));
  res.json({ registered: !!exists, registration: exists || null });
});

app.post('/api/registrations', upload.single('paymentScreenshot'), (req, res) => {
  const body = req.body;
  const exists = db.registrations.find(r => r.userId === parseInt(body.userId) && r.eventId === parseInt(body.eventId));
  if (exists) return res.status(400).json({ error: 'Already registered for this event' });
  let members = [];
  try { members = JSON.parse(body.members); } catch(e) {}
  const reg = {
    id: db.nextId.registrations++,
    userId: parseInt(body.userId),
    eventId: parseInt(body.eventId),
    teamName: body.teamName,
    leaderPhone: body.leaderPhone,
    members,
    memberCount: members.length,
    paymentScreenshot: req.file ? '/uploads/' + req.file.filename : '',
    status: 'confirmed',
    checkedIn: false,
    certificateIssued: false,
    createdAt: new Date().toISOString()
  };
  db.registrations.push(reg);
  res.json(reg);
});

app.put('/api/registrations/:id/checkin', (req, res) => {
  const reg = db.registrations.find(r => r.id === parseInt(req.params.id));
  if (!reg) return res.status(404).json({ error: 'Not found' });
  reg.checkedIn = !reg.checkedIn;
  res.json(reg);
});

app.put('/api/registrations/:id/certificate', (req, res) => {
  const reg = db.registrations.find(r => r.id === parseInt(req.params.id));
  if (!reg) return res.status(404).json({ error: 'Not found' });
  reg.certificateIssued = !reg.certificateIssued;
  res.json(reg);
});

app.delete('/api/registrations/:id', (req, res) => {
  db.registrations = db.registrations.filter(r => r.id !== parseInt(req.params.id));
  res.json({ success: true });
});

app.get('/api/feedback', (req, res) => {
  const { eventId } = req.query;
  const filtered = eventId ? db.feedback.filter(f => f.eventId === parseInt(eventId)) : db.feedback;
  res.json(filtered);
});

app.post('/api/feedback', (req, res) => {
  const { userId, eventId, rating, comment, userName } = req.body;
  const fb = { id: db.nextId.feedback++, userId: parseInt(userId), eventId: parseInt(eventId), rating, comment, userName, createdAt: new Date().toISOString() };
  db.feedback.push(fb);
  res.json(fb);
});

app.get('/api/forum', (req, res) => {
  const { eventId } = req.query;
  const filtered = eventId ? db.forumPosts.filter(p => p.eventId === parseInt(eventId)) : db.forumPosts;
  res.json(filtered);
});

app.post('/api/forum', (req, res) => {
  const { userId, eventId, content, userName } = req.body;
  const post = { id: db.nextId.forumPosts++, userId: parseInt(userId), eventId: parseInt(eventId), content, userName, createdAt: new Date().toISOString(), replies: [] };
  db.forumPosts.push(post);
  res.json(post);
});

app.post('/api/forum/:id/reply', (req, res) => {
  const post = db.forumPosts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: 'Not found' });
  const { userId, userName, content } = req.body;
  const reply = { id: post.replies.length + 1, userId: parseInt(userId), userName, content, createdAt: new Date().toISOString() };
  post.replies.push(reply);
  res.json(post);
});

// HALLS - get available (unbooked) halls
const ALL_HALLS = ['Ragam Hall','Kalaiyaragam','Veena Hall','Sangamam','Ignitron','Pallavi Hall'];
app.get('/api/halls', (req, res) => {
  const { excludeEventId } = req.query;
  const bookedHalls = db.events
    .filter(e => !excludeEventId || e.id !== parseInt(excludeEventId))
    .map(e => e.hall)
    .filter(Boolean);
  const available = ALL_HALLS.filter(h => !bookedHalls.includes(h));
  res.json({ all: ALL_HALLS, available, booked: bookedHalls });
});

app.get('/api/stats', (req, res) => {
  const totalEvents = db.events.length;
  const totalUsers = db.users.filter(u => u.role === 'student').length;
  const totalRegistrations = db.registrations.reduce((sum, r) => sum + (r.memberCount || 1), 0);
  const checkedInToday = db.registrations.filter(r => r.checkedIn).reduce((sum, r) => sum + (r.memberCount || 1), 0);
  const feedbackReceived = db.feedback.length;

  const deptMap = {};
  db.registrations.forEach(r => {
    (r.members || []).forEach(m => {
      const dept = m.department || 'Unknown';
      deptMap[dept] = (deptMap[dept] || 0) + 1;
    });
  });

  const avgRatings = {};
  db.feedback.forEach(f => {
    const ev = db.events.find(e => e.id === f.eventId);
    if (ev) {
      if (!avgRatings[ev.title]) avgRatings[ev.title] = { sum: 0, count: 0 };
      avgRatings[ev.title].sum += f.rating;
      avgRatings[ev.title].count++;
    }
  });
  const avgRatingsData = Object.entries(avgRatings).map(([title, v]) => ({ title, avg: parseFloat((v.sum / v.count).toFixed(1)) }));

  const trendMap = {};
  db.registrations.forEach(r => {
    const d = r.createdAt ? r.createdAt.slice(5, 7) : '01';
    trendMap[d] = (trendMap[d] || 0) + 1;
  });

  res.json({ totalEvents, totalUsers, totalRegistrations, checkedInToday, feedbackReceived, departmentStats: deptMap, avgRatings: avgRatingsData, trend: trendMap });
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
