<<<<<<< HEAD
import { useMemo, useRef, useState } from "react";
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  Printer,
  RotateCcw,
  Search,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { departments, doctorsByDepartment } from "./Dashboard";
import "./OPD.css";

const VISIT_TYPES = ["Consultation", "Follow-up", "Review", "Procedure"];
const STATUS_FILTERS = ["All", "Waiting", "In Consultation", "Completed"];
const GENDERS = ["Female", "Male", "Other"];

const INITIAL_QUEUE = [
  {
    id: 1,
    uhid: "123456-000001",
    name: "Mrs. Ananya John",
    mobile: "9876543210",
    age: 32,
    gender: "F",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
    token: "T001",
    status: "Waiting",
    visitType: "Consultation",
    isNew: true,
    avatarTone: "rose",
    date: "2026-12-17",
  },
  {
    id: 2,
    uhid: "123456-000003",
    name: "Mrs. Kavya Raj",
    mobile: "9876543211",
    age: 28,
    gender: "F",
    department: "Cardiology",
    doctor: "Dr. Kumar",
    token: "T002",
    status: "In Consultation",
    visitType: "Consultation",
    isNew: false,
    avatarTone: "mint",
    date: "2026-12-17",
  },
  {
    id: 3,
    uhid: "123456-000004",
    name: "Ms. Divya Prakash",
    mobile: "9876543212",
    age: 25,
    gender: "F",
    department: "Orthopaedics & Surgeries",
    doctor: "Dr. Senthil",
    token: "T003",
    status: "Waiting",
    visitType: "Follow-up",
    isNew: false,
    avatarTone: "amber",
    date: "2026-12-17",
  },
  {
    id: 4,
    uhid: "123456-000005",
    name: "Mrs. Harini Ramesh",
    mobile: "9876543213",
    age: 40,
    gender: "F",
    department: "ENT & Surgeries",
    doctor: "Dr. Karthik",
    token: "T004",
    status: "Completed",
    visitType: "Consultation",
    isNew: true,
    avatarTone: "lavender",
    date: "2026-12-17",
  },
  {
    id: 5,
    uhid: "123456-000006",
    name: "Ms. Nandhini Arun",
    mobile: "9876543214",
    age: 21,
    gender: "F",
    department: "Gynaecology",
    doctor: "Dr. Meenakshi",
    token: "T005",
    status: "In Consultation",
    visitType: "Consultation",
    isNew: true,
    avatarTone: "pink",
    date: "2026-12-17",
  },
  {
    id: 6,
    uhid: "123456-000007",
    name: "Mrs. Sowmya Vijay",
    mobile: "9876543215",
    age: 35,
    gender: "F",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Kavya",
    token: "T006",
    status: "Waiting",
    visitType: "Follow-up",
    isNew: false,
    avatarTone: "sky",
    date: "2026-12-17",
  },
  {
    id: 7,
    uhid: "123456-000008",
    name: "Mrs. Deepika Mohan",
    mobile: "9876543216",
    age: 29,
    gender: "F",
    department: "Paediatrics & Surgeries",
    doctor: "Dr. Priyanka",
    token: "T007",
    status: "Completed",
    visitType: "Review",
    isNew: false,
    avatarTone: "mint",
    date: "2026-12-17",
  },
  {
    id: 8,
    uhid: "123456-000009",
    name: "Ms. Keerthana Suresh",
    mobile: "9876543217",
    age: 27,
    gender: "F",
    department: "Dental",
    doctor: "Dr. Priya",
    token: "T008",
    status: "Waiting",
    visitType: "Procedure",
    isNew: true,
    avatarTone: "amber",
    date: "2026-12-17",
  },
  {
    id: 9,
    uhid: "123456-000010",
    name: "Mrs. Priya Nair",
    mobile: "9876543218",
    age: 34,
    gender: "F",
    department: "Cardiology",
    doctor: "Dr. Ravi",
    token: "T001",
    status: "Completed",
    visitType: "Consultation",
    isNew: false,
    avatarTone: "mint",
    date: "2026-12-16",
  },
  {
    id: 10,
    uhid: "123456-000011",
    name: "Ms. Aishwarya Menon",
    mobile: "9876543219",
    age: 26,
    gender: "F",
    department: "Gynaecology",
    doctor: "Dr. Vasanth",
    token: "T002",
    status: "Completed",
    visitType: "Follow-up",
    isNew: false,
    avatarTone: "lavender",
    date: "2026-12-16",
  },
  {
    id: 11,
    uhid: "123456-000012",
    name: "Mrs. Shalini Verma",
    mobile: "9876543220",
    age: 42,
    gender: "F",
    department: "Radiology",
    doctor: "Dr. Nirmala",
    token: "T003",
    status: "Completed",
    visitType: "Procedure",
    isNew: true,
    avatarTone: "sky",
    date: "2026-12-16",
  },
  {
    id: 12,
    uhid: "123456-000013",
    name: "Mrs. Meera Krishnan",
    mobile: "9876543221",
    age: 38,
    gender: "F",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
    token: "T001",
    status: "Completed",
    visitType: "Consultation",
    isNew: true,
    avatarTone: "rose",
    date: "2026-12-15",
  },
  {
    id: 13,
    uhid: "123456-000014",
    name: "Ms. Janani Sekar",
    mobile: "9876543222",
    age: 23,
    gender: "F",
    department: "ENT & Surgeries",
    doctor: "Dr. Lakshmi",
    token: "T002",
    status: "Completed",
    visitType: "Review",
    isNew: false,
    avatarTone: "amber",
    date: "2026-12-15",
  },
];

