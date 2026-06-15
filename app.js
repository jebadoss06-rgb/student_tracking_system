const state = { students: [], attendance: [], grades: [] };

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function formatDate(iso) {

  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function getStudentById(id) {
  return state.students.find(s => s.id === id);
}

function seedMockData() {
  state.students = [
    { id: uid("stu"), name: "Alex Johnson", email: "alex@example.com", group: "10-A" },
    { id: uid("stu"), name: "Maria Fernandez", email: "maria@example.com", group: "10-B" },
    { id: uid("stu"), name: "Priya Rao", email: "priya@example.com", group: "9-A" }
  ];

  const [s1, s2, s3] = state.students;
  const today = new Date();
  const pad = n => String(n).padStart(2, "0");
  const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

  const d1 = new Date(today);
  d1.setDate(today.getDate() - 6);
  const d2 = new Date(today);
  d2.setDate(today.getDate() - 3);
  const d3 = new Date(today);
  d3.setDate(today.getDate() - 1);

  
  state.attendance = [
    { id: uid("att"), date: toISO(d1), studentId: s1.id, status: "Present", ts: Date.now() - 6000 },
    { id: uid("att"), date: toISO(d1), studentId: s2.id, status: "Late", ts: Date.now() - 5000 },
    { id: uid("att"), date: toISO(d1), studentId: s3.id, status: "Absent", ts: Date.now() - 4500 },

    { id: uid("att"), date: toISO(d2), studentId: s1.id, status: "Present", ts: Date.now() - 3000 },
    { id: uid("att"), date: toISO(d2), studentId: s2.id, status: "Present", ts: Date.now() - 2500 },
    { id: uid("att"), date: toISO(d2), studentId: s3.id, status: "Late", ts: Date.now() - 2400 },

    { id: uid("att"), date: toISO(d3), studentId: s1.id, status: "Present", ts: Date.now() - 1200 },
    { id: uid("att"), date: toISO(d3), studentId: s2.id, status: "Absent", ts: Date.now() - 1100 },
    { id: uid("att"), date: toISO(d3), studentId: s3.id, status: "Present", ts: Date.now() - 1000 }
  ];

  state.grades = [
    { id: uid("gr"), studentId: s1.id, subject: "Math", exam: "Midterm", score: 78, ts: Date.now() - 4000 },
    { id: uid("gr"), studentId: s1.id, subject: "Science", exam: "Unit test", score: 88, ts: Date.now() - 3500 },

    { id: uid("gr"), studentId: s2.id, subject: "Math", exam: "Midterm", score: 92, ts: Date.now() - 3200 },
    { id: uid("gr"), studentId: s2.id, subject: "English", exam: "Final", score: 85, ts: Date.now() - 2800 },

    { id: uid("gr"), studentId: s3.id, subject: "Science", exam: "Midterm", score: 73, ts: Date.now() - 2200 },
    { id: uid("gr"), studentId: s3.id, subject: "Math", exam: "Unit test", score: 79, ts: Date.now() - 2100 }
  ];
}

async function loadFromServer() {
  try {
    const [students, attendance, grades] = await Promise.all([
      api.getStudents(),
      api.getAttendance(),
      api.getGrades(),
    ]);

    // Normalize API responses into the shape current UI expects.
    state.students = (students || []).map(s => ({ id: s.id, name: s.name, email: s.email, group: s.group }));
    state.attendance = (attendance || []).map(a => {
      // Handle both Date objects and ISO strings from API
      let dateStr = a.date;
      if (a.date instanceof Date) {
        dateStr = a.date.toISOString().slice(0, 10);
      } else if (typeof a.date === 'string') {
        dateStr = a.date.includes('T') ? a.date.slice(0, 10) : a.date;
      }
      return {
        id: a.id,
        date: dateStr,
        studentId: a.studentId,
        status: a.status,
        ts: new Date(a.createdAt).getTime(),
      };
    });
    state.grades = (grades || []).map(g => ({
      id: g.id,
      studentId: g.studentId,
      subject: g.subject,
      exam: g.exam,
      score: g.score,
      ts: new Date(g.createdAt).getTime(),
    }));
  } catch (err) {
    console.error('Error loading from server:', err);
    alert(`Error loading data: ${err.message}`);
  }
}


function setActiveView(view) {
  $$(".nav-link").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.view === view);
  });

  $$(".view").forEach(section => {
    section.classList.toggle("is-active", section.dataset.view === view);
  });

  const titleMap = {
    students: "Students",
    attendance: "Attendance",
    grades: "Grades",
    reports: "Reports"
  };

  $("#viewTitle").textContent = titleMap[view] || "";
  $("#viewSubtitle").textContent =
    view === "students" ? "Manage student profiles and records." :
    view === "attendance" ? "Record attendance per student." :
    view === "grades" ? "Update and review scores." :
    "Quick analytics from stored data.";
}

