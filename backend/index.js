/* ═══════════════════════════════════════════════
   HOSTELDESK – APP.JS
   ═══════════════════════════════════════════════ */

// ─── STORAGE HELPERS ───────────────────────────
const DB = {
  get: (k) => JSON.parse(localStorage.getItem(k) || 'null'),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem(k)
};

// ─── SEED DEFAULT DATA ─────────────────────────
function initData() {
  if (!DB.get('hd_seeded')) {
    DB.set('hd_users', [
      { id: 'u1', name: 'Admin Kumar', email: 'admin', password: 'admin123', role: 'admin', room: '' },
      { id: 'u2', name: 'Warden Singh', email: 'warden', password: 'warden123', role: 'warden', room: '' },
      { id: 'u3', name: 'Rahul Sharma', email: 'rahul@st.com', password: '123456', role: 'student', room: 'A-101' },
      { id: 'u4', name: 'Priya Verma', email: 'priya@st.com', password: '123456', role: 'student', room: 'B-205' },
      { id: 'u5', name: 'Amit Patel', email: 'amit@st.com', password: '123456', role: 'student', room: 'C-302' },
    ]);

    const now = Date.now();
    DB.set('hd_complaints', [
      { id: 'c1', studentId: 'u3', studentName: 'Rahul Sharma', room: 'A-101', category: 'Plumbing', title: 'Water leakage in bathroom', description: 'There is a severe water leakage from the pipe under the sink. It has been causing flooding on the floor every morning.', priority: 'urgent', status: 'resolved', createdAt: now - 86400000*5, updatedAt: now - 86400000*2, assignedTo: 'Warden Singh', remarks: 'Pipe replaced. Issue resolved.', history: [{action:'Complaint Submitted', by:'Rahul Sharma', time: now - 86400000*5}, {action:'Marked In Progress', by:'Warden Singh', time: now - 86400000*3}, {action:'Resolved', by:'Warden Singh', time: now - 86400000*2}] },
      { id: 'c2', studentId: 'u4', studentName: 'Priya Verma', room: 'B-205', category: 'Electricity', title: 'Flickering lights in room', description: 'The ceiling light has been flickering for 3 days. It causes headaches and is very distracting during study hours.', priority: 'normal', status: 'inprogress', createdAt: now - 86400000*3, updatedAt: now - 86400000*1, assignedTo: 'Warden Singh', remarks: '', history: [{action:'Complaint Submitted', by:'Priya Verma', time: now - 86400000*3}, {action:'Marked In Progress', by:'Warden Singh', time: now - 86400000*1}] },
      { id: 'c3', studentId: 'u5', studentName: 'Amit Patel', room: 'C-302', category: 'Mess / Food', title: 'Poor food quality in mess', description: 'The quality of food served in the mess has degraded significantly. Rice is undercooked and sabzi has no taste.', priority: 'normal', status: 'pending', createdAt: now - 86400000*1, updatedAt: now - 86400000*1, assignedTo: '', remarks: '', history: [{action:'Complaint Submitted', by:'Amit Patel', time: now - 86400000*1}] },
      { id: 'c4', studentId: 'u3', studentName: 'Rahul Sharma', room: 'A-101', category: 'Wi-Fi / Internet', title: 'No internet connectivity after 10 PM', description: 'Internet connection drops completely every night after 10 PM. This is affecting my online classes and assignments.', priority: 'urgent', status: 'pending', createdAt: now - 43200000, updatedAt: now - 43200000, assignedTo: '', remarks: '', history: [{action:'Complaint Submitted', by:'Rahul Sharma', time: now - 43200000}] },
      { id: 'c5', studentId: 'u4', studentName: 'Priya Verma', room: 'B-205', category: 'Cleanliness', title: 'Common bathroom not cleaned', description: 'The common bathroom on the 2nd floor has not been cleaned for the past 4 days. It is unhygienic.', priority: 'urgent', status: 'rejected', createdAt: now - 86400000*7, updatedAt: now - 86400000*6, assignedTo: 'Warden Singh', remarks: 'Cleaning schedule shows it was cleaned. Complaint invalid.', history: [{action:'Complaint Submitted', by:'Priya Verma', time: now - 86400000*7}, {action:'Rejected', by:'Warden Singh', time: now - 86400000*6}] },
      { id: 'c6', studentId: 'u5', studentName: 'Amit Patel', room: 'C-302', category: 'Furniture', title: 'Broken chair in room', description: 'One of the study chairs in my room has a broken leg and is unusable.', priority: 'low', status: 'inprogress', createdAt: now - 86400000*4, updatedAt: now - 86400000*2, assignedTo: 'Warden Singh', remarks: '', history: [{action:'Complaint Submitted', by:'Amit Patel', time: now - 86400000*4}, {action:'Marked In Progress', by:'Warden Singh', time: now - 86400000*2}] },
    ]);
    DB.set('hd_seeded', true);
  }
}

