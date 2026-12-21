<<<<<<< HEAD
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Download,
  Droplet,
  Eye,
  FileText,
  FlaskConical,
  Play,
  RotateCcw,
  Search,
  UserPlus,
  X,
} from "lucide-react";
import ReceiptBillModal from "../components/ReceiptBillModal";
import { INITIAL_LAB_RECORDS } from "../data/diagnosticsData";
import { departments, doctorsByDepartment } from "./Dashboard";
import "./Laboratory.css";

const LAB_TESTS = [
  "CBC",
  "LFT",
  "Blood Sugar (FBS)",
  "Lipid Profile",
  "Thyroid (T3, T4, TSH)",
  "Renal Function Test (RFT)",
  "HbA1c",
  "Urine Routine",
  "Electrolytes",
];

const STATUS_OPTIONS = [
  "All Status",
  "In Progress",
  "Completed",
  "Reports Ready",
  "Critical",
];

const WORKLOAD_TESTS = [
  { key: "CBC", label: "CBC", badge: "C", tone: "sky" },
  { key: "LFT", label: "LFT", badge: "L", tone: "purple" },
  { key: "Blood Sugar (FBS)", label: "Blood Sugar", badge: "B", tone: "rose" },
  { key: "Lipid Profile", label: "Lipid Profile", badge: "L", tone: "amber" },
  {
    key: "Thyroid (T3, T4, TSH)",
    label: "Thyroid",
    badge: "T",
    tone: "lavender",
  },
];

const LAB_TEST_FEES = {
  CBC: 450,
  LFT: 750,
  "Blood Sugar (FBS)": 250,
  "Lipid Profile": 850,
  "Thyroid (T3, T4, TSH)": 950,
  "Renal Function Test (RFT)": 700,
  HbA1c: 550,
  "Urine Routine": 200,
  Electrolytes: 500,
};

function buildLabBill(record) {
  if (!record) return null;
  const suffix = record.id.split("-").pop() || "0921";
  const slug = record.patientName
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s*/i, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ".");

  return {
    moduleName: "Laboratory",
    orderId: record.id,
    receiptNo: `PAY/LAB/${suffix}`,
    transactionId: `TXNLAB${suffix}84`,
    paymentDate: `${record.requestedOn}, 10:30 AM`,
    paymentMode: "UPI (Google Pay)",
    patientName: record.patientName,
    uhid: record.uhid,
    department: record.department,
    doctor: record.doctor,
    patientEmail: `${slug || "patient"}@gmail.com`,
    items: [
      {
        description: `${record.testName} – Laboratory Investigation`,
        amount: LAB_TEST_FEES[record.testName] || 600,
      },
      {
        description: "Sample Collection & Processing Fee",
        amount: 50,
      },
    ],
  };
}
const SCHEDULE_TIMES = ["09:00 AM", "10:30 AM", "11:15 AM", "12:30 PM"];
const SCHEDULE_TONES = ["sky", "amber", "mint", "purple"];

const INITIAL_FORM = {
  patientName: "",
  uhid: "",
  age: "",
  gender: "",
  department: "",
  doctor: "",
  testName: "",
  notes: "",
};

function formatDatePill(isoDate) {
  if (!isoDate) return "17 Dec, 2026";
  const [y, m, d] = isoDate.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${d} ${months[Number(m) - 1] || m}, ${y}`;
}

function formatTableDate(isoDate) {
  if (!isoDate) return "17 Dec 2026";
  const [y, m, d] = isoDate.split("-");
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${d} ${months[Number(m) - 1] || m} ${y}`;
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "In Progress":
      return "is-progress";
    case "Completed":
      return "is-completed";
    case "Reports Ready":
      return "is-ready";
    case "Critical":
      return "is-critical";
    default:
      return "is-progress";
  }
}