// Avoid manual escaping pitfalls: use DOM.
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

function renderStudentTable() {
  const container = $("#studentTable");
  const q = ($("#studentSearch")?.value || "").trim().toLowerCase();

  let students = [...state.students];
  if (q) {
    students = students.filter(s =>
      (s.name || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q)
    );
  }

  if (students.length === 0) {
    container.innerHTML = `<div style="padding:12px; color:rgba(255,255,255,.7);">No students found.</div>`;
    return;
  }

  const rows = students.map(s => `
      <tr data-student-id="${s.id}" style="cursor:pointer;">
        <td><b>${escapeHtml(s.name)}</b></td>
        <td>${escapeHtml(s.email)}</td>
        <td>${escapeHtml(s.group)}</td>
      </tr>
    `).join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th style="width:35%">Name</th>
          <th style="width:40%">Email</th>
          <th>Class / Department</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  $$(`#studentTable tr`).forEach(tr => {
    tr.addEventListener("click", () => openStudentDetail(tr.dataset.studentId));
  });
}

function openStudentDetail(id) {
  const s = getStudentById(id);
  if (!s) return;

  $("#studentDetail").classList.remove("hidden");

  const form = $("#studentDetailForm");
  form.elements["id"].value = s.id;
  form.elements["name"].value = s.name;
  form.elements["email"].value = s.email;
  form.elements["group"].value = s.group;

  $("#studentDetail").scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function closeStudentDetail() {
  $("#studentDetail").classList.add("hidden");
}

function renderStudentSelectors() {
  const selectors = [
    "#attendanceForm select[name='studentId']",
    "#gradeForm select[name='studentId']"
  ];

  for (const sel of selectors) {
    const el = $(sel);
    if (!el) continue;

    el.innerHTML = state.students.length === 0
      ? ""
      : state.students
        .map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.group)})</option>`)
        .join("");
  }
}

function renderAttendanceTable() {
  const container = $("#attendanceTable");
  if (state.attendance.length === 0) {
    container.innerHTML = `<div style="padding:12px; color:rgba(255,255,255,.7);">No attendance records yet.</div>`;
    return;
  }

  const records = [...state.attendance].sort((a, b) => b.ts - a.ts).slice(0, 50);
  const rows = records.map(r => {
    const s = getStudentById(r.studentId);
    const statusColor = r.status === "Present" ? "rgba(47,229,141,.22)" :
      r.status === "Late" ? "rgba(79,140,255,.22)" :
      "rgba(255,92,122,.22)";

    return `
      <tr>
        <td>${escapeHtml(formatDate(r.date))}</td>
        <td><b>${escapeHtml(s ? s.name : "Unknown")}</b></td>
        <td><span style="display:inline-block;padding:6px 10px;border-radius:999px;background:${statusColor};border:1px solid rgba(255,255,255,.12);">${escapeHtml(r.status)}</span></td>
      </tr>
    `;
  }).join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th style="width:25%">Date</th>
          <th style="width:45%">Student</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderGradesTable() {
  const container = $("#gradesTable");
  const summary = $("#gradesSummary");

  if (state.grades.length === 0) {
    summary.textContent = "No grades recorded yet.";
    container.innerHTML = "";
    return;
  }

  const avg = state.grades.reduce((acc, g) => acc + Number(g.score || 0), 0) / state.grades.length;
  summary.textContent = `Total grade entries: ${state.grades.length} | Average score: ${avg.toFixed(1)}`;

  const rows = [...state.grades]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 50)
    .map(g => {
      const s = getStudentById(g.studentId);
      return `
        <tr>
          <td><b>${escapeHtml(s ? s.name : "Unknown")}</b></td>
          <td>${escapeHtml(g.subject)}</td>
          <td>${escapeHtml(g.exam)}</td>
          <td>${Number(g.score).toFixed(0)}</td>
        </tr>
      `;
    })
    .join("");

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th style="width:35%">Student</th>
          <th>Subject</th>
          <th>Exam</th>
          <th style="width:15%">Score</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderReports() {
  $("#kpiStudents").textContent = String(state.students.length);
  $("#kpiAttendance").textContent = String(state.attendance.length);
  $("#kpiGrades").textContent = String(state.grades.length);

  const byStudent = new Map();
  for (const g of state.grades) {
    const cur = byStudent.get(g.studentId) || { sum: 0, count: 0 };
    cur.sum += Number(g.score || 0);
    cur.count += 1;
    byStudent.set(g.studentId, cur);
  }

  const ranked = [...byStudent.entries()]
    .map(([studentId, agg]) => {
      const s = getStudentById(studentId);
      const avg = agg.count ? agg.sum / agg.count : 0;
      return {
        name: s ? s.name : "Unknown",
        group: s ? s.group : "",
        avg,
        count: agg.count
      };
    })
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  const container = $("#topPerformers");
  if (ranked.length === 0) {
    container.innerHTML = `<div style="padding:12px; color:rgba(255,255,255,.7);">No grades yet.</div>`;
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th style="width:45%">Student</th>
          <th style="width:25%">Avg score</th>
          <th style="width:30%">Entries</th>
        </tr>
      </thead>
      <tbody>
        ${ranked.map(r => `
          <tr>
            <td><b>${escapeHtml(r.name)}</b><div style="color:rgba(255,255,255,.65);font-size:12px;">${escapeHtml(r.group || "")}</div></td>
            <td>${r.avg.toFixed(1)}</td>
            <td>${r.count}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function rerenderAll() {
  renderStudentTable();
  renderStudentSelectors();
  renderAttendanceTable();
  renderGradesTable();
  renderReports();
}

