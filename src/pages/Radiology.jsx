<<<<<<< HEAD
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  Bone,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Disc,
  Download,
  Eye,
  FilePlus2,
  FileText,
  HeartPulse,
  MonitorCheck,
  Play,
  Ribbon,
  RotateCcw,
  Scan,
  Search,
  X,
} from "lucide-react";
import ReceiptBillModal from "../components/ReceiptBillModal";
import { INITIAL_RADIOLOGY_ORDERS as INITIAL_ORDERS } from "../data/diagnosticsData";
import { departments, doctorsByDepartment } from "./Dashboard";
import "./Radiology.css";

const RADIOLOGY_MODALITIES = [
  "X-Ray",
  "CT Scan",
  "MRI",
  "Ultrasound",
  "Mammography",
];

const RADIOLOGY_TESTS = [
  { label: "CT Abdomen", modality: "CT Scan" },
  { label: "CT Head", modality: "CT Scan" },
  { label: "X-Ray Chest (PA)", modality: "X-Ray" },
  { label: "X-Ray Knee", modality: "X-Ray" },
  { label: "USG Abdomen", modality: "Ultrasound" },
  { label: "USG Pelvis", modality: "Ultrasound" },
  { label: "MRI Brain", modality: "MRI" },
  { label: "MRI Spine", modality: "MRI" },
  { label: "Mammography Bilateral", modality: "Mammography" },
];

const STATUS_OPTIONS = [
  "All Status",
  "In Progress",
  "Completed",
  "Report Ready",
  "Urgent",
];

const KNOWN_PATIENTS = [
  {
    name: "Mrs. Ananya John",
    uhid: "123456-000201",
    mobile: "9876543210",
    visitId: "OPD-2026-412",
  },
  {
    name: "Mr. Karthick",
    uhid: "123456-000203",
    mobile: "9876543211",
    visitId: "OPD-2026-409",
  },
  {
    name: "Mr. Suresh David",
    uhid: "123456-000205",
    mobile: "9876543212",
    visitId: "IPD-2026-118",
  },
  {
    name: "Ms. Divya Prakash",
    uhid: "123456-000206",
    mobile: "9876543213",
    visitId: "OPD-2026-405",
  },
  {
    name: "Mrs. Priya Nair",
    uhid: "123456-000207",
    mobile: "9876543214",
    visitId: "OPD-2026-402",
  },
];

const MODALITY_META = [
  { key: "X-Ray", tone: "sky", Icon: Bone },
  { key: "CT Scan", tone: "purple", Icon: Disc },
  { key: "MRI", tone: "amber", Icon: Activity },
  { key: "Ultrasound", tone: "mint", Icon: HeartPulse },
  { key: "Mammography", tone: "rose", Icon: Ribbon },
];

const RADIOLOGY_TEST_FEES = {
  "CT Abdomen": 4500,
  "CT Head": 3200,
  "X-Ray Chest (PA)": 600,
  "X-Ray Knee": 650,
  "USG Abdomen": 1400,
  "USG Pelvis": 1300,
  "MRI Brain": 6500,
  "MRI Spine": 7000,
  "Mammography Bilateral": 2800,
};

function buildRadiologyBill(order) {
  if (!order) return null;
  const suffix = order.id.split("-").pop() || "0148";
  const slug = order.patientName
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s*/i, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ".");

  return {
    moduleName: "Radiology",
    orderId: order.id,
    receiptNo: `PAY/RAD/${suffix}`,
    transactionId: `TXNRAD${suffix}92`,
    paymentDate: order.requestedOn,
    paymentMode: "UPI (Google Pay)",
    patientName: order.patientName,
    uhid: order.uhid,
    department: order.department,
    doctor: order.requestedBy,
    patientEmail: `${slug || "patient"}@gmail.com`,
    items: [
      {
        description: `${order.testName} (${order.modality}) – Imaging Charge`,
        amount: RADIOLOGY_TEST_FEES[order.testName] || 1500,
      },
      {
        description: "Radiology Reporting & Film Fee",
        amount: 150,
      },
    ],
  };
}

const SCHEDULE_TIMES = ["10:00 AM", "10:30 AM", "11:15 AM", "12:00 PM"];
const SCHEDULE_TONES = ["sky", "amber", "mint", "purple"];