// ─── STATE ─────────────────────────────────────
let currentUser = null;
let currentView = 'dashboard';
let filterStatus = 'all';
let searchQuery = '';
let notifications = [];

// ─── BOOT ──────────────────────────────────────
window.onload = () => {
  initData();
  const saved = DB.get('hd_session');
  if (saved) {
    currentUser = saved;
    startApp();
  }
};

// ─── AUTH ──────────────────────────────────────
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
  document.querySelector(`[onclick="switchAuthTab('${tab}')"]`).classList.add('active');
  document.getElementById(`${tab}-form`).classList.add('active');
}

function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  const role = document.getElementById('login-role').value;
  const err = document.getElementById('login-error');
  if (!email || !pass) { showFormError(err, 'Please fill in all fields.'); return; }
  const users = DB.get('hd_users') || [];
  const user = users.find(u => (u.email === email || u.email === email) && u.password === pass && u.role === role);
  if (!user) { showFormError(err, 'Invalid credentials or role mismatch.'); return; }
  err.classList.add('hidden');
  currentUser = user;
  DB.set('hd_session', user);
  startApp();
}

function handleSignup() {
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const room = document.getElementById('signup-room').value.trim();
  const pass = document.getElementById('signup-password').value;
  const err = document.getElementById('signup-error');
  if (!name || !email || !room || !pass) { showFormError(err, 'Please fill in all fields.'); return; }
  if (pass.length < 6) { showFormError(err, 'Password must be at least 6 characters.'); return; }
  const users = DB.get('hd_users') || [];
  if (users.find(u => u.email === email)) { showFormError(err, 'Email already registered.'); return; }
  const newUser = { id: 'u' + Date.now(), name, email, password: pass, role: 'student', room };
  users.push(newUser);
  DB.set('hd_users', users);
  err.classList.add('hidden');
  showToast('Account created! Please login.', 'success');
  switchAuthTab('login');
}

function showFormError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

function logout() {
  DB.del('hd_session');
  currentUser = null;
  document.getElementById('page-auth').classList.add('active');
  document.getElementById('page-app').classList.remove('active');
  document.getElementById('login-email').value = '';
  document.getElementById('login-password').value = '';
}

// ─── APP START ─────────────────────────────────
function startApp() {
  document.getElementById('page-auth').classList.remove('active');
  document.getElementById('page-app').classList.add('active');
  buildSidebar();
  buildUserInfo();
  buildNotifications();
  navigateTo('dashboard');
}

// ─── NAVIGATION ────────────────────────────────
const navConfig = {
  student: [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-gauge-high' },
    { id: 'submit', label: 'Submit Complaint', icon: 'fa-plus-circle' },
    { id: 'track', label: 'My Complaints', icon: 'fa-list-check' },
  ],
  warden: [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-gauge-high' },
    { id: 'warden', label: 'Manage Complaints', icon: 'fa-clipboard-list' },
    { id: 'analytics', label: 'Analytics', icon: 'fa-chart-bar' },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-gauge-high' },
    { id: 'manage', label: 'All Complaints', icon: 'fa-table-list' },
    { id: 'warden', label: 'Warden Panel', icon: 'fa-user-shield' },
    { id: 'analytics', label: 'Analytics', icon: 'fa-chart-bar' },
  ]
};

function buildSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = '';
  const items = navConfig[currentUser.role] || navConfig.student;
  items.forEach(item => {
    const el = document.createElement('div');
    el.className = 'nav-item';
    el.id = 'nav-' + item.id;
    el.innerHTML = `<i class="fa-solid ${item.icon}"></i><span>${item.label}</span>`;
    el.onclick = () => navigateTo(item.id);
    nav.appendChild(el);
  });
}

function buildUserInfo() {
  const el = document.getElementById('sidebar-user');
  const initials = currentUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  el.innerHTML = `<div class="user-info"><div class="user-avatar">${initials}</div><div class="user-details"><div class="user-name">${currentUser.name}</div><div class="user-role">${currentUser.role}${currentUser.room ? ' · ' + currentUser.room : ''}</div></div></div>`;
}

function navigateTo(viewId) {
  currentView = viewId;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const nav = document.getElementById('nav-' + viewId);
  if (nav) nav.classList.add('active');
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById('view-' + viewId).classList.add('active');
  const titles = { dashboard: 'Dashboard', submit: 'Submit Complaint', track: 'My Complaints', manage: 'All Complaints', warden: currentUser.role === 'admin' ? 'Warden Panel' : 'Manage Complaints', analytics: 'Analytics' };
  document.getElementById('topbar-title').textContent = titles[viewId] || 'HostelDesk';
  renderView(viewId);
  if (window.innerWidth < 768) closeSidebar();
}

function renderView(id) {
  const fns = { dashboard: renderDashboard, submit: renderSubmit, track: renderTrack, manage: renderManage, warden: renderWarden, analytics: renderAnalytics };
  if (fns[id]) fns[id]();
}

