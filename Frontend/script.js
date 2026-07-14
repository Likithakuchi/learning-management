// Likitha Academy - Learning Management System (LMS) Main Script
const API_BASE_URL = 'http://127.0.0.1:8000';
const ACADEMY_NAME = 'Likitha Academy';

// Role-based access: admin email identifies admin role
const ADMIN_EMAIL = 'admin@likithaacademy.com';

// Course image mapping
const COURSE_IMAGES = {
    'python full stack':          'images/course_python.png',
    'advanced machine learning':  'images/course_ml.png',
    'react web applications':     'images/course_react.png',
    'ui/ux & web design':         'images/course_webdesign.png',
    'database design & sql':      'images/course_database.png',
    'cloud computing & devops':   'images/course_cloud.png',
    'data analysis with pandas':  'images/course_ml.png',
    'django rest api development':'images/course_python.png',
};

function getCourseImage(courseName) {
    const key = (courseName || '').toLowerCase();
    for (const [pattern, img] of Object.entries(COURSE_IMAGES)) {
        if (key.includes(pattern.split(' ')[0]) || key === pattern) return img;
    }
    return 'images/course_python.png'; // fallback
}

// --- UTILITIES & TOAST SYSTEM ---

function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span style="font-weight:600;">${type.toUpperCase()}:</span>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// --- SESSION & ROLE MANAGEMENT ---

function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

function isAdmin(user) {
    return user && (user.role === 'admin' || user.email === ADMIN_EMAIL);
}

function checkAuthentication() {
    const user = getCurrentUser();
    const publicPages = ['index.html', 'login.html', 'register.html'];
    const adminOnlyPages = ['admin.html'];
    const studentPages = ['enrollments.html', 'assignments.html', 'dashboard.html'];
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    // Block unauthenticated users from protected pages
    if (!user && (studentPages.includes(currentPage) || adminOnlyPages.includes(currentPage))) {
        showToast('Please login to access this page.', 'error');
        setTimeout(() => { window.location.href = 'login.html'; }, 1000);
        return;
    }

    // Block non-admins from admin page
    if (user && adminOnlyPages.includes(currentPage) && !isAdmin(user)) {
        showToast('Access denied. Admin privileges required.', 'error');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1500);
        return;
    }

    // Block admins from student-only pages
    if (user && isAdmin(user) && studentPages.includes(currentPage)) {
        showToast('Redirecting to Admin Dashboard...', 'info');
        setTimeout(() => { window.location.href = 'admin.html'; }, 800);
        return;
    }
}

// --- NAVBAR ---

function setupNavbar() {
    const user = getCurrentUser();
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) return;

    let navHtml = `
        <li class="nav-item"><a href="index.html">Home</a></li>
        <li class="nav-item"><a href="courses.html">Courses</a></li>
    `;

    if (user) {
        if (isAdmin(user)) {
            // Admin nav
            navHtml += `
                <li class="nav-item"><a href="admin.html">
                    <span style="background:rgba(99,102,241,0.2); color:var(--primary); padding:2px 8px; border-radius:6px; font-size:0.8rem; margin-right:6px;">ADMIN</span>
                    Dashboard
                </a></li>
                <li class="nav-item"><span style="color:var(--primary); font-weight:600; padding:0.5rem 0.8rem;">Hi, ${user.full_name}</span></li>
                <li class="nav-item"><a href="#" id="logout-btn" class="nav-btn" style="background:var(--danger)">Logout</a></li>
            `;
        } else {
            // Student nav
            navHtml += `
                <li class="nav-item"><a href="enrollments.html">My Enrollments</a></li>
                <li class="nav-item"><a href="assignments.html">Assignments</a></li>
                <li class="nav-item"><a href="dashboard.html">Dashboard</a></li>
                <li class="nav-item"><span style="color:var(--primary); font-weight:600; padding:0.5rem 0.8rem;">Hi, ${user.full_name}</span></li>
                <li class="nav-item"><a href="#" id="logout-btn" class="nav-btn" style="background:var(--danger)">Logout</a></li>
            `;
        }
    } else {
        navHtml += `
            <li class="nav-item"><a href="login.html">Login</a></li>
            <li class="nav-item"><a href="register.html" class="nav-btn">Register</a></li>
        `;
    }

    navMenu.innerHTML = navHtml;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            showToast('Logged out successfully!', 'success');
            setTimeout(() => { window.location.href = 'index.html'; }, 1000);
        });
    }

    // Active nav highlight
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navMenu.querySelectorAll('a').forEach(item => {
        if (item.getAttribute('href') === currentPage) {
            item.parentElement.classList.add('active');
        }
    });
}