const TODAY_ISO = "2026-12-17";

const AVATAR_TONES = ["rose", "mint", "amber", "lavender", "pink", "sky"];

function getInitial(name) {
  const cleaned = name.replace(/^(Mrs\.|Ms\.|Mr\.|Dr\.)\s+/i, "").trim();
  return (cleaned.charAt(0) || "P").toUpperCase();
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status) {
  if (status === "Waiting") return "is-waiting";
  if (status === "In Consultation") return "is-consultation";
  return "is-completed";
}

const EMPTY_FORM = {
  patientMode: "new",
  existingId: "",
  name: "",
  mobile: "",
  age: "",
  gender: "",
  department: "",
  doctor: "",
  visitType: "Consultation",
};

export default function OPD() {
  const [selectedDate, setSelectedDate] = useState("2026-12-17");
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formNotice, setFormNotice] = useState("");
  const [formError, setFormError] = useState("");

  const [activeVisit, setActiveVisit] = useState(null);
  const [printVisit, setPrintVisit] = useState(null);

  const nameInputRef = useRef(null);

  const availableDoctors = useMemo(
    () => (form.department ? doctorsByDepartment[form.department] || [] : []),
    [form.department]
  );

  const dateQueue = useMemo(
    () => queue.filter((item) => item.date === selectedDate),
    [queue, selectedDate]
  );

  const counts = useMemo(() => {
    const waiting = dateQueue.filter((q) => q.status === "Waiting").length;
    const inConsultation = dateQueue.filter((q) => q.status === "In Consultation").length;
    const completed = dateQueue.filter((q) => q.status === "Completed").length;
    const consultations = dateQueue.filter((q) => q.visitType === "Consultation").length;
    const followUps = dateQueue.filter((q) => q.visitType === "Follow-up").length;
    const newPatients = dateQueue.filter((q) => q.isNew).length;

    return {
      total: dateQueue.length,
      waiting,
      inConsultation,
      completed,
      consultations,
      followUps,
      newPatients,
    };
  }, [dateQueue]);

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateQueue.filter((item) => {
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.uhid.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.token.toLowerCase().includes(q)
      );
    });
  }, [dateQueue, statusFilter, searchQuery]);

  const handleFieldChange = (field, value) => {
    setFormError("");
    setFormNotice("");
    setForm((prev) => {
      if (field === "department") {
        const docs = doctorsByDepartment[value] || [];
        return { ...prev, department: value, doctor: docs[0] || "" };
      }
      if (field === "patientMode") {
        return { ...EMPTY_FORM, patientMode: value };
      }
      if (field === "existingId") {
        const found = queue.find((item) => String(item.id) === String(value));
        if (!found) return { ...prev, existingId: value };
        return {
          ...prev,
          existingId: value,
          name: found.name,
          mobile: found.mobile,
          age: String(found.age),
          gender:
            found.gender === "F"
              ? "Female"
              : found.gender === "M"
                ? "Male"
                : "Other",
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const resetForm = (visitType = "Consultation") => {
    setForm({ ...EMPTY_FORM, visitType });
    setFormError("");
    setFormNotice("");
    setTimeout(() => nameInputRef.current?.focus(), 40);
  };

  const handleRegisterVisit = (event) => {
    event.preventDefault();
    setFormError("");
    setFormNotice("");

    const trimmedName = form.name.trim();
    const trimmedMobile = form.mobile.trim();
    const ageNum = Number(form.age);

    if (!trimmedName || !trimmedMobile || !form.age || !form.gender || !form.department || !form.doctor) {
      setFormError("Please fill all required fields marked with *.");
      return;
    }
    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setFormError("Please enter a valid age between 0 and 120.");
      return;
    }

    const nextNum = queue.length + 1;
    const genderCode = form.gender === "Female" ? "F" : form.gender === "Male" ? "M" : "O";
    const newEntry = {
      id: Date.now(),
      uhid: `123456-${String(nextNum + 1).padStart(6, "0")}`,
      name: trimmedName,
      mobile: trimmedMobile,
      age: ageNum,
      gender: genderCode,
      department: form.department,
      doctor: form.doctor,
      token: `T${String(nextNum).padStart(3, "0")}`,
      status: "Waiting",
      visitType: form.visitType,
      isNew: form.patientMode === "new",
      avatarTone: AVATAR_TONES[nextNum % AVATAR_TONES.length],
      date: selectedDate,
    };

    setQueue((prev) => [newEntry, ...prev]);
    setForm(EMPTY_FORM);
    setFormNotice(`Registered ${newEntry.name} (${newEntry.token}) in ${newEntry.department}.`);
  };

  const updateVisitStatus = (id, nextStatus) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
    if (activeVisit?.id === id) {
      setActiveVisit((prev) => (prev ? { ...prev, status: nextStatus } : null));
    }
  };

  const cycleVisitStatus = (item) => {
    const order = ["Waiting", "In Consultation", "Completed"];
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    updateVisitStatus(item.id, next);
  };

  return (
    <main className="opd-page">
      {/* Top Header */}
      <header className="opd-header">
        <div>
          <p className="opd-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="opd-title">OPD</h1>
        </div>
      </header>

      {/* 5 KPI Summary Cards */}
      <section className="opd-kpi-grid" aria-label="OPD summary">
        <div className="opd-kpi-card">
          <span className="opd-kpi-icon tone-purple">
            <Users size={20} />
          </span>
          <div className="opd-kpi-copy">
            <span>Today&apos;s Visits</span>
            <strong>{counts.total}</strong>
          </div>
        </div>

        <div className="opd-kpi-card">
          <span className="opd-kpi-icon tone-mint">
            <Stethoscope size={20} />
          </span>
          <div className="opd-kpi-copy">
            <span>Consultations</span>
            <strong>{counts.consultations}</strong>
          </div>
        </div>

        <div className="opd-kpi-card">
          <span className="opd-kpi-icon tone-amber">
            <Calendar size={20} />
          </span>
          <div className="opd-kpi-copy">
            <span>Follow-ups</span>
            <strong>{counts.followUps}</strong>
          </div>
        </div>

        <div className="opd-kpi-card">
          <span className="opd-kpi-icon tone-sky">
            <UserPlus size={20} />
          </span>
          <div className="opd-kpi-copy">
            <span>New Patients</span>
            <strong>{counts.newPatients}</strong>
          </div>
        </div>

        <div className="opd-kpi-card">
          <span className="opd-kpi-icon tone-rose">
            <Clock size={20} />
          </span>
          <div className="opd-kpi-copy">
            <span>Waiting</span>
            <strong>{counts.waiting}</strong>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <section className="opd-workspace">
        {/* Left: Walk-in / Register OPD */}
        <article className="opd-card opd-register-card">
          <h2 className="opd-card-title">Walk-in / Register OPD</h2>

          <div className="opd-mode-tabs" role="tablist" aria-label="Patient type">
            <button
              type="button"
              role="tab"
              aria-selected={form.patientMode === "new"}
              className={`opd-mode-tab ${form.patientMode === "new" ? "is-active" : ""}`}
              onClick={() => handleFieldChange("patientMode", "new")}
            >
              <UserPlus size={15} />
              <span>New Patient</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={form.patientMode === "existing"}
              className={`opd-mode-tab ${form.patientMode === "existing" ? "is-active" : ""}`}
              onClick={() => handleFieldChange("patientMode", "existing")}
            >
              <Search size={15} />
              <span>Existing Patient</span>
            </button>
          </div>

          <form className="opd-form" onSubmit={handleRegisterVisit}>
            {form.patientMode === "existing" && (
              <label className="opd-field">
                <span>Select Existing Patient</span>
                <select
                  value={form.existingId}
                  onChange={(e) => handleFieldChange("existingId", e.target.value)}
                >
                  <option value="">Search / choose by UHID or name</option>
                  {queue.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.uhid} — {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="opd-field">
              <span>
                Patient Name <b>*</b>
              </span>
              <input
                ref={nameInputRef}
                type="text"
                placeholder="Enter patient name"
                value={form.name}
                onChange={(e) => handleFieldChange("name", e.target.value)}
              />
            </label>

            <div className="opd-field-row-three">
              <label className="opd-field">
                <span>
                  Mobile Number <b>*</b>
                </span>
                <div className="opd-phone-wrap">
                  <span className="opd-phone-prefix">+91</span>
                  <input
                    type="tel"
                    placeholder="Enter mobile number"
                    value={form.mobile}
                    onChange={(e) => handleFieldChange("mobile", e.target.value)}
                  />
                </div>
              </label>

              <label className="opd-field">
                <span>
                  Age <b>*</b>
                </span>
                <input
                  type="number"
                  min="0"
                  max="120"
                  placeholder="Age"
                  value={form.age}
                  onChange={(e) => handleFieldChange("age", e.target.value)}
                />
              </label>

              <label className="opd-field">
                <span>
                  Gender <b>*</b>
                </span>
                <select
                  value={form.gender}
                  onChange={(e) => handleFieldChange("gender", e.target.value)}
                >
                  <option value="">Select</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="opd-field-row-two">
              <label className="opd-field">
                <span>
                  Department <b>*</b>
                </span>
                <select
                  value={form.department}
                  onChange={(e) => handleFieldChange("department", e.target.value)}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>

              <label className="opd-field">
                <span>
                  Doctor <b>*</b>
                </span>
                <select
                  value={form.doctor}
                  onChange={(e) => handleFieldChange("doctor", e.target.value)}
                  disabled={!form.department}
                >
                  <option value="">Select Doctor</option>
                  {availableDoctors.map((doc) => (
                    <option key={doc} value={doc}>
                      {doc}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="opd-field">
              <span>Visit Type</span>
              <div className="opd-visit-pills">
                {VISIT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`opd-visit-pill ${form.visitType === type ? "is-active" : ""}`}
                    onClick={() => handleFieldChange("visitType", type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {formError && <p className="opd-form-msg is-error">{formError}</p>}
            {formNotice && <p className="opd-form-msg is-success">{formNotice}</p>}

            <div className="opd-form-actions">
              <button
                type="button"
                className="opd-btn-clear"
                onClick={() => resetForm("Consultation")}
              >
                <RotateCcw size={15} />
                <span>Clear</span>
              </button>
              <button type="submit" className="opd-btn-register">
                <CheckCircle2 size={15} />
                <span>Register Visit</span>
              </button>
            </div>
          </form>
        </article>

        {/* Right Column */}
        <div className="opd-right-col">
          {/* Today's OPD Queue */}
          <article className="opd-card opd-queue-card">
            <div className="opd-queue-head">
              <div className="opd-queue-title">
                <h2 className="opd-card-title">
                  {selectedDate === TODAY_ISO
                    ? "Today's OPD Queue"
                    : `OPD Queue — ${formatDisplayDate(selectedDate)}`}
                </h2>
                <span className="opd-queue-subtitle">({counts.total} Patients)</span>
              </div>

              <div className="opd-queue-controls">
                <div className="opd-status-pills">
                  {STATUS_FILTERS.map((status) => {
                    const count =
                      status === "All"
                        ? counts.total
                        : status === "Waiting"
                          ? counts.waiting
                          : status === "In Consultation"
                            ? counts.inConsultation
                            : counts.completed;
                    return (
                      <button
                        key={status}
                        type="button"
                        className={`opd-status-pill ${statusClass(status)} ${statusFilter === status ? "is-active" : ""
                          }`}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status} ({count})
                      </button>
                    );
                  })}
                </div>

                <label className="opd-queue-date-filter" title="Filter by date">
                  <CalendarDays size={14} />
                  <input
                    type="date"
                    max={TODAY_ISO}
                    value={selectedDate}
                    onChange={(e) => {
                      if (e.target.value) setSelectedDate(e.target.value);
                    }}
                    aria-label="Filter OPD queue by date"
                  />
                </label>

                <button
                  type="button"
                  className={`opd-search-toggle ${searchOpen ? "is-active" : ""}`}
                  onClick={() => setSearchOpen((prev) => !prev)}
                  aria-label="Search OPD queue"
                >
                  <Search size={16} />
                </button>
              </div>
            </div>

            {searchOpen && (
              <div className="opd-queue-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search by patient name, UHID, department, doctor, or token..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="opd-search-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            <div className="opd-table-wrap">
              <table className="opd-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age / Gender</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Token</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQueue.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="opd-empty-row">
                        No OPD visits match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredQueue.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="opd-col-idx">{idx + 1}</td>
                        <td className="opd-col-uhid">{item.uhid}</td>
                        <td>
                          <div className="opd-patient-cell">
                            <span className={`opd-avatar tone-${item.avatarTone}`}>
                              {getInitial(item.name)}
                            </span>
                            <strong>{item.name}</strong>
                          </div>
                        </td>
                        <td>
                          {item.age} / {item.gender}
                        </td>
                        <td className="opd-col-dept">{item.department}</td>
                        <td>{item.doctor}</td>
                        <td className="opd-col-token">{item.token}</td>
                        <td>
                          <button
                            type="button"
                            className={`opd-badge ${statusClass(item.status)}`}
                            onClick={() => cycleVisitStatus(item)}
                            title="Click to update status"
                          >
                            {item.status}
                          </button>
                        </td>
                        <td>
                          <div className="opd-row-actions">
                            <button
                              type="button"
                              className="opd-icon-btn"
                              title="View visit details"
                              onClick={() => setActiveVisit(item)}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              className="opd-icon-btn"
                              title="Print OPD token"
                              onClick={() => setPrintVisit(item)}
                            >
                              <Printer size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </section>

      {/* Visit Details Modal */}
      {activeVisit && (
        <div className="opd-modal-backdrop" onClick={() => setActiveVisit(null)}>
          <div className="opd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="opd-modal-head">
              <h3>OPD Visit Details — {activeVisit.token}</h3>
              <button type="button" className="opd-modal-close" onClick={() => setActiveVisit(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="opd-modal-body">
              <p><strong>Patient:</strong> {activeVisit.name} ({activeVisit.age} / {activeVisit.gender})</p>
              <p><strong>UHID:</strong> {activeVisit.uhid}</p>
              <p><strong>Mobile:</strong> +91 {activeVisit.mobile}</p>
              <p><strong>Department:</strong> {activeVisit.department}</p>
              <p><strong>Doctor:</strong> {activeVisit.doctor}</p>
              <p><strong>Visit Type:</strong> {activeVisit.visitType}</p>
              <div className="opd-modal-status-row">
                <span>Status:</span>
                {["Waiting", "In Consultation", "Completed"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`opd-badge ${statusClass(st)} ${activeVisit.status === st ? "is-selected" : ""
                      }`}
                    onClick={() => updateVisitStatus(activeVisit.id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Token / Prescription Modal */}
      {printVisit && (
        <div className="opd-modal-backdrop" onClick={() => setPrintVisit(null)}>
          <div className="opd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="opd-modal-head">
              <h3>OPD Token &amp; Prescription Slip</h3>
              <button type="button" className="opd-modal-close" onClick={() => setPrintVisit(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="opd-modal-body">
              <p><strong>Token:</strong> {printVisit.token} · <strong>Date:</strong> {formatDisplayDate(selectedDate)}</p>
              <p><strong>Patient:</strong> {printVisit.name} ({printVisit.uhid})</p>
              <p><strong>Department:</strong> {printVisit.department}</p>
              <p><strong>Doctor:</strong> {printVisit.doctor}</p>
              <p><strong>Visit Type:</strong> {printVisit.visitType}</p>
              <div className="opd-modal-actions">
                <button type="button" className="opd-btn-register" onClick={() => window.print()}>
                  <Printer size={15} />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
=======
import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function OPD() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>OPD</h1>
        <p>Manage outpatient visits, consultations and queue status.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
    </section>
>>>>>>> origin/main
  );
}