// ─── DATA HELPERS ──────────────────────────────
function getComplaints() { return DB.get('hd_complaints') || []; }
function saveComplaints(c) { DB.set('hd_complaints', c); }
function genId() { return 'c' + Date.now() + Math.floor(Math.random()*1000); }

function getMyComplaints() {
  return getComplaints().filter(c => c.studentId === currentUser.id);
}

function statusBadge(s) {
  const map = { pending: 'badge-pending', inprogress: 'badge-inprogress', resolved: 'badge-resolved', rejected: 'badge-rejected' };
  const labels = { pending: '⏳ Pending', inprogress: '🔄 In Progress', resolved: '✅ Resolved', rejected: '❌ Rejected' };
  return `<span class="badge ${map[s]||''}">${labels[s]||s}</span>`;
}

function priorityBadge(p) {
  const map = { urgent: 'badge-urgent', normal: 'badge-normal', low: 'badge-low' };
  const icons = { urgent: '🔴', normal: '🟣', low: '⚪' };
  return `<span class="badge ${map[p]||''}">${icons[p]||''} ${p}</span>`;
}

function fmtTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (d > 0) return d + 'd ago';
  if (h > 0) return h + 'h ago';
  return 'Just now';
}

// ─── NOTIFICATIONS ─────────────────────────────
function buildNotifications() {
  const complaints = getComplaints();
  notifications = [];
  if (currentUser.role === 'student') {
    const mine = complaints.filter(c => c.studentId === currentUser.id);
    mine.forEach(c => {
      if (c.status === 'resolved') notifications.push({ msg: `Your complaint "${c.title}" was resolved.`, time: c.updatedAt });
      if (c.status === 'rejected') notifications.push({ msg: `Your complaint "${c.title}" was rejected.`, time: c.updatedAt });
      if (c.status === 'inprogress') notifications.push({ msg: `Complaint "${c.title}" is now in progress.`, time: c.updatedAt });
    });
  } else {
    const pending = complaints.filter(c => c.status === 'pending');
    pending.forEach(c => notifications.push({ msg: `New complaint: "${c.title}" from ${c.studentName}`, time: c.createdAt }));
  }
  notifications.sort((a, b) => b.time - a.time);
  const cnt = document.getElementById('notif-count');
  cnt.textContent = notifications.length;
  cnt.style.display = notifications.length ? 'flex' : 'none';
}

function toggleNotif() {
  const dd = document.getElementById('notif-dropdown');
  dd.classList.toggle('hidden');
  if (!dd.classList.contains('hidden')) {
    dd.innerHTML = notifications.length
      ? notifications.map(n => `<div class="notif-item"><div>${n.msg}</div><div class="ni-time">${fmtTime(n.time)}</div></div>`).join('')
      : '<div class="notif-item" style="color:var(--text3)">No notifications</div>';
  }
}
document.addEventListener('click', e => {
  if (!e.target.closest('.topbar-right')) {
    document.getElementById('notif-dropdown').classList.add('hidden');
  }
});

// ─── SIDEBAR TOGGLE ────────────────────────────
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }
function closeSidebar() { document.getElementById('sidebar').classList.remove('open'); }

// ─── TOAST ─────────────────────────────────────
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.innerHTML = `${icons[type] || 'ℹ️'} ${msg}`;
  t.className = `toast ${type}`;
  t.classList.remove('hidden');
  setTimeout(() => t.classList.add('hidden'), 3000);
}

