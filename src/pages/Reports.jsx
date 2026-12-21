<<<<<<< HEAD
import { useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Filter,
  IndianRupee,
  PlusSquare,
  RotateCcw,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { patientCategories } from "../data/patients";
import { WARDS, buildAdmissions, toIsoDate } from "./ipdData";
import {
  INITIAL_LAB_RECORDS,
  INITIAL_RADIOLOGY_ORDERS as INITIAL_ORDERS,
} from "../data/diagnosticsData";
import "./Reports.css";

const DEFAULT_FILTERS = {
  search: "",
  reportType: "All Reports",
  department: "All Departments",
  date: "2026-03-20",
  status: "All Status",
};

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

function formatDateLabel(isoDate) {
  if (!isoDate) return "All Dates";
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

export default function Reports() {
  const dateInputRef = useRef(null);
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [graphMode, setGraphMode] = useState("hourly");
  const [activeReportModal, setActiveReportModal] = useState(null);

  const analytics = useMemo(() => {
    const allPatients = patientCategories.flatMap((cat) =>
      cat.patients.map((p) => ({
        ...p,
        categoryKey: cat.key,
        categoryLabel: cat.label,
      }))
    );

    const appointmentsGroup =
      patientCategories.find((c) => c.key === "appointments")?.patients || [];
    const opdGroup =
      patientCategories.find((c) => c.key === "opd")?.patients || [];
    const ipGroup =
      patientCategories.find((c) => c.key === "ip")?.patients || [];

    const admissions = buildAdmissions();
    const todayIso = toIsoDate();
    const activeAdmissions = admissions.filter(
      (a) =>
        a.admittedOn <= todayIso &&
        (a.dischargedOn === null || todayIso < a.dischargedOn)
    );
    const totalBeds = WARDS.reduce((sum, w) => sum + w.beds.length, 0);

    const labCompleted = INITIAL_LAB_RECORDS.filter(
      (r) => r.status === "Completed" || r.status === "Reports Ready"
    ).length;
    const labPending = INITIAL_LAB_RECORDS.length - labCompleted;
    const labCritical = INITIAL_LAB_RECORDS.filter(
      (r) => r.status === "Critical"
    ).length;

    const radCompleted = INITIAL_ORDERS.filter(
      (o) => o.status === "Completed" || o.status === "Report Ready"
    ).length;
    const radPending = INITIAL_ORDERS.length - radCompleted;
    const radUrgent = INITIAL_ORDERS.filter(
      (o) => o.status === "Urgent"
    ).length;

    const paidPatients = allPatients.filter((p) => p.payment === "Paid");
    const pendingPatients = allPatients.filter((p) => p.payment === "Pending");

    const paidCollection = paidPatients.reduce((sum, p) => sum + p.amount, 0);
    const pendingAmount = pendingPatients.reduce(
      (sum, p) => sum + p.pendingPayment,
      0
    );
    const totalRevenue = paidCollection + pendingAmount;

    const highPriorityCount = allPatients.filter(
      (p) => p.status === "High Priority"
    ).length;

    const consultationsCount = appointmentsGroup.length + opdGroup.length;
    const reportsClosedCount = labCompleted + radCompleted;
    const pendingReviewCount = labPending + radPending;
    const criticalCasesCount = highPriorityCount + labCritical + radUrgent;

    const hourlyBuckets = [
      { label: "11 Am", match: "11:" },
      { label: "12 Pm", match: "12:" },
      { label: "01 Pm", match: "01:" },
      { label: "02 Pm", match: "02:" },
      { label: "03 Pm", match: "03:" },
      { label: "04 Pm", match: "04:" },
    ];

    const hourlyPoints = hourlyBuckets.map((bucket) => ({
      time: bucket.label,
      value: allPatients.filter((p) => p.time.startsWith(bucket.match)).length,
    }));

    const categoryPoints = patientCategories.map((cat) => ({
      time:
        cat.key === "appointments"
          ? "Appt"
          : cat.key === "pending"
            ? "Pending"
            : cat.label.replace(" Patient", ""),
      value: cat.patients.length,
    }));

    const modulePoints = [
      { time: "Appt", value: appointmentsGroup.length },
      { time: "OPD", value: opdGroup.length },
      { time: "IPD", value: activeAdmissions.length },
      { time: "Lab", value: INITIAL_LAB_RECORDS.length },
      { time: "Rad", value: INITIAL_ORDERS.length },
    ];

    const paidPct = Math.round((paidPatients.length / allPatients.length) * 100);
    const pendingPct = 100 - paidPct;
    const bedOccPct = Math.round((activeAdmissions.length / totalBeds) * 100);
    const bedFreePct = 100 - bedOccPct;
    const diagTotal = INITIAL_LAB_RECORDS.length + INITIAL_ORDERS.length;
    const diagDonePct = Math.round((reportsClosedCount / diagTotal) * 100);
    const diagPendPct = 100 - diagDonePct;
    const apptSharePct = Math.round(
      (appointmentsGroup.length / allPatients.length) * 100
    );
    const opdSharePct = Math.round((opdGroup.length / allPatients.length) * 100);

    const reportCards = [
      {
        key: "appointment",
        title: "Appointment Report",
        description: `${consultationsCount} consultations scheduled`,
        summary:
          "Live summary of Appointments and OPD visits from the current front desk roster.",
        stats: [
          { label: "Appointments", value: String(appointmentsGroup.length) },
          { label: "OPD Visits", value: String(opdGroup.length) },
          { label: "High Priority", value: String(highPriorityCount) },
        ],
      },
      {
        key: "patient",
        title: "Patient Report",
        description: `${allPatients.length} registered records`,
        summary:
          "Live patient statistics across Appointments, OPD, IPD admissions, Referrals, and Pending Bills.",
        stats: [
          { label: "Total Records", value: String(allPatients.length) },
          {
            label: "Active IPD",
            value: `${activeAdmissions.length}/${totalBeds} beds`,
          },
          { label: "IP Patients", value: String(ipGroup.length) },
        ],
      },
      {
        key: "billing",
        title: "Billing Report",
        description: `${formatCurrency(paidCollection)} collected`,
        summary:
          "Real-time billing summary calculated from Paid and Pending patient accounts.",
        stats: [
          { label: "Paid Collection", value: formatCurrency(paidCollection) },
          { label: "Pending Bills", value: formatCurrency(pendingAmount) },
          { label: "Total Billed", value: formatCurrency(totalRevenue) },
        ],
      },
    ];

    return {
      allPatients,
      consultationsCount,
      reportsClosedCount,
      pendingReviewCount,
      paidCollection,
      totalPatientsCount: allPatients.length,
      criticalCasesCount,
      totalRevenue,
      reportCards,
      hourlyPoints,
      categoryPoints,
      modulePoints,
      paidPct,
      pendingPct,
      bedOccPct,
      bedFreePct,
      diagDonePct,
      diagPendPct,
      apptSharePct,
      opdSharePct,
      activeBedsCount: activeAdmissions.length,
      totalBeds,
    };
  }, []);

  const filteredRecords = useMemo(() => {
    const q = appliedFilters.search.trim().toLowerCase();
    return analytics.allPatients.filter((item) => {
      if (appliedFilters.reportType !== "All Reports") {
        if (
          appliedFilters.reportType === "Appointment Report" &&
          item.categoryKey !== "appointments" &&
          item.categoryKey !== "opd"
        ) {
          return false;
        }
        if (
          appliedFilters.reportType === "Patient Report" &&
          item.categoryKey !== "ip" &&
          item.categoryKey !== "referral"
        ) {
          return false;
        }
        if (
          appliedFilters.reportType === "Billing Report" &&
          item.payment !== "Pending" &&
          item.categoryKey !== "pending"
        ) {
          return false;
        }
      }

      if (
        appliedFilters.department !== "All Departments" &&
        item.categoryLabel !== appliedFilters.department
      ) {
        return false;
      }

      if (
        appliedFilters.status !== "All Status" &&
        item.status !== appliedFilters.status
      ) {
        return false;
      }

      if (q) {
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.uhid.toLowerCase().includes(q) ||
          item.condition.toLowerCase().includes(q) ||
          item.doctor.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [analytics.allPatients, appliedFilters]);

  const activeGraph = useMemo(() => {
    if (graphMode === "category") {
      return {
        points: analytics.categoryPoints,
        highlight: `${analytics.totalPatientsCount} Total`,
        caption: "Records across 5 patient categories",
      };
    }
    if (graphMode === "module") {
      return {
        points: analytics.modulePoints,
        highlight: `${analytics.activeBedsCount}/${analytics.totalBeds} Beds`,
        caption: "Active modules & IPD bed occupancy",
      };
    }
    return {
      points: analytics.hourlyPoints,
      highlight: `${analytics.paidPct}% Paid`,
      caption: `${analytics.consultationsCount} consultations in current roster`,
    };
  }, [analytics, graphMode]);

  const chartWidth = 640;
  const chartHeight = 210;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 34;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const maxChartValue = Math.max(
    10,
    Math.ceil(Math.max(...activeGraph.points.map((p) => p.value), 1) / 5) * 5
  );
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) =>
    Math.round(ratio * maxChartValue)
  );

  const plottedPoints = activeGraph.points.map((pt, idx) => {
    const x =
      activeGraph.points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (activeGraph.points.length - 1)) * plotW;
    const y = padTop + ((maxChartValue - pt.value) / maxChartValue) * plotH;
    return { ...pt, x, y };
  });

  const polylinePoints = plottedPoints.map((p) => `${p.x},${p.y}`).join(" ");

  const handleApply = (e) => {
    e.preventDefault();
    setAppliedFilters(draftFilters);
  };

  const handleClear = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
  };

  return (
    <section className="reports-page">
      {/* Header */}
      <header className="reports-header">
        <div>
          <p className="reports-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="reports-title">Reports</h1>
        </div>
      </header>

      {/* Horizontal Full-Width Filter Bar */}
      <form
        className="reports-card reports-filter-bar"
        onSubmit={handleApply}
      >
        <div className="reports-filter-row">
          <label className="reports-field">
            <span>Search (UHID / Patient Name)</span>
            <div className="reports-search-wrap">
              <input
                type="text"
                placeholder="Enter UHID, name, condition, or doctor"
                value={draftFilters.search}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }))
                }
              />
              <span className="reports-search-icon">
                <Search size={15} />
              </span>
            </div>
          </label>

          <label className="reports-field">
            <span>Report Type</span>
            <select
              value={draftFilters.reportType}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  reportType: e.target.value,
                }))
              }
            >
              <option value="All Reports">All Reports</option>
              <option value="Appointment Report">Appointment Report</option>
              <option value="Patient Report">Patient Report</option>
              <option value="Billing Report">Billing Report</option>
            </select>
          </label>

          <label className="reports-field">
            <span>Department</span>
            <select
              value={draftFilters.department}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  department: e.target.value,
                }))
              }
            >
              <option value="All Departments">All Departments</option>
              {patientCategories.map((cat) => (
                <option key={cat.key} value={cat.label}>
                  {cat.label}
                </option>
              ))}
            </select>
          </label>

          <div className="reports-field">
            <span>Date</span>
            <div
              className="reports-date-wrap"
              onClick={() => dateInputRef.current?.showPicker?.()}
            >
              <Calendar size={15} />
              <span>{formatDateLabel(draftFilters.date)}</span>
              <input
                ref={dateInputRef}
                type="date"
                className="reports-date-hidden"
                value={draftFilters.date}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    date: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <label className="reports-field">
            <span>Status</span>
            <select
              value={draftFilters.status}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
            >
              <option value="All Status">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="High Priority">High Priority</option>
              <option value="Payment Pending">Payment Pending</option>
            </select>
          </label>

          <div className="reports-filter-actions">
            <button
              type="button"
              className="reports-btn-clear"
              onClick={handleClear}
            >
              <RotateCcw size={14} />
              Clear
            </button>
            <button type="submit" className="reports-btn-apply">
              <Filter size={14} />
              Apply
            </button>
          </div>
        </div>
      </form>

      {/* Top Row: Report Cards + Medical Summary */}
      <div className="reports-top-grid">
        <div className="reports-card">
          <h2 className="reports-card-title">Report Cards</h2>
          <p className="reports-card-sub">
            View and analyze your live front desk data
          </p>

          <div className="reports-mini-grid">
            {analytics.reportCards.map((card) => (
              <div key={card.key} className="reports-mini-card">
                <div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </div>
                <button
                  type="button"
                  className="reports-view-btn"
                  onClick={() => setActiveReportModal(card)}
                >
                  View Report
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="reports-card">
          <h2 className="reports-card-title">Medical Summary</h2>
          <div className="reports-summary-list">
            <div className="reports-summary-row">
              <span>Consultation (Appointments + OPD)</span>
              <strong>{analytics.consultationsCount}</strong>
            </div>
            <div className="reports-summary-row">
              <span>Report Closed (Lab + Radiology)</span>
              <strong>{analytics.reportsClosedCount}</strong>
            </div>
            <div className="reports-summary-row">
              <span>Pending Review (Lab + Radiology)</span>
              <strong>{analytics.pendingReviewCount}</strong>
            </div>
            <div className="reports-summary-row">
              <span>Paid Collection</span>
              <strong>{formatCurrency(analytics.paidCollection)}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Report Overview + Total Patient Graph */}
      <div className="reports-card reports-mid-card">
        <div className="reports-overview-col">
          <h2 className="reports-card-title">Report Overview</h2>
          <p className="reports-card-sub">Current Front Desk Performance</p>

          <div className="reports-overview-list">
            <div className="reports-overview-row">
              <div className="reports-overview-left">
                <span className="reports-overview-icon tone-sky">
                  <UserCheck size={17} />
                </span>
                <span>Total Patients</span>
              </div>
              <strong className="reports-overview-val">
                {analytics.totalPatientsCount}
              </strong>
            </div>

            <div className="reports-overview-row">
              <div className="reports-overview-left">
                <span className="reports-overview-icon tone-purple">
                  <BarChart3 size={17} />
                </span>
                <span>Report Generated</span>
              </div>
              <strong className="reports-overview-val">
                {analytics.reportsClosedCount}
              </strong>
            </div>

            <div className="reports-overview-row">
              <div className="reports-overview-left">
                <span className="reports-overview-icon tone-mint">
                  <CheckCircle2 size={17} />
                </span>
                <span>Pending Reports</span>
              </div>
              <strong className="reports-overview-val">
                {analytics.pendingReviewCount}
              </strong>
            </div>

            <div className="reports-overview-row">
              <div className="reports-overview-left">
                <span className="reports-overview-icon tone-amber">
                  <PlusSquare size={17} />
                </span>
                <span>Critical / Urgent Cases</span>
              </div>
              <strong className="reports-overview-val">
                {analytics.criticalCasesCount}
              </strong>
            </div>

            <div className="reports-overview-row">
              <div className="reports-overview-left">
                <span className="reports-overview-icon tone-pink">
                  <IndianRupee size={17} />
                </span>
                <span>Total Billed Revenue</span>
              </div>
              <strong className="reports-overview-val is-revenue">
                {formatCurrency(analytics.totalRevenue)}
              </strong>
            </div>
          </div>
        </div>

        <div className="reports-graph-col">
          <div className="reports-graph-head">
            <h2 className="reports-card-title">Total Patient Graph</h2>
            <select
              className="reports-graph-select"
              value={graphMode}
              onChange={(e) => setGraphMode(e.target.value)}
              aria-label="Select graph breakdown"
            >
              <option value="hourly">Hourly Slots</option>
              <option value="category">By Category</option>
              <option value="module">By Module</option>
            </select>
          </div>

          <div className="reports-chart-box">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="reports-chart-svg"
              role="img"
              aria-label="Current patient distribution chart"
            >
              {yTicks.map((tick) => {
                const y =
                  padTop + ((maxChartValue - tick) / maxChartValue) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748b"
                      fontWeight="600"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {plottedPoints.map((pt) => (
                <g key={pt.time}>
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke="#eef2f7"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pt.x}
                    y={chartHeight - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#475569"
                    fontWeight="600"
                  >
                    {pt.time}
                  </text>
                </g>
              ))}

              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />

              {plottedPoints.map((pt) => (
                <g key={`${pt.time}-dot`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5.5"
                    fill="#ffffff"
                    stroke="#3b82f6"
                    strokeWidth="2.2"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#1d4ed8"
                    fontWeight="700"
                  >
                    {pt.value}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="reports-better-pill">
            <strong>{activeGraph.highlight}</strong>
            <span>{activeGraph.caption}</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Department Breakdown + Current Patient Records */}
      <div className="reports-bottom-grid">
        <div className="reports-card">
          <h2 className="reports-card-title">Department Breakdown</h2>
          <div className="reports-sunburst-wrap">
            <svg
              viewBox="0 0 360 360"
              className="reports-sunburst-svg"
              role="img"
              aria-label="Hospital activity breakdown"
            >
              <circle
                cx="180"
                cy="180"
                r="138"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="56"
              />
              <path
                d="M 180 42 A 138 138 0 0 0 112 60 L 136 104 A 88 88 0 0 1 180 92 Z"
                fill="#f8d7da"
              />

              {/* Inner 4 Quadrants */}
              <path
                d="M 180 180 L 180 92 A 88 88 0 0 0 92 180 Z"
                fill="#e11d48"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <path
                d="M 180 180 L 268 180 A 88 88 0 0 0 180 92 Z"
                fill="#65a30d"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <path
                d="M 180 180 L 92 180 A 88 88 0 0 0 180 268 Z"
                fill="#f97316"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <path
                d="M 180 180 L 180 268 A 88 88 0 0 0 268 180 Z"
                fill="#2563eb"
                stroke="#ffffff"
                strokeWidth="2"
              />

              {/* Inner Quadrant Labels */}
              <text
                x="138"
                y="148"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Appointments
              </text>
              <text
                x="222"
                y="144"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Lab &amp;
              </text>
              <text
                x="222"
                y="156"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Radiology
              </text>
              <text
                x="136"
                y="214"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Bed
              </text>
              <text
                x="136"
                y="226"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Occupancy
              </text>
              <text
                x="222"
                y="214"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Billing
              </text>
              <text
                x="222"
                y="226"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                Status
              </text>

              {/* Outer Ring Live Percentages */}
              <text
                x="140"
                y="62"
                textAnchor="middle"
                fill="#1e293b"
                fontSize="8.5"
                fontWeight="700"
              >
                Appt {analytics.apptSharePct}%
              </text>
              <text
                x="72"
                y="140"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                OPD {analytics.opdSharePct}%
              </text>

              <text
                x="224"
                y="64"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Ready {analytics.diagDonePct}%
              </text>
              <text
                x="286"
                y="142"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Pending {analytics.diagPendPct}%
              </text>

              <text
                x="68"
                y="226"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Occupied {analytics.bedOccPct}%
              </text>
              <text
                x="130"
                y="298"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Free {analytics.bedFreePct}%
              </text>

              <text
                x="292"
                y="226"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Paid {analytics.paidPct}%
              </text>
              <text
                x="226"
                y="300"
                textAnchor="middle"
                fill="#334155"
                fontSize="8.5"
                fontWeight="600"
              >
                Pending {analytics.pendingPct}%
              </text>
            </svg>
          </div>
        </div>

        <div className="reports-card">
          <div className="reports-appt-head">
            <h2 className="reports-card-title">Current Patient Records</h2>
            <span className="reports-appt-count">
              Showing {Math.min(5, filteredRecords.length)} of{" "}
              {filteredRecords.length} Records
            </span>
          </div>

          <div className="reports-appt-list">
            {filteredRecords.length === 0 ? (
              <div className="reports-empty">
                No patient records match your current filter criteria.
              </div>
            ) : (
              filteredRecords.slice(0, 5).map((item, idx) => (
                <div key={item.id} className="reports-appt-row">
                  <span className="reports-appt-idx">{idx + 1}</span>
                  <div className="reports-appt-cell">
                    <span>Name</span>
                    <strong>{item.name}</strong>
                  </div>
                  <div className="reports-appt-cell">
                    <span>UHID</span>
                    <strong>{item.uhid}</strong>
                  </div>
                  <div className="reports-appt-cell">
                    <span>Gender</span>
                    <strong>{item.gender}</strong>
                  </div>
                  <div className="reports-appt-cell">
                    <span>Department</span>
                    <strong>{item.categoryLabel}</strong>
                  </div>
                  <div className="reports-appt-cell">
                    <span>Patient Visit</span>
                    <strong>{item.condition}</strong>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* View Report Modal */}
      {activeReportModal && (
        <div
          className="reports-modal-backdrop"
          onClick={() => setActiveReportModal(null)}
        >
          <div
            className="reports-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="reports-modal-head">
              <h3 className="reports-modal-title">{activeReportModal.title}</h3>
              <button
                type="button"
                className="reports-modal-close"
                onClick={() => setActiveReportModal(null)}
                aria-label="Close report modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="reports-modal-body">
              <p>{activeReportModal.summary}</p>
              <div className="reports-modal-stats">
                {activeReportModal.stats.map((st) => (
                  <div key={st.label} className="reports-modal-stat">
                    <span>{st.label}</span>
                    <strong>{st.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
=======
import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Reports() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Reports</h1>
        <p>Review hospital activity and front desk reports.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
>>>>>>> origin/main
    </section>
  );
}