// --- FETCH HELPER ---
async function apiRequest(endpoint, method = 'GET', data = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    };
    if (data) options.body = JSON.stringify(data);

    try {
        const response = await fetch(url, options);
        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || `HTTP error ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`API Error on ${method} ${endpoint}:`, error);
        showToast(error.message || 'Cannot connect to the backend.', 'error');
        throw error;
    }
}

// --- ROUTER ---

document.addEventListener('DOMContentLoaded', () => {
    checkAuthentication();
    setupNavbar();

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    if (currentPage === 'index.html')           loadFeaturedCourses();
    else if (currentPage === 'courses.html')    loadCoursesCatalog();
    else if (currentPage === 'enrollments.html')loadStudentEnrollments();
    else if (currentPage === 'assignments.html')loadStudentAssignments();
    else if (currentPage === 'dashboard.html')  loadStudentDashboard();
    else if (currentPage === 'admin.html')      initAdminDashboard();
    else if (currentPage === 'login.html')      initLogin();
    else if (currentPage === 'register.html')   initRegister();
});

// ===== PAGE: HOME =====
async function loadFeaturedCourses() {
    const container = document.getElementById('featured-courses-grid');
    if (!container) return;
    try {
        const courses = await apiRequest('/courses/');
        container.innerHTML = '';
        courses.slice(0, 3).forEach(c => {
            const img = getCourseImage(c.course_name);
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="course-card-img" style="background-image:url('${img}')"></div>
                <div class="course-card-body">
                    <span class="card-tag tag-${c.level.toLowerCase()}">${c.level}</span>
                    <h3 class="card-title">${c.course_name}</h3>
                    <div class="card-meta">
                        <div class="card-meta-item"><i class="fa fa-user"></i> ${c.instructor_name}</div>
                        <div class="card-meta-item"><i class="fa fa-tag"></i> ${c.category}</div>
                        <div class="card-meta-item"><i class="fa fa-clock"></i> ${c.duration}</div>
                    </div>
                    <div class="card-footer">
                        <span class="card-price">₹${Number(c.price).toLocaleString('en-IN')}</span>
                        <a href="courses.html" class="btn btn-primary" style="padding:0.45rem 1rem; font-size:0.85rem;">Learn More</a>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch { container.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--danger)">Error loading courses.</div>'; }
}

// ===== PAGE: LOGIN =====
function initLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            const students = await apiRequest('/students/');
            const match = students.find(s => s.email === email && s.password === password);
            if (match) {
                const role = match.email === ADMIN_EMAIL ? 'admin' : 'student';
                localStorage.setItem('currentUser', JSON.stringify({
                    student_id: match.student_id,
                    full_name: match.full_name,
                    email: match.email,
                    role
                }));
                showToast(`Welcome back, ${match.full_name}! (${role === 'admin' ? '🔐 Admin' : '🎓 Student'})`, 'success');
                setTimeout(() => {
                    window.location.href = role === 'admin' ? 'admin.html' : 'dashboard.html';
                }, 1000);
            } else {
                showToast('Invalid email or password.', 'error');
            }
        } catch { showToast('Login failed. Is the backend running?', 'error'); }
    });
}

// ===== PAGE: REGISTER =====
function initRegister() {
    const form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            full_name: document.getElementById('full_name').value.trim(),
            email:     document.getElementById('email').value.trim(),
            phone:     document.getElementById('phone').value.trim(),
            qualification: document.getElementById('qualification').value.trim(),
            password:  document.getElementById('password').value,
        };
        try {
            await apiRequest('/students/add/', 'POST', payload);
            showToast('Account created! Please login.', 'success');
            setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        } catch {}
    });
}

// ===== PAGE: COURSES CATALOG =====
async function loadCoursesCatalog() {
    const container = document.getElementById('courses-grid');
    if (!container) return;
    try {
        const courses = await apiRequest('/courses/');
        const user = getCurrentUser();
        let enrollments = [];
        if (user && !isAdmin(user)) {
            const all = await apiRequest('/enrollments/');
            enrollments = all.filter(e => e.student_name === user.full_name);
        }

        container.innerHTML = '';
        if (!courses.length) {
            container.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--text-muted)">No courses available.</div>';
            return;
        }

        courses.forEach(c => {
            const img = getCourseImage(c.course_name);
            const isEnrolled = enrollments.some(e => e.course_name === c.course_name && e.course_status !== 'Cancelled');
            const enrollBtn = user && !isAdmin(user)
                ? (isEnrolled
                    ? `<span class="status-badge badge-active" style="padding:0.45rem 1rem;">Enrolled</span>`
                    : `<button class="btn btn-primary enroll-btn" data-course-name="${c.course_name}" style="padding:0.45rem 1.1rem;">Enroll</button>`)
                : (user && isAdmin(user)
                    ? `<span class="status-badge badge-active" style="padding:0.45rem 1rem; background:rgba(168,85,247,0.15);color:var(--secondary)">Admin View</span>`
                    : `<a href="login.html" class="btn btn-secondary" style="padding:0.45rem 1rem;font-size:0.85rem;">Login to Enroll</a>`);

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="course-card-img" style="background-image:url('${img}')"></div>
                <div class="course-card-body">
                    <span class="card-tag tag-${c.level.toLowerCase()}">${c.level}</span>
                    <h3 class="card-title">${c.course_name}</h3>
                    <div class="card-meta">
                        <div class="card-meta-item"><i class="fa fa-user"></i> ${c.instructor_name}</div>
                        <div class="card-meta-item"><i class="fa fa-tag"></i> ${c.category}</div>
                        <div class="card-meta-item"><i class="fa fa-clock"></i> ${c.duration}</div>
                    </div>
                    <div class="card-footer">
                        <span class="card-price">₹${Number(c.price).toLocaleString('en-IN')}</span>
                        ${enrollBtn}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });

        container.querySelectorAll('.enroll-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const courseName = e.target.getAttribute('data-course-name');
                await enrollStudentInCourse(user.full_name, courseName);
            });
        });
    } catch { container.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--danger)">Error loading catalog.</div>'; }
}

async function enrollStudentInCourse(studentName, courseName) {
    const today = new Date().toISOString().split('T')[0];
    try {
        await apiRequest('/enrollments/add/', 'POST', {
            student_name: studentName,
            course_name: courseName,
            enrollment_date: today,
            payment_status: 'Paid',
            course_status: 'Active'
        });
        showToast(`Enrolled in "${courseName}"!`, 'success');
        loadCoursesCatalog();
    } catch {}
}

// ===== PAGE: ENROLLMENTS =====
async function loadStudentEnrollments() {
    const tableBody = document.getElementById('enrollments-table-body');
    if (!tableBody) return;
    const user = getCurrentUser();
    if (!user) return;
    try {
        const enrollments = await apiRequest('/enrollments/');
        const mine = enrollments.filter(e => e.student_name === user.full_name);
        tableBody.innerHTML = '';
        if (!mine.length) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">No enrollments found. Browse <a href="courses.html" style="color:var(--primary)">Courses</a> to get started!</td></tr>';
            return;
        }
        mine.forEach(e => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${e.course_name}</strong></td>
                <td>${e.enrollment_date}</td>
                <td><span class="status-badge badge-${e.payment_status.toLowerCase()}">${e.payment_status}</span></td>
                <td><span class="status-badge badge-${e.course_status.toLowerCase()}">${e.course_status}</span></td>
                <td>${e.course_status === 'Active'
                    ? `<button class="btn btn-secondary complete-course-btn" data-id="${e.enrollment_id}" data-name="${e.course_name}" style="padding:0.25rem 0.6rem;font-size:0.8rem;">Mark Complete</button>`
                    : '—'}</td>
            `;
            tableBody.appendChild(tr);
        });
        tableBody.querySelectorAll('.complete-course-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const name = btn.getAttribute('data-name');
                await apiRequest(`/enrollments/update/${id}/`, 'PUT', { course_status: 'Completed' });
                showToast(`Completed "${name}"! 🎉`, 'success');
                loadStudentEnrollments();
            });
        });
    } catch {}
}