// ─── MODAL ─────────────────────────────────────
function openModal(title, bodyHtml) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ══════════════════════════════════════════════
// ─── DASHBOARD VIEW ───────────────────────────
// ══════════════════════════════════════════════
function renderDashboard() {
  const el = document.getElementById('view-dashboard');
  const all = getComplaints();
  const mine = currentUser.role === 'student' ? all.filter(c => c.studentId === currentUser.id) : all;

  const counts = { total: mine.length, pending: 0, inprogress: 0, resolved: 0, rejected: 0 };
  mine.forEach(c => { if (counts[c.status] !== undefined) counts[c.status]++; });
  const urgent = mine.filter(c => c.priority === 'urgent' && c.status === 'pending').length;
  const recent = [...mine].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  let statsHtml = '';
  if (currentUser.role === 'student') {
    statsHtml = `
      <div class="stat-card sc-orange"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-ticket"></i></div><div class="sc-value">${counts.total}</div><div class="sc-label">Total Submitted</div></div>
      <div class="stat-card sc-yellow"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-clock"></i></div><div class="sc-value">${counts.pending}</div><div class="sc-label">Pending</div></div>
      <div class="stat-card sc-blue"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-spinner"></i></div><div class="sc-value">${counts.inprogress}</div><div class="sc-label">In Progress</div></div>
      <div class="stat-card sc-green"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-check-circle"></i></div><div class="sc-value">${counts.resolved}</div><div class="sc-label">Resolved</div></div>`;
  } else {
    statsHtml = `
      <div class="stat-card sc-orange"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-ticket"></i></div><div class="sc-value">${counts.total}</div><div class="sc-label">Total Complaints</div></div>
      <div class="stat-card sc-red"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="sc-value">${counts.pending}</div><div class="sc-label">Pending</div></div>
      <div class="stat-card sc-blue"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-spinner"></i></div><div class="sc-value">${counts.inprogress}</div><div class="sc-label">In Progress</div></div>
      <div class="stat-card sc-green"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-check-circle"></i></div><div class="sc-value">${counts.resolved}</div><div class="sc-label">Resolved</div></div>
      <div class="stat-card sc-purple"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-fire"></i></div><div class="sc-value">${urgent}</div><div class="sc-label">Urgent Pending</div></div>`;
  }

  const recentRows = recent.length
    ? recent.map(c => `<tr>
        <td><strong>${c.title}</strong><br><small style="color:var(--text3)">${c.category}</small></td>
        <td>${c.room}</td>
        <td>${priorityBadge(c.priority)}</td>
        <td>${statusBadge(c.status)}</td>
        <td style="color:var(--text3);font-size:0.8rem">${timeAgo(c.createdAt)}</td>
        <td><button class="btn-secondary" style="padding:0.3rem 0.7rem;font-size:0.78rem" onclick="viewComplaint('${c.id}')">View</button></td>
      </tr>`).join('')
    : `<tr><td colspan="6"><div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No complaints yet</p></div></td></tr>`;

  el.innerHTML = `
    <div style="margin-bottom:1.5rem">
      <h2 style="font-size:1.4rem;margin-bottom:0.25rem">Welcome back, ${currentUser.name.split(' ')[0]}! 👋</h2>
      <p style="color:var(--text2);font-size:0.9rem">${new Date().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'long', year:'numeric'})}</p>
    </div>
    <div class="stats-grid">${statsHtml}</div>
    <div class="section-head">
      <h2>Recent Complaints</h2>
      <div class="sh-actions">
        ${currentUser.role === 'student'
          ? `<button class="btn-primary" onclick="navigateTo('submit')"><i class="fa-solid fa-plus"></i> New Complaint</button>`
          : `<button class="btn-secondary" onclick="navigateTo('manage')">View All</button>`}
      </div>
    </div>
    <div class="table-wrap" style="overflow-x:auto">
      <table class="data-table">
        <thead><tr><th>Complaint</th><th>Room</th><th>Priority</th><th>Status</th><th>Time</th><th></th></tr></thead>
        <tbody>${recentRows}</tbody>
      </table>
    </div>`;
}

// ══════════════════════════════════════════════
// ─── SUBMIT COMPLAINT VIEW ────────────────────
// ══════════════════════════════════════════════
function renderSubmit() {
  const el = document.getElementById('view-submit');
  const categories = ['Plumbing', 'Electricity', 'Furniture', 'Cleanliness', 'Wi-Fi / Internet', 'Mess / Food', 'Security', 'Other'];
  el.innerHTML = `
    <div style="margin-bottom:1.5rem">
      <h2 style="font-size:1.25rem;margin-bottom:0.25rem">Submit a New Complaint</h2>
      <p style="color:var(--text2);font-size:0.88rem">Fill in the details below. We'll look into it promptly.</p>
    </div>
    <div class="form-card">
      <div class="form-row">
        <div class="form-group">
          <label>Your Room</label>
          <input type="text" id="f-room" value="${currentUser.room}" readonly style="opacity:0.6"/>
        </div>
        <div class="form-group">
          <label>Category</label>
          <select id="f-cat">${categories.map(c => `<option>${c}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-group">
        <label>Complaint Title</label>
        <input type="text" id="f-title" placeholder="Brief title (e.g. Water leakage in bathroom)" maxlength="80"/>
      </div>
      <div class="form-group">
        <label>Description</label>
        <textarea id="f-desc" placeholder="Describe the issue in detail..." rows="5"></textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Priority</label>
          <select id="f-priority">
            <option value="low">🔵 Low – Minor inconvenience</option>
            <option value="normal" selected>🟣 Normal – Needs attention</option>
            <option value="urgent">🔴 Urgent – Immediate fix needed</option>
          </select>
        </div>
        <div class="form-group" style="justify-content:flex-end;padding-top:1.5rem">
          <button class="btn-primary" onclick="submitComplaint()"><i class="fa-solid fa-paper-plane"></i> Submit Complaint</button>
        </div>
      </div>
    </div>`;
}

function submitComplaint() {
  const cat = document.getElementById('f-cat').value;
  const title = document.getElementById('f-title').value.trim();
  const desc = document.getElementById('f-desc').value.trim();
  const priority = document.getElementById('f-priority').value;
  if (!title) { showToast('Please enter a complaint title.', 'error'); return; }
  if (!desc) { showToast('Please describe the issue.', 'error'); return; }
  const now = Date.now();
  const nc = {
    id: genId(), studentId: currentUser.id, studentName: currentUser.name,
    room: currentUser.room, category: cat, title, description: desc,
    priority, status: 'pending', createdAt: now, updatedAt: now,
    assignedTo: '', remarks: '',
    history: [{ action: 'Complaint Submitted', by: currentUser.name, time: now }]
  };
  const complaints = getComplaints();
  complaints.push(nc);
  saveComplaints(complaints);
  showToast('Complaint submitted successfully! 🎉', 'success');
  document.getElementById('f-title').value = '';
  document.getElementById('f-desc').value = '';
  buildNotifications();
  navigateTo('track');
}

// ══════════════════════════════════════════════
// ─── MY COMPLAINTS (STUDENT TRACK) ───────────
// ══════════════════════════════════════════════
function renderTrack() {
  const el = document.getElementById('view-track');
  const mine = getMyComplaints();
  const statusFilters = ['all', 'pending', 'inprogress', 'resolved', 'rejected'];

  const filtered = mine.filter(c => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchSearch = !searchQuery || c.title.toLowerCase().includes(searchQuery) || c.category.toLowerCase().includes(searchQuery);
    return matchStatus && matchSearch;
  }).sort((a, b) => b.createdAt - a.createdAt);

  const filterBtns = statusFilters.map(s => `<button class="filter-btn ${filterStatus===s?'active':''}" onclick="setFilter('${s}','track')">${s==='all'?'All':s.charAt(0).toUpperCase()+s.slice(1)}</button>`).join('');

  const cards = filtered.length
    ? filtered.map(c => complaintCard(c, 'student')).join('')
    : `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No complaints found</p></div>`;

  el.innerHTML = `
    <div class="section-head">
      <h2>My Complaints <span style="color:var(--text3);font-size:0.85rem;font-weight:400">(${mine.length} total)</span></h2>
      <button class="btn-primary" onclick="navigateTo('submit')"><i class="fa-solid fa-plus"></i> New</button>
    </div>
    <div class="filter-bar">
      ${filterBtns}
      <div class="search-input-wrap"><span class="si-icon"><i class="fa-solid fa-search"></i></span><input type="text" placeholder="Search complaints..." value="${searchQuery}" oninput="setSearch(this.value,'track')"/></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:1rem">${cards}</div>`;
}