function setupNavigation() {
  $$(".nav-link").forEach(btn => {
    btn.addEventListener("click", () => setActiveView(btn.dataset.view));
  });
}

function setupStudentCRUD() {
  $("#addStudentForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const name = form.elements["name"].value.trim();
    const email = form.elements["email"].value.trim();
    const group = form.elements["group"].value.trim();

    if (!name || !email || !group) return;

    try {
      await api.createStudent({ name, email, group });
      await loadFromServer();
      rerenderAll();
      form.reset();
    } catch (err) {
      alert(`Error adding student: ${err.message}`);
      console.error(err);
    }
  });


  $("#closeStudentDetail").addEventListener("click", closeStudentDetail);

  $("#studentDetailForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const id = form.elements["id"].value;
    const s = getStudentById(id);
    if (!s) return;

    try {
      await api.updateStudent(id, {
        name: form.elements["name"].value.trim(),
        email: form.elements["email"].value.trim(),
        group: form.elements["group"].value.trim(),
      });

      await loadFromServer();
      rerenderAll();
      closeStudentDetail();
    } catch (err) {
      alert(`Error updating student: ${err.message}`);
      console.error(err);
    }
  });


  $("#deleteStudentBtn").addEventListener("click", async () => {
    const form = $("#studentDetailForm");
    const id = form.elements["id"].value;
    const s = getStudentById(id);
    if (!s) return;

    const ok = confirm(`Delete ${s.name}? This removes their attendance and grades in this demo.`);
    if (!ok) return;

    try {
      await api.deleteStudent(id);
      await loadFromServer();
      rerenderAll();
      closeStudentDetail();
    } catch (err) {
      alert(`Error deleting student: ${err.message}`);
      console.error(err);
    }
  });


  $("#studentSearch").addEventListener("input", renderStudentTable);

  $("#exportBtn").addEventListener("click", () => {
    const payload = { students: state.students, attendance: state.attendance, grades: state.grades };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "student-tracking-demo-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

function setupAttendance() {
  $("#attendanceForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const date = form.elements["date"].value;
    const studentId = form.elements["studentId"].value;
    const status = form.elements["status"].value;

    if (!date || !studentId || !status) return;

    try {
      await api.createAttendance({ date, studentId, status });
      await loadFromServer();
      rerenderAll();
      form.reset();

      // Ensure default radio selection is Present after reset.
      const present = form.querySelector("input[name='status'][value='Present']");
      if (present) {
        present.checked = true;
        form.elements["status"].value = "Present";
      }
    } catch (err) {
      alert(`Error recording attendance: ${err.message}`);
      console.error(err);
    }
  });
}


function setupGrades() {
  $("#gradeForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const studentId = form.elements["studentId"].value;
    const subject = form.elements["subject"].value.trim();
    const exam = form.elements["exam"].value.trim();
    const score = Number(form.elements["score"].value);

    if (!studentId || !subject || !exam || Number.isNaN(score)) return;

    try {
      await api.createGrade({ studentId, subject, exam, score });
      await loadFromServer();
      rerenderAll();
      form.reset();
    } catch (err) {
      alert(`Error saving grade: ${err.message}`);
      console.error(err);
    }
  });
}


function setupSeedReset() {
  $("#seedDataBtn").addEventListener("click", async () => {
    const ok = confirm("Reset database with seed data? (This will overwrite Postgres data). ");
    if (!ok) return;

    // No API endpoint for reset; easiest is to re-run prisma seed manually.
    alert('Re-run: `npm run seed` inside prisma-student-tracking folder.');
  });
}

async function init() {
  try {
    setupNavigation();
    setupStudentCRUD();
    setupAttendance();
    setupGrades();
    setupSeedReset();

    await loadFromServer();
    setActiveView("students");
    $("#attendanceForm").elements["date"].value = new Date().toISOString().slice(0, 10);

    rerenderAll();
  } catch (err) {
    console.error('Fatal error during init:', err);
    alert('Failed to initialize app. Check browser console for details.');
  }
}

init();