// ===== PAGE: ASSIGNMENTS =====
async function loadStudentAssignments() {
    const tableBody = document.getElementById('assignments-table-body');
    if (!tableBody) return;
    const user = getCurrentUser();
    if (!user) return;
    try {
        const enrollments = await apiRequest('/enrollments/');
        const studentCourses = enrollments
            .filter(e => e.student_name === user.full_name && e.course_status !== 'Cancelled')
            .map(e => e.course_name);

        const assignments = await apiRequest('/assignments/');
        let mine = assignments.filter(a => a.student_name === user.full_name);

        if (!mine.length && studentCourses.length) {
            const newA = {
                course_name: studentCourses[0],
                student_name: user.full_name,
                assignment_title: `${studentCourses[0]} — Midterm Project`,
                submission_date: new Date(Date.now() + 7 * 864e5).toISOString().split('T')[0],
                marks: 0, status: 'Pending'
            };
            const created = await apiRequest('/assignments/add/', 'POST', newA);
            mine.push(created);
        }

        tableBody.innerHTML = '';
        if (!mine.length) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No assignments yet. Enroll in a course first.</td></tr>';
            return;
        }
        mine.forEach(a => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${a.assignment_title}</strong></td>
                <td>${a.course_name}</td>
                <td>${a.submission_date}</td>
                <td><span class="status-badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
                <td><strong>${a.status === 'Evaluated' ? `${a.marks}/100` : '—'}</strong></td>
                <td>${a.status === 'Pending'
                    ? `<button class="btn btn-primary submit-btn" data-id="${a.assignment_id}" data-title="${a.assignment_title}" style="padding:0.25rem 0.6rem;font-size:0.8rem;">Submit</button>`
                    : '—'}</td>
            `;
            tableBody.appendChild(tr);
        });
        tableBody.querySelectorAll('.submit-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const title = btn.getAttribute('data-title');
                await apiRequest(`/assignments/update/${id}/`, 'PUT', {
                    status: 'Submitted',
                    submission_date: new Date().toISOString().split('T')[0]
                });
                showToast(`"${title}" submitted!`, 'success');
                loadStudentAssignments();
            });
        });
    } catch {}
}

// ===== PAGE: STUDENT DASHBOARD =====
async function loadStudentDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    const elTotal      = document.getElementById('total-courses');
    const elActive     = document.getElementById('active-courses');
    const elCompleted  = document.getElementById('completed-courses');
    const elAssign     = document.getElementById('assignments-status');
    const elFill       = document.getElementById('progress-fill');
    const elText       = document.getElementById('progress-text');
    const elRecent     = document.getElementById('recent-enrollments');

    try {
        const enrollments = await apiRequest('/enrollments/');
        const mine = enrollments.filter(e => e.student_name === user.full_name);
        const total     = mine.length;
        const active    = mine.filter(e => e.course_status === 'Active').length;
        const completed = mine.filter(e => e.course_status === 'Completed').length;

        const assignments = await apiRequest('/assignments/');
        const myAssign = assignments.filter(a => a.student_name === user.full_name);
        const done = myAssign.filter(a => a.status !== 'Pending').length;

        if (elTotal)    elTotal.textContent    = total;
        if (elActive)   elActive.textContent   = active;
        if (elCompleted)elCompleted.textContent = completed;
        if (elAssign)   elAssign.textContent   = `${done}/${myAssign.length} Done`;

        const totalItems = total + myAssign.length;
        const pct = totalItems > 0 ? Math.round(((completed + done) / totalItems) * 100) : 0;
        if (elFill) elFill.style.width = `${pct}%`;
        if (elText) elText.textContent = `${pct}% Completed`;

        if (elRecent) {
            elRecent.innerHTML = '';
            if (!mine.length) {
                elRecent.innerHTML = '<li style="color:var(--text-muted);padding:0.8rem 0">No activity yet. Explore <a href="courses.html" style="color:var(--primary)">Courses</a>!</li>';
                return;
            }
            [...mine].reverse().slice(0, 4).forEach(e => {
                const li = document.createElement('li');
                li.style.cssText = 'padding:0.8rem 0; border-bottom:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center;';
                li.innerHTML = `<span>Enrolled in <strong>${e.course_name}</strong></span>
                    <span class="status-badge badge-${e.course_status.toLowerCase()}" style="font-size:0.75rem;">${e.course_status}</span>`;
                elRecent.appendChild(li);
            });
        }
    } catch {}
}

// ===== PAGE: ADMIN DASHBOARD =====

let currentAdminTab = 'students';
let adminDataList = [];

function initAdminDashboard() {
    document.querySelectorAll('.admin-nav-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentAdminTab = item.getAttribute('data-tab');
            loadAdminData();
        });
    });

    document.getElementById('admin-add-btn')?.addEventListener('click', () => openAdminModal(null));
    document.getElementById('admin-modal-form')?.addEventListener('submit', handleAdminFormSubmit);
    document.getElementById('admin-search')?.addEventListener('input', e => filterAdminTable(e.target.value.toLowerCase()));

    loadAdminData();
}

async function loadAdminData() {
    const thEl     = document.getElementById('admin-table-header');
    const tbEl     = document.getElementById('admin-table-body');
    const titleEl  = document.getElementById('admin-tab-title');
    const btnText  = document.getElementById('admin-add-btn-text');
    if (!thEl || !tbEl) return;

    tbEl.innerHTML = '<tr><td colspan="10" style="text-align:center">Loading...</td></tr>';
    const search = document.getElementById('admin-search');
    if (search) search.value = '';

    titleEl.textContent = currentAdminTab.charAt(0).toUpperCase() + currentAdminTab.slice(1);
    btnText.textContent = `Add ${currentAdminTab.slice(0, -1)}`;

    try {
        adminDataList = await apiRequest(`/${currentAdminTab}/`);
        renderAdminTable(adminDataList);
    } catch {
        tbEl.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--danger)">Error loading data.</td></tr>';
    }
}

function getPK(item) {
    return item.student_id ?? item.instructor_id ?? item.course_id ?? item.enrollment_id ?? item.assignment_id;
}

function renderAdminTable(data) {
    const thEl = document.getElementById('admin-table-header');
    const tbEl = document.getElementById('admin-table-body');
    tbEl.innerHTML = '';

    if (!data.length) {
        tbEl.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--text-muted)">No records found.</td></tr>';
        return;
    }

    const actionCells = (id) => `
        <button class="btn btn-secondary edit-row-btn" data-id="${id}" style="padding:0.25rem 0.6rem;font-size:0.8rem;margin-right:0.4rem;">Edit</button>
        <button class="btn btn-secondary delete-row-btn" data-id="${id}" style="padding:0.25rem 0.6rem;font-size:0.8rem;background:rgba(239,68,68,0.12);color:var(--danger);border-color:rgba(239,68,68,0.25);">Delete</button>
    `;

    if (currentAdminTab === 'students') {
        thEl.innerHTML = '<th>ID</th><th>Full Name</th><th>Email</th><th>Phone</th><th>Qualification</th><th>Role</th><th>Actions</th>';
        data.forEach(d => {
            const role = d.email === ADMIN_EMAIL ? '<span class="status-badge badge-active" style="background:rgba(168,85,247,0.15);color:var(--secondary)">Admin</span>' : '<span class="status-badge badge-submitted">Student</span>';
            tbEl.insertAdjacentHTML('beforeend', `<tr><td>${d.student_id}</td><td><strong>${d.full_name}</strong></td><td>${d.email}</td><td>${d.phone}</td><td>${d.qualification}</td><td>${role}</td><td>${actionCells(d.student_id)}</td></tr>`);
        });
    } else if (currentAdminTab === 'instructors') {
        thEl.innerHTML = '<th>ID</th><th>Name</th><th>Specialization</th><th>Experience</th><th>Email</th><th>Phone</th><th>Actions</th>';
        data.forEach(d => {
            tbEl.insertAdjacentHTML('beforeend', `<tr><td>${d.instructor_id}</td><td><strong>${d.instructor_name}</strong></td><td>${d.specialization}</td><td>${d.experience} yrs</td><td>${d.email}</td><td>${d.phone}</td><td>${actionCells(d.instructor_id)}</td></tr>`);
        });
    } else if (currentAdminTab === 'courses') {
        thEl.innerHTML = '<th>ID</th><th>Course</th><th>Instructor</th><th>Category</th><th>Duration</th><th>Price</th><th>Level</th><th>Actions</th>';
        data.forEach(d => {
            const img = getCourseImage(d.course_name);
            tbEl.insertAdjacentHTML('beforeend', `<tr>
                <td>${d.course_id}</td>
                <td><div style="display:flex;align-items:center;gap:0.8rem;"><img src="${img}" style="width:42px;height:28px;object-fit:cover;border-radius:4px;"><strong>${d.course_name}</strong></div></td>
                <td>${d.instructor_name}</td><td>${d.category}</td><td>${d.duration}</td>
                <td>₹${Number(d.price).toLocaleString('en-IN')}</td>
                <td><span class="status-badge tag-${d.level.toLowerCase()}">${d.level}</span></td>
                <td>${actionCells(d.course_id)}</td>
            </tr>`);
        });
    } else if (currentAdminTab === 'enrollments') {
        thEl.innerHTML = '<th>ID</th><th>Student</th><th>Course</th><th>Date</th><th>Payment</th><th>Status</th><th>Actions</th>';
        data.forEach(d => {
            tbEl.insertAdjacentHTML('beforeend', `<tr><td>${d.enrollment_id}</td><td><strong>${d.student_name}</strong></td><td>${d.course_name}</td><td>${d.enrollment_date}</td>
                <td><span class="status-badge badge-${d.payment_status.toLowerCase()}">${d.payment_status}</span></td>
                <td><span class="status-badge badge-${d.course_status.toLowerCase()}">${d.course_status}</span></td>
                <td>${actionCells(d.enrollment_id)}</td></tr>`);
        });
    } else if (currentAdminTab === 'assignments') {
        thEl.innerHTML = '<th>ID</th><th>Title</th><th>Course</th><th>Student</th><th>Date</th><th>Marks</th><th>Status</th><th>Actions</th>';
        data.forEach(d => {
            tbEl.insertAdjacentHTML('beforeend', `<tr><td>${d.assignment_id}</td><td><strong>${d.assignment_title}</strong></td>
                <td>${d.course_name}</td><td>${d.student_name}</td><td>${d.submission_date}</td>
                <td><strong>${d.marks}/100</strong></td>
                <td><span class="status-badge badge-${d.status.toLowerCase()}">${d.status}</span></td>
                <td>${actionCells(d.assignment_id)}</td></tr>`);
        });
    }

    tbEl.querySelectorAll('.edit-row-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.getAttribute('data-id'));
            const record = adminDataList.find(item => getPK(item) === id);
            openAdminModal(record);
        });
    });

    tbEl.querySelectorAll('.delete-row-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-id');
            if (confirm(`Delete record #${id} from ${currentAdminTab}?`)) {
                await apiRequest(`/${currentAdminTab}/delete/${id}/`, 'DELETE');
                showToast('Deleted successfully!', 'success');
                loadAdminData();
            }
        });
    });
}