function complaintCard(c, role) {
  const borderClass = c.priority === 'urgent' ? 'urgent-border' : '';
  const actions = role === 'student'
    ? `<button class="btn-secondary" onclick="viewComplaint('${c.id}')"><i class="fa-solid fa-eye"></i> Track</button>
       ${c.status === 'pending' ? `<button class="btn-danger" onclick="withdrawComplaint('${c.id}')"><i class="fa-solid fa-trash"></i> Withdraw</button>` : ''}`
    : `<button class="btn-secondary" onclick="viewComplaint('${c.id}')"><i class="fa-solid fa-eye"></i> View</button>
       ${c.status==='pending'?`<button class="btn-success" onclick="updateStatus('${c.id}','inprogress')">▶ Start</button>`:''}
       ${c.status==='inprogress'?`<button class="btn-success" onclick="promptResolve('${c.id}')">✅ Resolve</button><button class="btn-danger" onclick="promptReject('${c.id}')">❌ Reject</button>`:''}`;

  return `<div class="card complaint-card ${borderClass}">
    <div class="cc-header">
      <div>
        <div class="cc-title">${c.title}</div>
        <div class="cc-meta">
          <span><i class="fa-solid fa-door-open" style="margin-right:3px"></i>${c.room}</span>
          <span><i class="fa-solid fa-tag" style="margin-right:3px"></i>${c.category}</span>
          <span style="color:var(--text3)">${timeAgo(c.createdAt)}</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:0.35rem;flex-shrink:0">
        ${statusBadge(c.status)}
        ${priorityBadge(c.priority)}
      </div>
    </div>
    <div class="cc-desc">${c.description.length > 160 ? c.description.slice(0,160)+'…' : c.description}</div>
    ${c.assignedTo ? `<div style="font-size:0.8rem;color:var(--text2);margin-bottom:0.6rem"><i class="fa-solid fa-user-check" style="margin-right:4px;color:var(--green)"></i>Assigned to ${c.assignedTo}</div>` : ''}
    ${c.remarks ? `<div style="font-size:0.82rem;background:var(--bg3);padding:0.5rem 0.75rem;border-radius:6px;margin-bottom:0.6rem;border-left:3px solid var(--accent3)"><strong>Remarks:</strong> ${c.remarks}</div>` : ''}
    <div class="cc-footer"><div class="cc-actions">${actions}</div></div>
  </div>`;
}

function setFilter(f, view) { filterStatus = f; renderView(view); }
function setSearch(q, view) { searchQuery = q.toLowerCase(); renderView(view); }