export default function Laboratory() {
  const navigate = useNavigate();
  const dateInputRef = useRef(null);

  const [records, setRecords] = useState(INITIAL_LAB_RECORDS);
  const [mode, setMode] = useState("new");
  const [existingQuery, setExistingQuery] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [formMsg, setFormMsg] = useState(null);

  const [selectedDate, setSelectedDate] = useState("2026-12-17");
  const [testFilter, setTestFilter] = useState("All Tests");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [pillFilter, setPillFilter] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [viewRecord, setViewRecord] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const totalTestsCount = records.length;
  const inProgressCount = records.filter(
    (r) => r.status === "In Progress"
  ).length;
  const completedCount = records.filter((r) => r.status === "Completed").length;
  const reportsReadyCount = records.filter(
    (r) => r.status === "Reports Ready"
  ).length;
  const criticalCount = records.filter((r) => r.status === "Critical").length;
  const pendingSamplesCount = inProgressCount;

  const workloadItems = useMemo(() => {
    const counts = WORKLOAD_TESTS.map((item) => ({
      ...item,
      count: records.filter((r) => r.testName === item.key).length,
    }));
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({ ...c, max: maxCount }));
  }, [records]);

  const scheduleItems = useMemo(
    () =>
      records.slice(0, 4).map((r, i) => ({
        id: r.id,
        time: SCHEDULE_TIMES[i] || "01:00 PM",
        test: r.testName,
        patient: r.patientName,
        tone: SCHEDULE_TONES[i % SCHEDULE_TONES.length],
      })),
    [records]
  );

  const recentReports = useMemo(
    () =>
      records
        .filter((r) => r.status === "Reports Ready" || r.status === "Completed")
        .slice(0, 3)
        .map((r) => ({
          id: r.id,
          title: `${r.id} – ${r.testName}`,
          patient: r.patientName,
          testName: r.testName,
          status: r.status,
        })),
    [records]
  );

  const availableDoctors = useMemo(() => {
    if (!form.department) return [];
    return doctorsByDepartment[form.department] || [];
  }, [form.department]);

  const existingMatches = useMemo(() => {
    const q = existingQuery.trim().toLowerCase();
    if (!q) return INITIAL_LAB_RECORDS;
    return INITIAL_LAB_RECORDS.filter(
      (item) =>
        item.patientName.toLowerCase().includes(q) ||
        item.uhid.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [existingQuery]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((item) => {
      if (selectedDate && item.date !== selectedDate) return false;
      if (testFilter !== "All Tests" && item.testName !== testFilter) {
        return false;
      }
      if (statusFilter !== "All Status" && item.status !== statusFilter) {
        return false;
      }
      if (pillFilter !== "All" && item.status !== pillFilter) {
        return false;
      }
      if (q) {
        const hit =
          item.id.toLowerCase().includes(q) ||
          item.uhid.toLowerCase().includes(q) ||
          item.patientName.toLowerCase().includes(q) ||
          item.testName.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [records, selectedDate, testFilter, statusFilter, pillFilter, searchQuery]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToastMessage(""), 2600);
  };

  const handleSelectExisting = (item) => {
    setForm({
      patientName: item.patientName,
      uhid: item.uhid,
      age: String(item.age),
      gender: item.gender === "F" ? "Female" : "Male",
      department: item.department,
      doctor: item.doctor,
      testName: "",
      notes: "",
    });
    setFormMsg(null);
  };

  const handleClearForm = () => {
    setForm(INITIAL_FORM);
    setExistingQuery("");
    setFormMsg(null);
  };

  const handleAddTest = (e) => {
    e.preventDefault();
    if (
      !form.patientName.trim() ||
      !form.age ||
      !form.gender ||
      !form.department ||
      !form.doctor ||
      !form.testName
    ) {
      setFormMsg({
        type: "error",
        text: "Please fill all required fields marked with *.",
      });
      return;
    }

    const addedCount = records.length - INITIAL_LAB_RECORDS.length;
    const nextNumber = 922 + addedCount;
    const cleanName = form.patientName.trim();
    const initial = cleanName
      .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s*/i, "")
      .charAt(0)
      .toUpperCase() || "P";

    const tones = ["sky", "mint", "rose", "amber", "lavender"];
    const newEntry = {
      id: `LAB-2026-0${nextNumber}`,
      uhid:
        form.uhid.trim() ||
        `123456-000${208 + addedCount}`,
      patientName: cleanName,
      initial,
      avatarTone: tones[addedCount % tones.length],
      age: Number(form.age),
      gender: form.gender === "Female" ? "F" : form.gender === "Male" ? "M" : "O",
      department: form.department,
      doctor: form.doctor,
      testName: form.testName,
      requestedOn: formatTableDate(selectedDate),
      date: selectedDate,
      status: "In Progress",
      notes: form.notes.trim() || "Sample collection scheduled.",
    };

    setRecords((prev) => [newEntry, ...prev]);
    setForm(INITIAL_FORM);
    setFormMsg({
      type: "success",
      text: `Added ${newEntry.id} (${newEntry.testName}) for ${newEntry.patientName}.`,
    });
  };

  const handleDownloadReport = (item) => {
    const label = item.title || `${item.id} – ${item.testName}`;
    const content = [
      "BLOOM LIFE HOSPITAL - LABORATORY REPORT",
      "=======================================",
      `Lab Report : ${label}`,
      `Patient    : ${item.patient || item.patientName}`,
      `Status     : ${item.status || "Ready"}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${item.id}`);
  };

  return (
    <section className="lab-page">
      {/* Header */}
      <header className="lab-header">
        <div>
          <p className="lab-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="lab-title">Laboratory</h1>
        </div>
      </header>

      {/* 6 KPI Summary Cards */}
      <div className="lab-kpi-grid">
        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-purple">
            <FlaskConical size={20} />
          </div>
          <div className="lab-kpi-copy">
            <span>Total Tests</span>
            <strong>{totalTestsCount}</strong>
          </div>
        </div>

        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-sky">
            <Play size={19} />
          </div>
          <div className="lab-kpi-copy">
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
          </div>
        </div>

        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-mint">
            <CheckCircle2 size={20} />
          </div>
          <div className="lab-kpi-copy">
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-lavender">
            <FileText size={20} />
          </div>
          <div className="lab-kpi-copy">
            <span>Reports Ready</span>
            <strong>{reportsReadyCount}</strong>
          </div>
        </div>

        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-amber">
            <AlertTriangle size={20} />
          </div>
          <div className="lab-kpi-copy">
            <span>Critical Results</span>
            <strong>{criticalCount}</strong>
          </div>
        </div>

        <div className="lab-kpi-card">
          <div className="lab-kpi-icon tone-rose">
            <Droplet size={20} />
          </div>
          <div className="lab-kpi-copy">
            <span>Pending Samples</span>
            <strong>{pendingSamplesCount}</strong>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="lab-workspace">
        {/* Left: Create Lab Request */}
        <aside className="lab-card">
          <div className="lab-request-head">
            <span className="lab-request-head-icon">
              <FlaskConical size={19} />
            </span>
            <h2 className="lab-card-title">Create Lab Request</h2>
          </div>

          <div className="lab-mode-tabs">
            <button
              type="button"
              className={`lab-mode-tab ${mode === "new" ? "is-active" : ""}`}
              onClick={() => setMode("new")}
            >
              <UserPlus size={14} />
              New Request
            </button>
            <button
              type="button"
              className={`lab-mode-tab ${
                mode === "existing" ? "is-active" : ""
              }`}
              onClick={() => setMode("existing")}
            >
              <Search size={14} />
              Existing Request
            </button>
          </div>

          {mode === "existing" && (
            <div className="lab-form" style={{ marginBottom: 14 }}>
              <label className="lab-field">
                <span>Find Patient (UHID / Name)</span>
                <input
                  type="text"
                  placeholder="Search by UHID or patient name..."
                  value={existingQuery}
                  onChange={(e) => setExistingQuery(e.target.value)}
                />
              </label>
              <div className="lab-existing-list">
                {existingMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`lab-existing-item ${
                      form.uhid === item.uhid ? "is-selected" : ""
                    }`}
                    onClick={() => handleSelectExisting(item)}
                  >
                    <strong>{item.patientName}</strong>
                    <span>{item.uhid}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form className="lab-form" onSubmit={handleAddTest}>
            <label className="lab-field">
              <span>
                Patient Name <b>*</b>
              </span>
              <input
                type="text"
                placeholder="Enter patient name"
                value={form.patientName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, patientName: e.target.value }))
                }
              />
            </label>

            <div className="lab-field-row-three">
              <label className="lab-field">
                <span>UHID</span>
                <input
                  type="text"
                  placeholder="Enter UHID"
                  value={form.uhid}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, uhid: e.target.value }))
                  }
                />
              </label>

              <label className="lab-field">
                <span>
                  Age <b>*</b>
                </span>
                <input
                  type="number"
                  min="0"
                  max="120"
                  placeholder="Age"
                  value={form.age}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, age: e.target.value }))
                  }
                />
              </label>

              <label className="lab-field">
                <span>
                  Gender <b>*</b>
                </span>
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, gender: e.target.value }))
                  }
                >
                  <option value="">Select</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </label>
            </div>

            <div className="lab-field-row-two">
              <label className="lab-field">
                <span>
                  Department <b>*</b>
                </span>
                <select
                  value={form.department}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      department: e.target.value,
                      doctor: "",
                    }))
                  }
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept.name} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="lab-field">
                <span>
                  Ref. Doctor <b>*</b>
                </span>
                <select
                  value={form.doctor}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, doctor: e.target.value }))
                  }
                  disabled={!form.department}
                >
                  <option value="">Select Doctor</option>
                  {availableDoctors.map((doc) => (
                    <option key={doc.name} value={doc.name}>
                      {doc.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="lab-field">
              <span>
                Test / Investigation <b>*</b>
              </span>
              <select
                value={form.testName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, testName: e.target.value }))
                }
              >
                <option value="">Select Lab Test</option>
                {LAB_TESTS.map((test) => (
                  <option key={test} value={test}>
                    {test}
                  </option>
                ))}
              </select>
            </label>

            <label className="lab-field">
              <span>Clinical Notes (Optional)</span>
              <textarea
                placeholder="Enter clinical details"
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </label>

            {formMsg && (
              <p
                className={`lab-form-msg ${
                  formMsg.type === "error" ? "is-error" : "is-success"
                }`}
              >
                {formMsg.text}
              </p>
            )}

            <div className="lab-form-actions">
              <button
                type="button"
                className="lab-btn-clear"
                onClick={handleClearForm}
              >
                <RotateCcw size={14} />
                Clear
              </button>
              <button type="submit" className="lab-btn-add">
                <FlaskConical size={14} />
                Add Test
              </button>
            </div>
          </form>
        </aside>

        {/* Right Column */}
        <div className="lab-right-col">
          {/* Laboratory Tests List Card */}
          <div className="lab-card">
            <div className="lab-list-head">
              <div className="lab-list-title-wrap">
                <span className="lab-list-icon">
                  <FileText size={18} />
                </span>
                <h2 className="lab-card-title">Laboratory Tests List</h2>
                <span className="lab-list-count">
                  ({filteredRecords.length} Records)
                </span>
              </div>

              <div className="lab-list-controls">
                <div
                  className="lab-date-pill"
                  onClick={() => dateInputRef.current?.showPicker?.()}
                >
                  <Calendar size={14} />
                  <span>{formatDatePill(selectedDate)}</span>
                  <input
                    ref={dateInputRef}
                    type="date"
                    className="lab-date-hidden"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>

                <select
                  className="lab-filter-select"
                  value={testFilter}
                  onChange={(e) => setTestFilter(e.target.value)}
                  aria-label="Filter by test"
                >
                  <option value="All Tests">All Tests</option>
                  {LAB_TESTS.map((test) => (
                    <option key={test} value={test}>
                      {test}
                    </option>
                  ))}
                </select>

                <select
                  className="lab-filter-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by status"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className={`lab-search-toggle ${
                    showSearch ? "is-active" : ""
                  }`}
                  onClick={() => setShowSearch((prev) => !prev)}
                  title="Search lab tests"
                >
                  <Search size={15} />
                </button>
              </div>
            </div>

            {showSearch && (
              <div className="lab-inline-search">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search by Lab ID, UHID, patient name, or test..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="lab-icon-btn"
                    style={{ border: 0, width: 22, height: 22 }}
                    onClick={() => setSearchQuery("")}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="lab-status-pills">
              <button
                type="button"
                className={`lab-status-pill pill-all ${
                  pillFilter === "All" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("All")}
              >
                All Tests ({totalTestsCount})
              </button>
              <button
                type="button"
                className={`lab-status-pill pill-progress ${
                  pillFilter === "In Progress" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("In Progress")}
              >
                In Progress ({inProgressCount})
              </button>
              <button
                type="button"
                className={`lab-status-pill pill-completed ${
                  pillFilter === "Completed" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Completed")}
              >
                Completed ({completedCount})
              </button>
              <button
                type="button"
                className={`lab-status-pill pill-ready ${
                  pillFilter === "Reports Ready" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Reports Ready")}
              >
                Reports Ready ({reportsReadyCount})
              </button>
              <button
                type="button"
                className={`lab-status-pill pill-critical ${
                  pillFilter === "Critical" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Critical")}
              >
                Critical ({criticalCount})
              </button>
            </div>

            <div className="lab-table-wrap">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Lab ID</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age / Gender</th>
                    <th>Test / Investigation</th>
                    <th>Requested On</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="lab-empty">
                        No laboratory tests match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="lab-col-idx">{idx + 1}</td>
                        <td className="lab-col-id">{item.id}</td>
                        <td className="lab-col-uhid">{item.uhid}</td>
                        <td>
                          <div className="lab-patient-cell">
                            <span
                              className={`lab-avatar tone-${item.avatarTone}`}
                            >
                              {item.initial}
                            </span>
                            <strong>{item.patientName}</strong>
                          </div>
                        </td>
                        <td>
                          {item.age} / {item.gender}
                        </td>
                        <td>{item.testName}</td>
                        <td>{item.requestedOn}</td>
                        <td>
                          <span
                            className={`lab-status-badge ${getStatusBadgeClass(
                              item.status
                            )}`}
                          >
                            {item.status === "Critical" && (
                              <AlertTriangle size={12} />
                            )}
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="lab-action-group">
                            <button
                              type="button"
                              className="lab-icon-btn"
                              title="View Lab Test"
                              onClick={() => setViewRecord(item)}
                            >
                              <Eye size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom 3-Card Row */}
          <div className="lab-bottom-grid">
            {/* Test Workload (Today) */}
            <div className="lab-card">
              <div className="lab-subcard-head">
                <div className="lab-subcard-title">
                  <BarChart3 size={17} />
                  <h3>Test Workload</h3>
                  <span>(Today)</span>
                </div>
              </div>

              <div className="lab-workload-list">
                {workloadItems.map((item) => (
                  <div key={item.key} className="lab-workload-row">
                    <span className={`lab-workload-badge tone-${item.tone}`}>
                      {item.badge}
                    </span>
                    <span className="lab-workload-label">{item.label}</span>
                    <div className="lab-workload-track">
                      <div
                        className={`lab-workload-fill tone-${item.tone}`}
                        style={{
                          width: `${Math.round((item.count / item.max) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="lab-workload-count">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="lab-card">
              <div className="lab-subcard-head">
                <div className="lab-subcard-title">
                  <CalendarDays size={17} />
                  <h3>Today's Schedule</h3>
                </div>
                <button
                  type="button"
                  className="lab-view-all-btn"
                  onClick={() => setPillFilter("All")}
                >
                  View All <ArrowRight size={13} />
                </button>
              </div>

              <div className="lab-schedule-list">
                {scheduleItems.map((slot) => (
                  <div key={slot.id} className="lab-schedule-row">
                    <span className={`lab-dot tone-${slot.tone}`} />
                    <span className="lab-schedule-time">{slot.time}</span>
                    <span className="lab-schedule-test">{slot.test}</span>
                    <span className="lab-schedule-patient">{slot.patient}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Reports */}
            <div className="lab-card">
              <div className="lab-subcard-head">
                <div className="lab-subcard-title">
                  <FileText size={17} />
                  <h3>Recent Reports</h3>
                </div>
                <button
                  type="button"
                  className="lab-view-all-btn"
                  onClick={() => navigate("/reports")}
                >
                  View All <ArrowRight size={13} />
                </button>
              </div>

              <div className="lab-recent-list">
                {recentReports.map((rep) => (
                  <div key={rep.id} className="lab-recent-row">
                    <div className="lab-recent-info">
                      <strong>{rep.title}</strong>
                      <span>{rep.patient}</span>
                    </div>
                    <div className="lab-recent-actions">
                      <span className="lab-ready-pill">Ready</span>
                      <button
                        type="button"
                        className="lab-icon-btn"
                        title="Download Report"
                        onClick={() => handleDownloadReport(rep)}
                      >
                        <Download size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Receipt Bill Modal */}
      <ReceiptBillModal
        bill={buildLabBill(viewRecord)}
        onClose={() => setViewRecord(null)}
      />

      {toastMessage && (
        <div className="lab-toast" role="status">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
=======
import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Laboratory() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Laboratory</h1>
        <p>Manage lab tests, sample collection and results.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
>>>>>>> origin/main
    </section>
  );
}
