import { useState, useMemo } from "react";

// ─── Domain classes ────────────────────────────────────────────────
class Student {
  constructor({ name, rollNo, grade, email, phone, subjects }) {
    this.id       = Date.now() + Math.random();
    this.name     = name.trim();
    this.rollNo   = rollNo.trim().toUpperCase();
    this.grade    = grade;
    this.email    = email.trim();
    this.phone    = phone.trim();
    this.subjects = subjects.trim();
    this.createdAt = new Date();
  }
}

class StudentManagementSystem {
  constructor() { this.students = []; }
  add(data)         { const s = new Student(data); this.students.push(s); return s; }
  remove(id)        { this.students = this.students.filter(s => s.id !== id); }
  update(id, data)  { this.students = this.students.map(s => s.id === id ? { ...s, ...data } : s); }
  search(q)         { const t = q.toLowerCase(); return this.students.filter(s => s.name.toLowerCase().includes(t) || s.rollNo.toLowerCase().includes(t) || s.email.toLowerCase().includes(t)); }
  getAll()          { return [...this.students]; }
  getById(id)       { return this.students.find(s => s.id === id); }
}

const SMS = new StudentManagementSystem();
// Seed some initial data
[
  { name: "Arjun Mehta",   rollNo: "CS001", grade: "A", email: "arjun@demo.com",  phone: "9876543210", subjects: "Math, Physics, CS" },
  { name: "Priya Sharma",  rollNo: "CS002", grade: "B", email: "priya@demo.com",  phone: "9876543211", subjects: "Math, Chemistry, CS" },
  { name: "Rohan Verma",   rollNo: "CS003", grade: "A+",email: "rohan@demo.com",  phone: "9876543212", subjects: "Math, Physics, CS" },
  { name: "Sneha Iyer",    rollNo: "CS004", grade: "C", email: "sneha@demo.com",  phone: "9876543213", subjects: "English, History, CS" },
].forEach(d => SMS.add(d));

const GRADES  = ["A+", "A", "B+", "B", "C", "D", "F"];
const EMPTY   = { name: "", rollNo: "", grade: "A", email: "", phone: "", subjects: "" };
const GRADE_COLORS = { "A+": "#22c55e", A: "#86efac", "B+": "#60a5fa", B: "#93c5fd", C: "#fbbf24", D: "#fb923c", F: "#f87171" };

function validate(data, existingRolls, editingId = null) {
  const errs = {};
  if (!data.name)    errs.name   = "Name is required.";
  if (!data.rollNo)  errs.rollNo = "Roll number is required.";
  else if (existingRolls.some(r => r.rollNo === data.rollNo.toUpperCase() && r.id !== editingId))
                     errs.rollNo = "Roll number already exists.";
  if (!data.email)   errs.email  = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = "Invalid email.";
  if (!data.phone)   errs.phone  = "Phone is required.";
  else if (!/^\d{10}$/.test(data.phone)) errs.phone = "Phone must be 10 digits.";
  if (!data.subjects) errs.subjects = "Subjects are required.";
  return errs;
}