function withdrawComplaint(id) {
  if (!confirm('Withdraw this complaint?')) return;
  const complaints = getComplaints().filter(c => c.id !== id);
  saveComplaints(complaints);
  showToast('Complaint withdrawn.', 'info');
  renderTrack();
}

// ──────── VIEW COMPLAINT DETAIL ────────────────
function viewComplaint(id) {
  const c = getComplaints().find(x => x.id === id);
  if (!c) return;
  const timeline = c.history.map(h => `
    <div class="tl-item">
      <div class="tl-dot-col"><div class="tl-dot"></div><div class="tl-line"></div></div>
      <div class="tl-content"><div class="tl-action">${h.action}</div><div class="tl-time">by ${h.by} · ${fmtTime(h.time)}</div></div>
    </div>`).join('');

  openModal('Complaint Details', `
    <div style="display:flex;flex-direction:column;gap:1rem">
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap">${statusBadge(c.status)}${priorityBadge(c.priority)}</div>
      <div>
        <div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Title</div>
        <div style="font-weight:700;font-size:1rem;margin-top:0.2rem">${c.title}</div>
      </div>
      <div class="grid-2">
        <div><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Category</div><div style="margin-top:0.2rem">${c.category}</div></div>
        <div><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Room</div><div style="margin-top:0.2rem">${c.room}</div></div>
        <div><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Submitted by</div><div style="margin-top:0.2rem">${c.studentName}</div></div>
        <div><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Date</div><div style="margin-top:0.2rem">${fmtTime(c.createdAt)}</div></div>
      </div>
      <div>
        <div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Description</div>
        <div style="margin-top:0.4rem;color:var(--text2);line-height:1.6;font-size:0.9rem">${c.description}</div>
      </div>
      ${c.assignedTo ? `<div><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px">Assigned To</div><div style="margin-top:0.2rem;color:var(--green)">${c.assignedTo}</div></div>` : ''}
      ${c.remarks ? `<div style="background:var(--bg3);padding:0.75rem;border-radius:var(--radius-sm);border-left:3px solid var(--accent3)"><div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;margin-bottom:0.3rem">Warden Remarks</div>${c.remarks}</div>` : ''}
      <div>
        <div style="font-size:0.75rem;color:var(--text3);text-transform:uppercase;letter-spacing:0.5px;margin-bottom:0.6rem">Activity Timeline</div>
        <div class="timeline">${timeline}</div>
      </div>
    </div>`);
}

// ══════════════════════════════════════════════
// ─── MANAGE ALL COMPLAINTS (ADMIN) ───────────
// ══════════════════════════════════════════════
function renderManage() {
  const el = document.getElementById('view-manage');
  const all = getComplaints();
  const statusFilters = ['all', 'pending', 'inprogress', 'resolved', 'rejected'];

  const filtered = all.filter(c => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchSearch = !searchQuery || c.title.toLowerCase().includes(searchQuery) || c.studentName.toLowerCase().includes(searchQuery) || c.room.toLowerCase().includes(searchQuery);
    return matchStatus && matchSearch;
  }).sort((a, b) => b.createdAt - a.createdAt);

  const filterBtns = statusFilters.map(s => `<button class="filter-btn ${filterStatus===s?'active':''}" onclick="setFilter('${s}','manage')">${s==='all'?'All':s.charAt(0).toUpperCase()+s.slice(1)}</button>`).join('');

  const rows = filtered.length
    ? filtered.map(c => `<tr>
        <td>
          <div style="font-weight:600">${c.title}</div>
          <div style="font-size:0.78rem;color:var(--text3)">${c.category} · ${c.room}</div>
        </td>
        <td>${c.studentName}<br><span style="font-size:0.78rem;color:var(--text3)">${c.room}</span></td>
        <td>${priorityBadge(c.priority)}</td>
        <td>${statusBadge(c.status)}</td>
        <td style="color:var(--text3);font-size:0.8rem">${timeAgo(c.createdAt)}</td>
        <td>
          <div class="actions">
            <button class="btn-secondary" style="padding:0.3rem 0.6rem;font-size:0.78rem" onclick="viewComplaint('${c.id}')">👁 View</button>
            ${c.status==='pending'?`<button class="btn-success" style="padding:0.3rem 0.6rem;font-size:0.78rem" onclick="updateStatus('${c.id}','inprogress')">▶ Start</button>`:''}
            ${c.status==='inprogress'?`<button class="btn-success" style="padding:0.3rem 0.6rem;font-size:0.78rem" onclick="promptResolve('${c.id}')">✅</button><button class="btn-danger" style="padding:0.3rem 0.6rem;font-size:0.78rem" onclick="promptReject('${c.id}')">❌</button>`:''}
          </div>
        </td>
      </tr>`).join('')
    : `<tr><td colspan="6"><div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No complaints found</p></div></td></tr>`;

  el.innerHTML = `
    <div class="section-head"><h2>All Complaints <span style="color:var(--text3);font-size:0.85rem;font-weight:400">(${all.length})</span></h2></div>
    <div class="filter-bar">
      ${filterBtns}
      <div class="search-input-wrap"><span class="si-icon"><i class="fa-solid fa-search"></i></span><input type="text" placeholder="Search by title, student, room..." value="${searchQuery}" oninput="setSearch(this.value,'manage')"/></div>
    </div>
    <div class="table-wrap" style="overflow-x:auto">
      <table class="data-table">
        <thead><tr><th>Complaint</th><th>Student</th><th>Priority</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

// ══════════════════════════════════════════════
// ─── WARDEN PANEL ─────────────────────────────
// ══════════════════════════════════════════════
function renderWarden() {
  const el = document.getElementById('view-warden');
  const all = getComplaints();
  const statusFilters = ['all', 'pending', 'inprogress', 'resolved', 'rejected'];

  const filtered = all.filter(c => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchSearch = !searchQuery || c.title.toLowerCase().includes(searchQuery) || c.studentName.toLowerCase().includes(searchQuery);
    return matchStatus && matchSearch;
  }).sort((a, b) => {
    const pr = { urgent: 0, normal: 1, low: 2 };
    if (pr[a.priority] !== pr[b.priority]) return pr[a.priority] - pr[b.priority];
    return b.createdAt - a.createdAt;
  });

  const filterBtns = statusFilters.map(s => `<button class="filter-btn ${filterStatus===s?'active':''}" onclick="setFilter('${s}','warden')">${s==='all'?'All':s.charAt(0).toUpperCase()+s.slice(1)}</button>`).join('');
  const cards = filtered.length
    ? filtered.map(c => complaintCard(c, 'warden')).join('')
    : `<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No complaints found</p></div>`;

  el.innerHTML = `
    <div class="section-head"><h2>${currentUser.role === 'admin' ? 'Warden Panel' : 'Manage Complaints'}</h2></div>
    <div class="filter-bar">
      ${filterBtns}
      <div class="search-input-wrap"><span class="si-icon"><i class="fa-solid fa-search"></i></span><input type="text" placeholder="Search complaints..." value="${searchQuery}" oninput="setSearch(this.value,'warden')"/></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:1rem">${cards}</div>`;
}

function updateStatus(id, newStatus, remarks = '') {
  const complaints = getComplaints();
  const c = complaints.find(x => x.id === id);
  if (!c) return;
  c.status = newStatus;
  c.updatedAt = Date.now();
  c.assignedTo = currentUser.name;
  if (remarks) c.remarks = remarks;
  const actionMap = { inprogress: 'Marked In Progress', resolved: 'Resolved', rejected: 'Rejected' };
  c.history.push({ action: actionMap[newStatus] || newStatus, by: currentUser.name, time: Date.now() });
  saveComplaints(complaints);
  buildNotifications();
  showToast(`Status updated to ${newStatus}.`, 'success');
  closeModal();
  renderView(currentView);
}

function promptResolve(id) {
  openModal('Resolve Complaint', `
    <div style="display:flex;flex-direction:column;gap:1rem">
      <p style="color:var(--text2);font-size:0.9rem">Add a remark before resolving this complaint.</p>
      <div class="form-group"><label>Remarks (optional)</label><textarea id="resolve-remark" placeholder="Describe what was done..." rows="3"></textarea></div>
      <div style="display:flex;gap:0.5rem;justify-content:flex-end">
        <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn-success" onclick="updateStatus('${id}','resolved',document.getElementById('resolve-remark').value)">✅ Mark Resolved</button>
      </div>
    </div>`);
}

function promptReject(id) {
  openModal('Reject Complaint', `
    <div style="display:flex;flex-direction:column;gap:1rem">
      <p style="color:var(--text2);font-size:0.9rem">Please provide a reason for rejection.</p>
      <div class="form-group"><label>Reason *</label><textarea id="reject-remark" placeholder="Reason for rejection..." rows="3"></textarea></div>
      <div style="display:flex;gap:0.5rem;justify-content:flex-end">
        <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn-danger" onclick="doReject('${id}')">❌ Reject</button>
      </div>
    </div>`);
}

function doReject(id) {
  const remark = document.getElementById('reject-remark').value.trim();
  if (!remark) { showToast('Please provide a reason.', 'error'); return; }
  updateStatus(id, 'rejected', remark);
}

// ══════════════════════════════════════════════
// ─── ANALYTICS VIEW ───────────────────────────
// ══════════════════════════════════════════════
function renderAnalytics() {
  const el = document.getElementById('view-analytics');
  const all = getComplaints();
  const total = all.length;
  const resolved = all.filter(c => c.status === 'resolved').length;
  const pending = all.filter(c => c.status === 'pending').length;
  const inprogress = all.filter(c => c.status === 'inprogress').length;
  const rejected = all.filter(c => c.status === 'rejected').length;
  const urgent = all.filter(c => c.priority === 'urgent').length;
  const resRate = total ? Math.round((resolved / total) * 100) : 0;

  // Category breakdown
  const catCount = {};
  all.forEach(c => { catCount[c.category] = (catCount[c.category] || 0) + 1; });
  const catSorted = Object.entries(catCount).sort((a, b) => b[1] - a[1]);
  const maxCat = catSorted[0]?.[1] || 1;
  const catColors = ['#f5a623','#e8528a','#4fc3f7','#4caf82','#9b6ef3','#f5c542','#e05c6a','#80cbc4'];
  const catBars = catSorted.map(([name, val], i) => `
    <div class="chart-bar-row">
      <div class="chart-bar-label">${name}</div>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.round((val/maxCat)*100)}%;background:${catColors[i%catColors.length]}"></div></div>
      <div class="chart-bar-val">${val}</div>
    </div>`).join('');

  // Donut
  const donutData = [
    { label: 'Resolved', val: resolved, color: '#4caf82' },
    { label: 'In Progress', val: inprogress, color: '#4fc3f7' },
    { label: 'Pending', val: pending, color: '#f5c542' },
    { label: 'Rejected', val: rejected, color: '#e05c6a' },
  ];
  const donutLegend = donutData.map(d => `<div class="donut-leg-item"><div class="donut-dot" style="background:${d.color}"></div><span style="color:var(--text2)">${d.label}</span><strong style="margin-left:auto;padding-left:1rem">${d.val}</strong></div>`).join('');

  // SVG Donut
  let offset = 0;
  const r = 54, cx = 70, cy = 70, circ = 2 * Math.PI * r;
  const paths = donutData.map(d => {
    const pct = total ? d.val / total : 0;
    const dash = pct * circ;
    const gap = circ - dash;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${d.color}" stroke-width="14" stroke-dasharray="${dash.toFixed(1)} ${gap.toFixed(1)}" stroke-dashoffset="${(-offset * circ).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`;
    offset += pct;
    return el;
  }).join('');

  // Priority breakdown
  const pData = [
    { label: 'Urgent', val: all.filter(c=>c.priority==='urgent').length, color: '#e05c6a' },
    { label: 'Normal', val: all.filter(c=>c.priority==='normal').length, color: '#9b6ef3' },
    { label: 'Low', val: all.filter(c=>c.priority==='low').length, color: '#8891a8' },
  ];
  const maxP = Math.max(...pData.map(d=>d.val), 1);
  const priorityBars = pData.map(d => `
    <div class="chart-bar-row">
      <div class="chart-bar-label">${d.label}</div>
      <div class="chart-bar-track"><div class="chart-bar-fill" style="width:${Math.round((d.val/maxP)*100)}%;background:${d.color}"></div></div>
      <div class="chart-bar-val">${d.val}</div>
    </div>`).join('');

  el.innerHTML = `
    <div class="section-head" style="margin-bottom:1.5rem"><h2>Analytics & Reports</h2></div>
    <div class="stats-grid" style="margin-bottom:1.5rem">
      <div class="stat-card sc-orange"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-ticket"></i></div><div class="sc-value">${total}</div><div class="sc-label">Total Complaints</div></div>
      <div class="stat-card sc-green"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-percent"></i></div><div class="sc-value">${resRate}%</div><div class="sc-label">Resolution Rate</div></div>
      <div class="stat-card sc-red"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-fire"></i></div><div class="sc-value">${urgent}</div><div class="sc-label">Urgent Cases</div></div>
      <div class="stat-card sc-blue"><div class="sc-glow"></div><div class="sc-icon"><i class="fa-solid fa-hourglass"></i></div><div class="sc-value">${pending}</div><div class="sc-label">Awaiting Action</div></div>
    </div>
    <div class="grid-2" style="gap:1.25rem;margin-bottom:1.25rem">
      <div class="card">
        <h3 style="font-size:0.95rem;margin-bottom:1.25rem">Status Distribution</h3>
        <div class="donut-wrap">
          <svg viewBox="0 0 140 140" width="140" height="140" style="flex-shrink:0">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--bg3)" stroke-width="14"/>
            ${paths}
            <text x="${cx}" y="${cy-4}" text-anchor="middle" fill="var(--text)" font-size="14" font-family="Syne" font-weight="800">${resRate}%</text>
            <text x="${cx}" y="${cy+12}" text-anchor="middle" fill="var(--text3)" font-size="8">Resolved</text>
          </svg>
          <div class="donut-legend" style="flex:1">${donutLegend}</div>
        </div>
      </div>
      <div class="card">
        <h3 style="font-size:0.95rem;margin-bottom:1.25rem">Priority Breakdown</h3>
        <div class="chart-bar-wrap">${priorityBars}</div>
      </div>
    </div>
    <div class="card">
      <h3 style="font-size:0.95rem;margin-bottom:1.25rem">Complaints by Category</h3>
      <div class="chart-bar-wrap">${catBars || '<p style="color:var(--text3)">No data</p>'}</div>
    </div>`;
}