const INITIAL_FORM = {
  patientSearch: "",
  uhid: "",
  visitId: "",
  department: "",
  doctor: "",
  testName: "",
  priority: "Routine",
  indication: "",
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

function getStatusBadgeClass(status) {
  switch (status) {
    case "In Progress":
      return "is-progress";
    case "Completed":
      return "is-completed";
    case "Report Ready":
      return "is-ready";
    case "Urgent":
      return "is-urgent";
    default:
      return "is-progress";
  }
}

export default function Radiology() {
  const navigate = useNavigate();
  const dateInputRef = useRef(null);

  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formMsg, setFormMsg] = useState(null);

  const [selectedDate, setSelectedDate] = useState("2026-12-17");
  const [modalityFilter, setModalityFilter] = useState("All Modalities");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [pillFilter, setPillFilter] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [viewOrder, setViewOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  const totalRequestsCount = orders.length;
  const inProgressCount = orders.filter(
    (o) => o.status === "In Progress"
  ).length;
  const completedCount = orders.filter((o) => o.status === "Completed").length;
  const reportsReadyCount = orders.filter(
    (o) => o.status === "Report Ready"
  ).length;
  const urgentCount = orders.filter((o) => o.status === "Urgent").length;
  const pendingReportsCount = inProgressCount + urgentCount;

  const modalityWorkload = useMemo(() => {
    const counts = MODALITY_META.map((m) => ({
      ...m,
      count: orders.filter((o) => o.modality === m.key).length,
    }));
    const maxCount = Math.max(1, ...counts.map((c) => c.count));
    return counts.map((c) => ({ ...c, max: maxCount }));
  }, [orders]);

  const scheduleItems = useMemo(
    () =>
      orders.slice(0, 4).map((o, i) => ({
        id: o.id,
        time: SCHEDULE_TIMES[i] || "12:30 PM",
        test: o.testName,
        patient: o.patientName,
        tone: SCHEDULE_TONES[i % SCHEDULE_TONES.length],
      })),
    [orders]
  );

  const recentReports = useMemo(
    () =>
      orders
        .filter((o) => o.status === "Report Ready" || o.status === "Completed")
        .slice(0, 3)
        .map((o) => ({
          id: o.id,
          title: `${o.id} – ${o.testName}`,
          patient: o.patientName,
          testName: o.testName,
          status: o.status,
        })),
    [orders]
  );

  const availableDoctors = useMemo(() => {
    if (!form.department) return [];
    return doctorsByDepartment[form.department] || [];
  }, [form.department]);

  const patientMatches = useMemo(() => {
    const q = form.patientSearch.trim().toLowerCase();
    if (!q) return [];
    return KNOWN_PATIENTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [form.patientSearch]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((item) => {
      if (selectedDate && item.date !== selectedDate) return false;
      if (
        modalityFilter !== "All Modalities" &&
        item.modality !== modalityFilter
      ) {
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
          item.testName.toLowerCase().includes(q) ||
          item.requestedBy.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    orders,
    selectedDate,
    modalityFilter,
    statusFilter,
    pillFilter,
    searchQuery,
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToastMessage(""), 2600);
  };

  const handlePickPatient = (patient) => {
    setForm((prev) => ({
      ...prev,
      patientSearch: patient.name,
      uhid: patient.uhid,
      visitId: patient.visitId,
    }));
    setShowSuggestions(false);
    setFormMsg(null);
  };

  const handleClearForm = () => {
    setForm(INITIAL_FORM);
    setShowSuggestions(false);
    setFormMsg(null);
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    if (
      !form.patientSearch.trim() ||
      !form.visitId.trim() ||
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

    const addedCount = orders.length - INITIAL_ORDERS.length;
    const nextNum = 149 + addedCount;
    const cleanName = form.patientSearch.trim();
    const initial =
      cleanName
        .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s*/i, "")
        .charAt(0)
        .toUpperCase() || "P";
    const tones = ["rose", "mint", "sky", "amber", "lavender"];
    const testMeta = RADIOLOGY_TESTS.find((t) => t.label === form.testName);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newOrder = {
      id: `RAD-2026-0${nextNum}`,
      uhid: form.uhid.trim() || `123456-000${208 + addedCount}`,
      patientName: cleanName,
      initial,
      avatarTone: tones[addedCount % tones.length],
      visitId: form.visitId.trim(),
      department: form.department,
      testName: form.testName,
      modality: testMeta?.modality || "X-Ray",
      requestedBy: form.doctor,
      priority: form.priority,
      status: form.priority === "Urgent" ? "Urgent" : "In Progress",
      requestedOn: `${formatDatePill(selectedDate).replace(",", "")}, ${nowTime}`,
      date: selectedDate,
      indication:
        form.indication.trim() || "Diagnostic radiology imaging requested.",
    };

    setOrders((prev) => [newOrder, ...prev]);
    setForm(INITIAL_FORM);
    setFormMsg({
      type: "success",
      text: `Created ${newOrder.id} (${newOrder.testName}) for ${newOrder.patientName}.`,
    });
  };

  const handleDownloadReport = (item) => {
    const label = item.title || `${item.id} – ${item.testName}`;
    const content = [
      "BLOOM LIFE HOSPITAL - RADIOLOGY REPORT",
      "======================================",
      `Order ID   : ${item.id}`,
      `Report     : ${label}`,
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
    <section className="rad-page">
      {/* Header */}
      <header className="rad-header">
        <div>
          <p className="rad-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="rad-title">Radiology</h1>
        </div>
      </header>

      {/* 6 KPI Summary Cards */}
      <div className="rad-kpi-grid">
        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-purple">
            <Scan size={20} />
          </div>
          <div className="rad-kpi-copy">
            <span>Today's Requests</span>
            <div className="rad-kpi-val-row">
              <strong>{totalRequestsCount}</strong>
              <span className="rad-trend-pill">
                <ArrowUp size={11} />
                +18%
              </span>
            </div>
          </div>
        </div>

        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-sky">
            <Play size={19} />
          </div>
          <div className="rad-kpi-copy">
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
          </div>
        </div>

        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-mint">
            <CheckCircle2 size={20} />
          </div>
          <div className="rad-kpi-copy">
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>

        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-lavender">
            <FileText size={20} />
          </div>
          <div className="rad-kpi-copy">
            <span>Reports Ready</span>
            <strong>{reportsReadyCount}</strong>
          </div>
        </div>

        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-amber">
            <AlertTriangle size={20} />
          </div>
          <div className="rad-kpi-copy">
            <span>Urgent Cases</span>
            <strong>{urgentCount}</strong>
          </div>
        </div>

        <div className="rad-kpi-card">
          <div className="rad-kpi-icon tone-rose">
            <Clock size={20} />
          </div>
          <div className="rad-kpi-copy">
            <span>Pending Reports</span>
            <strong>{pendingReportsCount}</strong>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="rad-workspace">
        {/* Left: New Radiology Request */}
        <aside className="rad-card">
          <div className="rad-request-head">
            <span className="rad-request-head-icon">
              <FilePlus2 size={19} />
            </span>
            <h2 className="rad-card-title">New Radiology Request</h2>
          </div>

          <form className="rad-form" onSubmit={handleCreateRequest}>
            <div className="rad-field">
              <span>
                Patient <b>*</b>
              </span>
              <div className="rad-search-wrap">
                <input
                  type="text"
                  placeholder="Search by UHID / Name / Mobile"
                  value={form.patientSearch}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      patientSearch: e.target.value,
                    }));
                    setShowSuggestions(true);
                  }}
                />
                <span className="rad-search-icon">
                  <Search size={15} />
                </span>
              </div>

              {showSuggestions && patientMatches.length > 0 && (
                <div className="rad-suggestions">
                  {patientMatches.map((p) => (
                    <button
                      key={p.uhid}
                      type="button"
                      className="rad-suggestion-item"
                      onClick={() => handlePickPatient(p)}
                    >
                      <strong>{p.name}</strong>
                      <span>{p.uhid}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rad-field-row-two">
              <label className="rad-field">
                <span>UHID</span>
                <input
                  type="text"
                  placeholder="Auto fetch"
                  value={form.uhid}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, uhid: e.target.value }))
                  }
                />
              </label>

              <label className="rad-field">
                <span>
                  Visit / Admission ID <b>*</b>
                </span>
                <input
                  type="text"
                  placeholder="Enter ID"
                  value={form.visitId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, visitId: e.target.value }))
                  }
                />
              </label>
            </div>

            <div className="rad-field-row-two">
              <label className="rad-field">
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

              <label className="rad-field">
                <span>
                  Doctor <b>*</b>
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

            <label className="rad-field">
              <span>
                Modality / Test <b>*</b>
              </span>
              <select
                value={form.testName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, testName: e.target.value }))
                }
              >
                <option value="">Select Radiology Test</option>
                {RADIOLOGY_TESTS.map((t) => (
                  <option key={t.label} value={t.label}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="rad-field">
              <span>Priority</span>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, priority: e.target.value }))
                }
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="STAT">STAT</option>
              </select>
            </label>

            <label className="rad-field">
              <span>Clinical Indication</span>
              <textarea
                placeholder="Enter clinical details (optional)"
                value={form.indication}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, indication: e.target.value }))
                }
              />
            </label>

            {formMsg && (
              <p
                className={`rad-form-msg ${
                  formMsg.type === "error" ? "is-error" : "is-success"
                }`}
              >
                {formMsg.text}
              </p>
            )}

            <div className="rad-form-actions">
              <button
                type="button"
                className="rad-btn-clear"
                onClick={handleClearForm}
              >
                <RotateCcw size={14} />
                Clear
              </button>
              <button type="submit" className="rad-btn-create">
                <FileText size={14} />
                Create Request
              </button>
            </div>
          </form>
        </aside>

        {/* Right Column */}
        <div className="rad-right-col">
          {/* Radiology Orders Table Card */}
          <div className="rad-card">
            <div className="rad-list-head">
              <div className="rad-list-title-wrap">
                <span className="rad-list-icon">
                  <FileText size={18} />
                </span>
                <h2 className="rad-card-title">Radiology Orders</h2>
                <span className="rad-list-count">
                  ({filteredOrders.length} Records)
                </span>
              </div>

              <div className="rad-list-controls">
                <div
                  className="rad-date-pill"
                  onClick={() => dateInputRef.current?.showPicker?.()}
                >
                  <Calendar size={14} />
                  <span>{formatDatePill(selectedDate)}</span>
                  <input
                    ref={dateInputRef}
                    type="date"
                    className="rad-date-hidden"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>

                <select
                  className="rad-filter-select"
                  value={modalityFilter}
                  onChange={(e) => setModalityFilter(e.target.value)}
                  aria-label="Filter by modality"
                >
                  <option value="All Modalities">All Modalities</option>
                  {RADIOLOGY_MODALITIES.map((mod) => (
                    <option key={mod} value={mod}>
                      {mod}
                    </option>
                  ))}
                </select>

                <select
                  className="rad-filter-select"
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
                  className={`rad-search-toggle ${
                    showSearch ? "is-active" : ""
                  }`}
                  onClick={() => setShowSearch((prev) => !prev)}
                  title="Search orders"
                >
                  <Search size={15} />
                </button>
              </div>
            </div>

            {showSearch && (
              <div className="rad-inline-search">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search by Order ID, UHID, patient, test, or doctor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="rad-icon-btn"
                    style={{ border: 0, width: 22, height: 22 }}
                    onClick={() => setSearchQuery("")}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="rad-status-pills">
              <button
                type="button"
                className={`rad-status-pill pill-all ${
                  pillFilter === "All" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("All")}
              >
                All Orders ({totalRequestsCount})
              </button>
              <button
                type="button"
                className={`rad-status-pill pill-progress ${
                  pillFilter === "In Progress" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("In Progress")}
              >
                In Progress ({inProgressCount})
              </button>
              <button
                type="button"
                className={`rad-status-pill pill-completed ${
                  pillFilter === "Completed" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Completed")}
              >
                Completed ({completedCount})
              </button>
              <button
                type="button"
                className={`rad-status-pill pill-ready ${
                  pillFilter === "Report Ready" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Report Ready")}
              >
                Reports Ready ({reportsReadyCount})
              </button>
              <button
                type="button"
                className={`rad-status-pill pill-urgent ${
                  pillFilter === "Urgent" ? "is-active" : ""
                }`}
                onClick={() => setPillFilter("Urgent")}
              >
                Urgent ({urgentCount})
              </button>
            </div>

            <div className="rad-table-wrap">
              <table className="rad-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Order ID</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Test / Modality</th>
                    <th>Requested By</th>
                    <th>Status</th>
                    <th>Requested On</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="rad-empty">
                        No radiology orders match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order, idx) => (
                      <tr key={order.id}>
                        <td className="rad-col-idx">{idx + 1}</td>
                        <td className="rad-col-id">{order.id}</td>
                        <td className="rad-col-uhid">{order.uhid}</td>
                        <td>
                          <div className="rad-patient-cell">
                            <span
                              className={`rad-avatar tone-${order.avatarTone}`}
                            >
                              {order.initial}
                            </span>
                            <strong>{order.patientName}</strong>
                          </div>
                        </td>
                        <td>{order.testName}</td>
                        <td>{order.requestedBy}</td>
                        <td>
                          <span
                            className={`rad-status-badge ${getStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {order.status === "Urgent" && (
                              <AlertTriangle size={12} />
                            )}
                            {order.status === "Completed" && (
                              <CheckCircle2 size={12} />
                            )}
                            {order.status === "Report Ready" && (
                              <FileText size={12} />
                            )}
                            {order.status}
                          </span>
                        </td>
                        <td>{order.requestedOn}</td>
                        <td>
                          <div className="rad-action-group">
                            <button
                              type="button"
                              className="rad-icon-btn"
                              title="View Order"
                              onClick={() => setViewOrder(order)}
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
          <div className="rad-bottom-grid">
            {/* Modality Workload */}
            <div className="rad-card">
              <div className="rad-subcard-head">
                <div className="rad-subcard-title">
                  <MonitorCheck size={17} />
                  <h3>Modality Workload</h3>
                  <span>(Today)</span>
                </div>
              </div>

              <div className="rad-workload-list">
                {modalityWorkload.map(({ key, count, max, tone, Icon }) => (
                  <div key={key} className="rad-workload-row">
                    <span className={`rad-workload-icon tone-${tone}`}>
                      <Icon size={14} />
                    </span>
                    <span className="rad-workload-label">{key}</span>
                    <div className="rad-workload-track">
                      <div
                        className={`rad-workload-fill tone-${tone}`}
                        style={{
                          width: `${Math.round((count / max) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="rad-workload-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Today's Schedule */}
            <div className="rad-card">
              <div className="rad-subcard-head">
                <div className="rad-subcard-title">
                  <CalendarDays size={17} />
                  <h3>Today's Schedule</h3>
                </div>
                <button
                  type="button"
                  className="rad-view-all-btn"
                  onClick={() => setPillFilter("All")}
                >
                  View All <ArrowRight size={13} />
                </button>
              </div>

              <div className="rad-schedule-list">
                {scheduleItems.map((slot) => (
                  <div key={slot.id} className="rad-schedule-row">
                    <span className={`rad-dot tone-${slot.tone}`} />
                    <span className="rad-schedule-time">{slot.time}</span>
                    <span className="rad-schedule-test">{slot.test}</span>
                    <span className="rad-schedule-patient">{slot.patient}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Reports */}
            <div className="rad-card">
              <div className="rad-subcard-head">
                <div className="rad-subcard-title">
                  <FileText size={17} />
                  <h3>Recent Reports</h3>
                </div>
                <button
                  type="button"
                  className="rad-view-all-btn"
                  onClick={() => navigate("/reports")}
                >
                  View All <ArrowRight size={13} />
                </button>
              </div>

              <div className="rad-recent-list">
                {recentReports.map((rep) => (
                  <div key={rep.id} className="rad-recent-row">
                    <div className="rad-recent-info">
                      <strong>{rep.title}</strong>
                      <span>{rep.patient}</span>
                    </div>
                    <div className="rad-recent-actions">
                      <span className="rad-ready-pill">Ready</span>
                      <button
                        type="button"
                        className="rad-icon-btn"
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
        bill={buildRadiologyBill(viewOrder)}
        onClose={() => setViewOrder(null)}
      />

      {toastMessage && (
        <div className="rad-toast" role="status">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
        </div>
      )}
=======
import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Radiology() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Radiology</h1>
        <p>Track radiology requests, scans and reports.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
>>>>>>> origin/main
    </section>
  );
}