function filterAdminTable(query) {
    if (!query) { renderAdminTable(adminDataList); return; }
    renderAdminTable(adminDataList.filter(item =>
        Object.values(item).some(v => String(v).toLowerCase().includes(query))
    ));
}

function openAdminModal(record = null) {
    const modal    = document.getElementById('admin-modal');
    const titleEl  = document.getElementById('modal-title');
    const fields   = document.getElementById('modal-form-fields');
    const idField  = document.getElementById('modal-record-id');
    if (!modal) return;

    const pk = record ? getPK(record) : '';
    idField.value = pk;
    titleEl.textContent = record ? `Edit ${currentAdminTab.slice(0, -1)} #${pk}` : `Add New ${currentAdminTab.slice(0, -1)}`;

    const v = (field) => record ? (record[field] ?? '') : '';

    let html = '';
    if (currentAdminTab === 'students') {
        html = `
            <div class="form-group"><label>Student ID (auto if blank)</label>
                <input type="number" id="f-student_id" class="input-control" value="${v('student_id')}" ${record ? 'disabled' : ''}></div>
            <div class="form-group"><label>Full Name</label><input type="text" id="f-full_name" class="input-control" required value="${v('full_name')}"></div>
            <div class="form-group"><label>Email</label><input type="email" id="f-email" class="input-control" required value="${v('email')}"></div>
            <div class="form-group"><label>Phone</label><input type="text" id="f-phone" class="input-control" required value="${v('phone')}"></div>
            <div class="form-group"><label>Qualification</label><input type="text" id="f-qualification" class="input-control" required value="${v('qualification')}"></div>
            <div class="form-group"><label>Password</label><input type="password" id="f-password" class="input-control" required value="${v('password')}"></div>
        `;
    } else if (currentAdminTab === 'instructors') {
        html = `
            <div class="form-group"><label>Instructor ID (auto if blank)</label><input type="number" id="f-instructor_id" class="input-control" value="${v('instructor_id')}" ${record ? 'disabled' : ''}></div>
            <div class="form-group"><label>Instructor Name</label><input type="text" id="f-instructor_name" class="input-control" required value="${v('instructor_name')}"></div>
            <div class="form-group"><label>Specialization</label><input type="text" id="f-specialization" class="input-control" required value="${v('specialization')}"></div>
            <div class="form-group"><label>Experience (years)</label><input type="number" id="f-experience" class="input-control" required value="${v('experience')}"></div>
            <div class="form-group"><label>Email</label><input type="email" id="f-email" class="input-control" required value="${v('email')}"></div>
            <div class="form-group"><label>Phone</label><input type="text" id="f-phone" class="input-control" required value="${v('phone')}"></div>
        `;
    } else if (currentAdminTab === 'courses') {
        const levels = ['Beginner','Intermediate','Advanced'];
        html = `
            <div class="form-group"><label>Course ID (auto if blank)</label><input type="number" id="f-course_id" class="input-control" value="${v('course_id')}" ${record ? 'disabled' : ''}></div>
            <div class="form-group"><label>Course Name</label><input type="text" id="f-course_name" class="input-control" required value="${v('course_name')}"></div>
            <div class="form-group"><label>Instructor Name</label><input type="text" id="f-instructor_name" class="input-control" required value="${v('instructor_name')}"></div>
            <div class="form-group"><label>Category</label><input type="text" id="f-category" class="input-control" required value="${v('category')}"></div>
            <div class="form-group"><label>Duration</label><input type="text" id="f-duration" class="input-control" required placeholder="e.g. 3 Months" value="${v('duration')}"></div>
            <div class="form-group"><label>Price (₹)</label><input type="number" id="f-price" class="input-control" required value="${v('price')}"></div>
            <div class="form-group"><label>Level</label>
                <select id="f-level" class="input-control" style="background:#090a0f">
                    ${levels.map(l => `<option value="${l}" ${v('level') === l ? 'selected' : ''}>${l}</option>`).join('')}
                </select></div>
        `;
    } else if (currentAdminTab === 'enrollments') {
        html = `
            <div class="form-group"><label>Enrollment ID (auto if blank)</label><input type="number" id="f-enrollment_id" class="input-control" value="${v('enrollment_id')}" ${record ? 'disabled' : ''}></div>
            <div class="form-group"><label>Student Name</label><input type="text" id="f-student_name" class="input-control" required value="${v('student_name')}"></div>
            <div class="form-group"><label>Course Name</label><input type="text" id="f-course_name" class="input-control" required value="${v('course_name')}"></div>
            <div class="form-group"><label>Enrollment Date</label><input type="date" id="f-enrollment_date" class="input-control" required value="${v('enrollment_date')}"></div>
            <div class="form-group"><label>Payment Status</label>
                <select id="f-payment_status" class="input-control" style="background:#090a0f">
                    ${['Paid','Pending'].map(s => `<option value="${s}" ${v('payment_status')===s?'selected':''}>${s}</option>`).join('')}
                </select></div>
            <div class="form-group"><label>Course Status</label>
                <select id="f-course_status" class="input-control" style="background:#090a0f">
                    ${['Active','Completed','Cancelled'].map(s => `<option value="${s}" ${v('course_status')===s?'selected':''}>${s}</option>`).join('')}
                </select></div>
        `;
    } else if (currentAdminTab === 'assignments') {
        html = `
            <div class="form-group"><label>Assignment ID (auto if blank)</label><input type="number" id="f-assignment_id" class="input-control" value="${v('assignment_id')}" ${record ? 'disabled' : ''}></div>
            <div class="form-group"><label>Course Name</label><input type="text" id="f-course_name" class="input-control" required value="${v('course_name')}"></div>
            <div class="form-group"><label>Student Name</label><input type="text" id="f-student_name" class="input-control" required value="${v('student_name')}"></div>
            <div class="form-group"><label>Assignment Title</label><input type="text" id="f-assignment_title" class="input-control" required value="${v('assignment_title')}"></div>
            <div class="form-group"><label>Submission Date</label><input type="date" id="f-submission_date" class="input-control" required value="${v('submission_date')}"></div>
            <div class="form-group"><label>Marks (0-100)</label><input type="number" id="f-marks" class="input-control" min="0" max="100" required value="${v('marks') || 0}"></div>
            <div class="form-group"><label>Status</label>
                <select id="f-status" class="input-control" style="background:#090a0f">
                    ${['Pending','Submitted','Evaluated'].map(s => `<option value="${s}" ${v('status')===s?'selected':''}>${s}</option>`).join('')}
                </select></div>
        `;
    }

    fields.innerHTML = html;
    modal.classList.add('active');

    modal.querySelector('.modal-close').onclick = () => modal.classList.remove('active');
}

async function handleAdminFormSubmit(e) {
    e.preventDefault();
    const pk = document.getElementById('modal-record-id').value;
    const isEdit = !!pk;
    const payload = {};

    document.getElementById('modal-form-fields').querySelectorAll('input:not(:disabled), select').forEach(input => {
        const key = input.id.replace('f-', '');
        let val = input.value;
        if (input.type === 'number') val = parseInt(val) || 0;
        if (!isEdit && key.endsWith('_id') && !val) return;
        payload[key] = val;
    });

    try {
        await apiRequest(
            isEdit ? `/${currentAdminTab}/update/${pk}/` : `/${currentAdminTab}/add/`,
            isEdit ? 'PUT' : 'POST',
            payload
        );
        showToast(isEdit ? 'Record updated!' : 'Record created!', 'success');
        document.getElementById('admin-modal').classList.remove('active');
        loadAdminData();
    } catch {}
}