export default function StudentMS() {
  const [students,   setStudents]   = useState(SMS.getAll());
  const [modal,      setModal]      = useState(null);   // null | "add" | "edit" | "view"
  const [form,       setForm]       = useState(EMPTY);
  const [editId,     setEditId]     = useState(null);
  const [errors,     setErrors]     = useState({});
  const [search,     setSearch]     = useState("");
  const [sortBy,     setSortBy]     = useState("name");
  const [sortDir,    setSortDir]    = useState("asc");
  const [toast,      setToast]      = useState(null);
  const [viewStudent,setViewStudent]= useState(null);
  const [deleteId,   setDeleteId]   = useState(null);

  function refresh() { setStudents(SMS.getAll()); }

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function openAdd()  { setForm(EMPTY); setErrors({}); setEditId(null); setModal("add"); }
  function openEdit(s){ setForm({ name: s.name, rollNo: s.rollNo, grade: s.grade, email: s.email, phone: s.phone, subjects: s.subjects }); setErrors({}); setEditId(s.id); setModal("edit"); }
  function openView(s){ setViewStudent(s); setModal("view"); }
  function closeModal(){ setModal(null); setViewStudent(null); setDeleteId(null); }

  function handleSave() {
    const rolls = SMS.getAll();
    const errs = validate(form, rolls, editId);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (editId) {
      SMS.update(editId, { ...form, rollNo: form.rollNo.toUpperCase() });
      showToast("Student updated successfully.");
    } else {
      SMS.add({ ...form, rollNo: form.rollNo.toUpperCase() });
      showToast("Student added successfully.");
    }
    refresh();
    closeModal();
  }

  function handleDelete(id) {
    SMS.remove(id);
    refresh();
    closeModal();
    showToast("Student removed.", "danger");
  }

  const displayed = useMemo(() => {
    let list = search ? SMS.search(search) : SMS.getAll();
    list.sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (sortBy === "createdAt") { av = new Date(av); bv = new Date(bv); }
      else { av = String(av).toLowerCase(); bv = String(bv).toLowerCase(); }
      return sortDir === "asc" ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return list;
  }, [students, search, sortBy, sortDir]);

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  }

  const inp = (key, label, type = "text", opts = null) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</label>
      {opts ? (
        <select value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          style={{ ...IS, color: "#e2e8f0" }}>
          {opts.map(o => <option key={o} value={o} style={{ background: "#1e293b" }}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          style={{ ...IS, borderColor: errors[key] ? "#f87171" : "rgba(255,255,255,0.12)" }} />
      )}
      {errors[key] && <div style={{ color: "#f87171", fontSize: 11, marginTop: 4 }}>{errors[key]}</div>}
    </div>
  );

  const IS = { width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, padding: "12px 14px", color: "#e2e8f0", fontSize: 14, outline: "none", boxSizing: "border-box" };

  const overlay = { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 16 };
  const modalBox = { background: "#1e293b", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480, border: "1px solid rgba(255,255,255,0.1)", maxHeight: "90vh", overflowY: "auto" };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(160deg,#0a0f1e 0%,#0f172a 100%)", fontFamily: "'Segoe UI', sans-serif", padding: "24px 16px" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Toast */}
        {toast && (
          <div style={{ position: "fixed", top: 20, right: 20, background: toast.type === "success" ? "#16a34a" : "#dc2626", color: "#fff", borderRadius: 10, padding: "12px 20px", fontWeight: 600, fontSize: 14, zIndex: 200, boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}>
            {toast.type === "success" ? "✅" : "🗑️"} {toast.msg}
          </div>
        )}

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ color: "#f1f5f9", fontSize: 24, fontWeight: 800, margin: 0 }}>🎓 Student Management</h1>
            <p style={{ color: "#475569", fontSize: 13, margin: "4px 0 0" }}>{students.length} students enrolled</p>
          </div>
          <button onClick={openAdd} style={{ background: "linear-gradient(135deg,#4f46e5,#6366f1)", border: "none", borderRadius: 12, padding: "12px 22px", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            + Add Student
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
          {["A+","A","B","C","D","F"].map(g => {
            const cnt = students.filter(s => s.grade === g || (g === "A" && s.grade === "A+")).length;
            return (
              <div key={g} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "10px 16px", flex: "1 0 60px", textAlign: "center" }}>
                <div style={{ color: GRADE_COLORS[g] || "#94a3b8", fontWeight: 800, fontSize: 20 }}>{students.filter(s => s.grade === g).length}</div>
                <div style={{ color: "#64748b", fontSize: 11 }}>Grade {g}</div>
              </div>
            );
          })}
        </div>

        {/* Search & sort */}
        <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name, roll no, or email..."
            style={{ flex: 1, minWidth: 200, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 16px", color: "#e2e8f0", fontSize: 14, outline: "none" }} />
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 14px", color: "#94a3b8", fontSize: 14, cursor: "pointer" }}>
            {["name","rollNo","grade"].map(k => <option key={k} value={k} style={{ background: "#1e293b" }}>Sort: {k}</option>)}
          </select>
          <button onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "12px 16px", color: "#94a3b8", fontSize: 16, cursor: "pointer" }}>
            {sortDir === "asc" ? "↑" : "↓"}
          </button>
        </div>

        {/* Table */}
        <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
          {/* Header row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 60px 1fr 120px 100px", gap: 0, background: "rgba(255,255,255,0.04)", padding: "12px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
            {[["name","Name"],["rollNo","Roll No"],["grade","Grade"],["email","Email"],["phone","Phone"],["","Actions"]].map(([col, label]) => (
              <div key={label} onClick={() => col && toggleSort(col)} style={{ color: "#64748b", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8, cursor: col ? "pointer" : "default", userSelect: "none" }}>
                {label} {col && sortBy === col ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </div>
            ))}
          </div>

          {displayed.length === 0 ? (
            <div style={{ textAlign: "center", color: "#475569", padding: "48px 20px" }}>
              {search ? "No students match your search." : "No students yet. Click + Add Student."}
            </div>
          ) : displayed.map((s, i) => (
            <div key={s.id} style={{ display: "grid", gridTemplateColumns: "1fr 100px 60px 1fr 120px 100px", gap: 0, padding: "14px 20px", borderBottom: i < displayed.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", alignItems: "center" }}>
              <div style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 14 }}>{s.name}</div>
              <div style={{ color: "#94a3b8", fontSize: 13, fontFamily: "monospace" }}>{s.rollNo}</div>
              <div style={{ color: GRADE_COLORS[s.grade] || "#94a3b8", fontWeight: 800, fontSize: 15 }}>{s.grade}</div>
              <div style={{ color: "#64748b", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.email}</div>
              <div style={{ color: "#64748b", fontSize: 13 }}>{s.phone}</div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => openView(s)} style={{ background: "rgba(99,102,241,0.15)", border: "none", borderRadius: 6, padding: "5px 8px", color: "#a5b4fc", fontSize: 12, cursor: "pointer" }}>View</button>
                <button onClick={() => openEdit(s)} style={{ background: "rgba(251,191,36,0.15)", border: "none", borderRadius: 6, padding: "5px 8px", color: "#fbbf24", fontSize: 12, cursor: "pointer" }}>Edit</button>
                <button onClick={() => { setDeleteId(s.id); setModal("delete"); }} style={{ background: "rgba(239,68,68,0.15)", border: "none", borderRadius: 6, padding: "5px 8px", color: "#f87171", fontSize: 12, cursor: "pointer" }}>Del</button>
              </div>
            </div>
          ))}
        </div>

        {/* Add/Edit modal */}
        {(modal === "add" || modal === "edit") && (
          <div style={overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
            <div style={modalBox}>
              <h2 style={{ color: "#f1f5f9", margin: "0 0 24px", fontSize: 18, fontWeight: 700 }}>
                {modal === "add" ? "➕ Add New Student" : "✏️ Edit Student"}
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                <div style={{ gridColumn: "1/-1" }}>{inp("name", "Full Name")}</div>
                {inp("rollNo", "Roll Number")}
                {inp("grade", "Grade", "text", GRADES)}
                {inp("email", "Email", "email")}
                {inp("phone", "Phone", "tel")}
                <div style={{ gridColumn: "1/-1" }}>{inp("subjects", "Subjects (comma-separated)")}</div>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button onClick={closeModal} style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 13, color: "#94a3b8", fontSize: 14, cursor: "pointer" }}>Cancel</button>
                <button onClick={handleSave} style={{ flex: 1, background: "linear-gradient(135deg,#4f46e5,#6366f1)", border: "none", borderRadius: 10, padding: 13, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                  {modal === "add" ? "Add Student" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View modal */}
        {modal === "view" && viewStudent && (
          <div style={overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
            <div style={modalBox}>
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#4f46e5,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff", margin: "0 auto 12px" }}>
                  {viewStudent.name[0]}
                </div>
                <div style={{ color: "#f1f5f9", fontSize: 20, fontWeight: 700 }}>{viewStudent.name}</div>
                <span style={{ background: `${GRADE_COLORS[viewStudent.grade]}22`, border: `1px solid ${GRADE_COLORS[viewStudent.grade]}55`, borderRadius: 20, padding: "3px 12px", color: GRADE_COLORS[viewStudent.grade], fontSize: 13, fontWeight: 700 }}>Grade {viewStudent.grade}</span>
              </div>
              {[
                ["Roll No", viewStudent.rollNo],
                ["Email", viewStudent.email],
                ["Phone", viewStudent.phone],
                ["Subjects", viewStudent.subjects],
                ["Enrolled", new Date(viewStudent.createdAt).toLocaleDateString("en-IN")],
              ].map(([k,v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  <span style={{ color: "#64748b", fontSize: 13 }}>{k}</span>
                  <span style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600, maxWidth: "60%", textAlign: "right" }}>{v}</span>
                </div>
              ))}
              <button onClick={closeModal} style={{ width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 13, color: "#94a3b8", fontSize: 14, cursor: "pointer", marginTop: 20 }}>Close</button>
            </div>
          </div>
        )}

        {/* Delete confirm */}
        {modal === "delete" && (
          <div style={overlay} onClick={e => e.target === e.currentTarget && closeModal()}>
            <div style={{ ...modalBox, maxWidth: 360, textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <h3 style={{ color: "#f1f5f9", margin: "0 0 8px" }}>Remove Student?</h3>
              <p style={{ color: "#94a3b8", fontSize: 14, margin: "0 0 24px" }}>This action cannot be undone.</p>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={closeModal} style={{ flex: 1, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: 13, color: "#94a3b8", fontSize: 14, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => handleDelete(deleteId)} style={{ flex: 1, background: "linear-gradient(135deg,#dc2626,#ef4444)", border: "none", borderRadius: 10, padding: 13, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Remove</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
