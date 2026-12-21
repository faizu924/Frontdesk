<<<<<<< HEAD
import React, { useEffect, useMemo, useRef, useState } from "react";
=======
import { useEffect, useMemo, useRef, useState } from "react";
>>>>>>> origin/main
import { ArrowLeft, Receipt, ChevronDown, FileDown, Mail, MessageCircle, Share2 } from "lucide-react";
import bloomLifeLogo from "../assets/logo.webp";
import "./PatientMedicalHistory.css";

/* ---------------------------------------------------------------------------
   PatientBill (inlined from the old project's components/PatientBill.jsx so
   this page needs no extra component file)
   --------------------------------------------------------------------------- */
/* ---------- helpers ---------- */

const formatBillMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

// Amount in words (Indian system): 2500 -> "Two Thousand Five Hundred Rupees Only".
const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const twoDigits = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ""}`);
const threeDigits = (n) => `${n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred${n % 100 ? " " : ""}` : ""}${twoDigits(n % 100)}`;
const amountInWords = (value) => {
  let n = Math.round(Number(value) || 0);
  if (n === 0) return "Zero Rupees Only";
  const parts = [];
  [[10000000, "Crore"], [100000, "Lakh"], [1000, "Thousand"]].forEach(([size, label]) => {
    if (n >= size) { parts.push(`${threeDigits(Math.floor(n / size))} ${label}`); n %= size; }
  });
  if (n > 0) parts.push(threeDigits(n));
  return `${parts.join(" ")} Rupees Only`;
};

/* ---------- one bill layout for each checkup type ---------- */
// Each checkup has its own heading, line items and details block.
// The line-item weights are split over the bill amount; the last item takes the remainder, so the items always add up.

const BILL_TYPES = {
  general: {
    title: "Consultation Bill",
    department: "General Medicine · OPD",
    items: [
      { name: "Consultation fee", detail: (v) => `General physician · ${v.doctor}`, weight: 0.6 },
      { name: "Vitals & physical examination", detail: () => "Blood pressure, sugar level, general examination", weight: 0.25 },
      { name: "Registration & facility charges", detail: () => "Front desk and hospital services", weight: 0.15 }
    ],
    info: (v) => [["Vitals recorded", (v.extra || []).join("  ·  ")], ["Examined by", v.doctor]]
  },
  blood: {
    title: "Laboratory Bill",
    department: "Pathology · Laboratory",
    items: [
      { name: "Sample collection", detail: () => "Venous blood draw", weight: 0.1 },
      { name: "Complete blood count (CBC)", detail: () => "Hb, RBC, WBC, platelet count", weight: 0.3 },
      { name: "Fasting blood sugar", detail: () => "Plasma glucose", weight: 0.2 },
      { name: "Lipid profile", detail: () => "Cholesterol, HDL, LDL, triglycerides", weight: 0.4 }
    ],
    info: (v, billNumber) => [["Sample ID", `LAB-${billNumber.replace("BL-", "")}`], ["Collected by", v.assistant], ["Test advised", v.recommendation]]
  },
  pregnancy: {
    title: "Antenatal & Scan Bill",
    department: "Obstetrics & Gynaecology",
    items: [
      { name: "Antenatal consultation", detail: (v) => `Obstetric review · ${v.doctor}`, weight: 0.4 },
      { name: "Obstetric ultrasound (baby scan)", detail: () => "Growth and foetal well-being scan", weight: 0.5 },
      { name: "Registration & facility charges", detail: () => "Front desk and hospital services", weight: 0.1 }
    ],
    info: (v) => [["Scan advised", v.recommendation], ["Scan reviewed by", v.assistant], ["Next visit", "Antenatal follow-up as advised"]]
  },
  hemoglobin: {
    title: "Laboratory Bill",
    department: "Pathology · Laboratory",
    items: [
      { name: "Sample collection", detail: () => "Venous blood draw", weight: 0.2 },
      { name: "Hemoglobin (Hb) estimation", detail: () => "Haemoglobin level in blood", weight: 0.6 },
      { name: "Report charges", detail: () => "Laboratory report and digital copy", weight: 0.2 }
    ],
    info: (v, billNumber) => [["Sample ID", `LAB-${billNumber.replace("BL-", "")}`], ["Collected by", v.assistant], ["Advice", v.recommendation]]
  },
  thyroid: {
    title: "Laboratory Bill",
    department: "Pathology · Laboratory",
    items: [
      { name: "Sample collection", detail: () => "Venous blood draw", weight: 0.1 },
      { name: "TSH", detail: () => "Thyroid stimulating hormone", weight: 0.4 },
      { name: "T3 & T4", detail: () => "Triiodothyronine and thyroxine", weight: 0.4 },
      { name: "Report charges", detail: () => "Laboratory report and digital copy", weight: 0.1 }
    ],
    info: (v, billNumber) => [["Sample ID", `LAB-${billNumber.replace("BL-", "")}`], ["Collected by", v.assistant], ["Follow-up", v.recommendation]]
  },
  vitamind: {
    title: "Laboratory Bill",
    department: "Pathology · Laboratory",
    items: [
      { name: "Sample collection", detail: () => "Venous blood draw", weight: 0.15 },
      { name: "Vitamin D (25-OH)", detail: () => "Serum vitamin D level", weight: 0.75 },
      { name: "Report charges", detail: () => "Laboratory report and digital copy", weight: 0.1 }
    ],
    info: (v, billNumber) => [["Sample ID", `LAB-${billNumber.replace("BL-", "")}`], ["Collected by", v.assistant], ["Advice", v.recommendation]]
  },
  sugar: {
    title: "Laboratory Bill",
    department: "Pathology · Laboratory",
    items: [
      { name: "Sample collection", detail: () => "Fasting and post-meal blood draw", weight: 0.2 },
      { name: "Fasting blood sugar", detail: () => "Plasma glucose", weight: 0.4 },
      { name: "Post-prandial blood sugar", detail: () => "Plasma glucose after a meal", weight: 0.4 }
    ],
    info: (v, billNumber) => [["Sample ID", `LAB-${billNumber.replace("BL-", "")}`], ["Collected by", v.assistant], ["Follow-up", v.recommendation]]
  },
  knee: {
    title: "Radiology & Orthopaedic Bill",
    department: "Orthopaedics · Radiology",
    items: [
      { name: "Orthopaedic consultation", detail: (v) => `Knee pain review · ${v.doctor}`, weight: 0.4 },
      { name: "X-ray knee (AP & lateral views)", detail: () => "Digital radiography", weight: 0.5 },
      { name: "Report & digital image charges", detail: () => "Radiologist report and image copy", weight: 0.1 }
    ],
    info: (v) => [["Investigation", v.recommendation], ["Radiographer", v.assistant], ["Follow-up", "Orthopaedic review as advised"]]
  }
};

const splitAmount = (config, total, visit) => {
  const amounts = [];
  let used = 0;
  config.items.forEach((item, i) => {
    const last = i === config.items.length - 1;
    const value = last ? total - used : Math.min(total - used, Math.round((total * item.weight) / 5) * 5);
    used += value;
    amounts.push(value);
  });
  return config.items.map((item, i) => ({ name: item.name, detail: item.detail(visit), amount: amounts[i] }));
};

/* ---------- component ---------- */

function PatientBill({ patient, bill, billNumber, kind, visit }) {
  const config = BILL_TYPES[kind] || BILL_TYPES.general;
  const paid = bill.billStatus === "Paid";
  const total = Number(bill.amount) || 0;
  const items = splitAmount(config, total, visit);
  const infoRows = config.info(visit, billNumber).filter(([, value]) => value);

  const [menuOpen, setMenuOpen] = useState(false);
  const shareRef = useRef(null);

  // Close the share menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (event) => { if (shareRef.current && !shareRef.current.contains(event.target)) setMenuOpen(false); };
    const onKey = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const summaryLines = [
    "Bloom Life Hospital",
    `${config.title} · ${billNumber}`,
    `Patient: ${patient.name} (UHID ${patient.uhid || "-"})`,
    `Service: ${bill.name} with ${bill.doctor || "the treating doctor"}`,
    `Bill date: ${bill.date || "-"}`,
    paid ? `Amount paid: ${formatBillMoney(total)} (Paid)` : `Amount to pay: ${formatBillMoney(total)} (Pending, due by ${bill.dueDate || "the due date"})`
  ];
  const shareText = summaryLines.join("\n");

  // "Download as PDF" opens the print dialog with only the bill; choose "Save as PDF" as the destination.
  const downloadPdf = () => {
    setMenuOpen(false);
    const previousTitle = document.title;
    const restore = () => { document.title = previousTitle; window.removeEventListener("afterprint", restore); };
    document.title = `${billNumber} - ${patient.name}`;
    window.addEventListener("afterprint", restore);
    setTimeout(() => window.print(), 60);
  };

  const shareWhatsApp = () => {
    setMenuOpen(false);
    let digits = String(patient.phone || "").replace(/\D/g, "");
    if (digits.length === 10) digits = `91${digits}`;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(shareText)}`, "_blank", "noopener");
  };

  const shareEmail = () => {
    setMenuOpen(false);
    const subject = `Bloom Life Hospital - ${config.title} ${billNumber}`;
    const body = `Dear ${patient.name},\n\nPlease find your bill details below.\n\n${shareText}\n\nRegards,\nBloom Life Hospital`;
    window.location.href = `mailto:${patient.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="pb-grid">
      {/* Left: Bloom Life Hospital bill summary */}
      <aside className="pb-summary" aria-label="Bill summary">
        <div className="pb-summary-head">
          <strong>Bloom Life Hospital</strong>
          <span>{billNumber}</span>
        </div>
        <dl>
          <div><dt>Patient</dt><dd>{patient.name}</dd></div>
          <div><dt>UHID</dt><dd>{patient.uhid || "—"}</dd></div>
          <div><dt>Service</dt><dd>{bill.name}</dd></div>
          <div><dt>Doctor</dt><dd>{bill.doctor || "—"}</dd></div>
          <div><dt>Service date</dt><dd>{bill.date || "—"}</dd></div>
          <div><dt>Due date</dt><dd>{bill.dueDate || "—"}</dd></div>
        </dl>
        <div className={`pb-summary-total ${paid ? "paid" : "pending"}`}>
          <span>{paid ? "Amount paid" : "Amount to pay"}</span>
          <strong>{formatBillMoney(total)}</strong>
          <em>{paid ? "Paid" : "Pending"}</em>
        </div>
      </aside>

      {/* Right: the professional bill */}
      <div className="pb-right">
        <div className="pb-toolbar">
          <div>
            <p>Bill Report · {visit.label}</p>
            <h2>{config.title}</h2>
          </div>
          <div className="pb-share" ref={shareRef}>
            <button type="button" className="pb-share-btn" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
              <Share2 size={15} /> Share <ChevronDown size={14} />
            </button>
            {menuOpen && (
              <div className="pb-share-menu" role="menu">
                <button type="button" role="menuitem" onClick={downloadPdf}><FileDown size={16} /> Download as PDF</button>
                <button type="button" role="menuitem" onClick={shareWhatsApp}><MessageCircle size={16} /> Share on WhatsApp</button>
                <button type="button" role="menuitem" onClick={shareEmail}><Mail size={16} /> Send by email</button>
              </div>
            )}
          </div>
        </div>

        <article className="pb-paper">
          <header className="pb-letterhead">
            <img src={bloomLifeLogo} alt="Bloom Life Hospital" />
            <address>
              <strong>Bloom Life Hospital</strong>
              T. Nagar, Chennai – 600017, Tamil Nadu<br />
              +91 44 0000 0000 · billing@bloomlife.example
            </address>
          </header>

          <div className="pb-title-row">
            <h3>{config.title}</h3>
            <span className={`pb-stamp ${paid ? "paid" : "pending"}`}>{paid ? "PAID" : "PAYMENT PENDING"}</span>
          </div>

          <div className="pb-meta">
            <div><span>Bill no.</span><strong>{billNumber}</strong></div>
            <div><span>Bill date</span><strong>{bill.date || "—"}</strong></div>
            <div><span>Due date</span><strong>{bill.dueDate || "—"}</strong></div>
            <div><span>Patient name</span><strong>{patient.name}</strong></div>
            <div><span>UHID</span><strong>{patient.uhid || "—"}</strong></div>
            <div><span>Age / Gender</span><strong>{patient.age ? `${patient.age} yrs` : "—"} / {patient.gender || "—"}</strong></div>
            <div><span>Doctor</span><strong>{bill.doctor || "—"}</strong></div>
            <div><span>Department</span><strong>{config.department}</strong></div>
            <div><span>Phone</span><strong>{patient.phone || "—"}</strong></div>
          </div>

          {infoRows.length > 0 && (
            <dl className="pb-info">
              {infoRows.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}

          <table className="pb-items">
            <thead>
              <tr><th className="num">#</th><th>Description</th><th className="qty">Qty</th><th className="amt">Rate (₹)</th><th className="amt">Amount (₹)</th></tr>
            </thead>
            <tbody>
              {items.map((item, i) => (
                <tr key={item.name}>
                  <td className="num">{i + 1}</td>
                  <td><strong>{item.name}</strong><small>{item.detail}</small></td>
                  <td className="qty">1</td>
                  <td className="amt">{item.amount.toLocaleString("en-IN")}</td>
                  <td className="amt">{item.amount.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pb-totals-row">
            <div className="pb-words">
              <span>Amount in words</span>
              <strong>{amountInWords(total)}</strong>
            </div>
            <table className="pb-totals">
              <tbody>
                <tr><td>Sub total</td><td>{formatBillMoney(total)}</td></tr>
                <tr><td>Tax (healthcare service)</td><td>Exempt</td></tr>
                <tr className="grand"><td>Total</td><td>{formatBillMoney(total)}</td></tr>
                <tr><td>Amount received</td><td>{formatBillMoney(paid ? total : 0)}</td></tr>
                <tr className="due"><td>Balance due</td><td>{formatBillMoney(paid ? 0 : total)}</td></tr>
              </tbody>
            </table>
          </div>

          <footer className="pb-foot">
            <div className="pb-terms">
              <strong>Terms</strong>
              <ul>
                <li>{paid ? "Payment received in full. Thank you." : `Please clear the balance by ${bill.dueDate || "the due date"} at the front desk.`}</li>
                <li>Keep this bill for insurance and reimbursement claims.</li>
                <li>This is a computer-generated bill and needs no signature.</li>
              </ul>
            </div>
            <div className="pb-sign"><span /><small>Authorised signatory</small></div>
          </footer>
        </article>
      </div>
    </div>
  );
}

const CHECKUPS = [
  {
    key: "general",
    subtitle: "Consultation",
    label: "General Checkup",
    issue: "General Checkup",
    doctor: "Dr. Kaviya",
    date: "12 Mar, 2026",
    time: "10:00 AM",
    notes: ["Patient history and current concerns reviewed", "General physical examination recorded", "Follow-up advice discussed"],
    extraLabel: "Vitals",
    extra: ["BP : 120/80 mmHg", "Sugar : Normal"],
    recommendation: "General Checkup",
    assistantLabel: "Doctor name",
    assistant: "Dr. Kaviya",
    result:
      "General checkup record: patient history and examination details are recorded for review. Replace this demo text with the verified consultation summary and measured findings from the patient's medical record.",
    imageKey: "general"
  },
  {
    key: "blood",
    subtitle: "Lab Report",
    label: "Blood Checkup",
    issue: "Blood Checkup",
    doctor: "Dr. Karthick",
    date: "12 Mar, 2026",
    time: "01:00 PM",
    notes: ["Blood sample collection recorded", "Laboratory report added for review", "Result interpretation to be confirmed by the treating doctor"],
    extraLabel: "Recommendation",
    extra: ["Blood Test Advised"],
    recommendation: "Blood Test Advised",
    assistantLabel: "Lab assistant name",
    assistant: "Faizul",
    result:
      "Blood checkup report: add the verified laboratory values and interpretation from the original blood report. This demo description is not a diagnosis and must be replaced with the signed laboratory result.",
    imageKey: "blood"
  },
  {
    key: "pregnancy",
    subtitle: "Scan Report",
    label: "Pregnancy Checkup",
    issue: "Pregnancy Checkup",
    doctor: "Dr. Sri Ram",
    date: "18 Feb, 2026",
    time: "01:00 PM",
    notes: ["Antenatal consultation details reviewed", "Ultrasound report added for review", "Next antenatal follow-up discussed"],
    extraLabel: "Recommendation",
    extra: ["Baby scan"],
    recommendation: "Baby scan",
    assistantLabel: "Lab assistant name",
    assistant: "Dr. Suruthi",
    result:
      "Pregnancy checkup report: add the verified gestational age, scan measurements and radiologist or obstetrician interpretation from the original ultrasound report. This preview is not a diagnostic interpretation.",
    imageKey: "pregnancy"
  },
  {
    key: "knee",
    subtitle: "Radiology Report",
    label: "Knee Pain Checkup",
    issue: "Knee Pain Checkup",
    doctor: "Dr. Suruthi",
    date: "12 Mar, 2026",
    time: "02:00 PM",
    notes: ["Knee pain and mobility history reviewed", "Knee X-ray report added for review", "Orthopaedic follow-up discussed"],
    extraLabel: "Recommendation",
    extra: ["Knee X-ray"],
    recommendation: "Knee X-ray",
    assistantLabel: "Lab assistant name",
    assistant: "Karthick",
    result:
      "Knee checkup report: add the radiologist's verified findings from the original knee X-ray and the treating clinician's assessment. This preview does not interpret the X-ray.",
    imageKey: "knee"
  },
  {
    key: "hemoglobin",
    subtitle: "Lab Report",
    label: "Hemoglobin Checkup",
    issue: "Hemoglobin Checkup",
    doctor: "Dr. Suruthi",
    date: "18 Feb, 2026",
    time: "01:00 PM",
    notes: ["Blood sample collected for hemoglobin level", "Laboratory report added for review", "Iron and diet advice discussed"],
    extraLabel: "Recommendation",
    extra: ["Iron Supplement Advised"],
    recommendation: "Iron Supplement Advised",
    assistantLabel: "Lab assistant name",
    assistant: "Faizul",
    result:
      "Hemoglobin checkup report: add the verified hemoglobin value and interpretation from the original laboratory report. This demo text is not a diagnosis and must be replaced with the signed laboratory result.",
    imageKey: "hemoglobin"
  },
  {
    key: "thyroid",
    subtitle: "Lab Report",
    label: "Thyroid Profile Checkup",
    issue: "Thyroid Profile (TSH)",
    doctor: "Dr. Suruthi",
    date: "12 Mar, 2026",
    time: "02:00 PM",
    notes: ["Thyroid symptoms and history reviewed", "TSH, T3 and T4 samples collected", "Report review discussed with the doctor"],
    extraLabel: "Recommendation",
    extra: ["Repeat TSH after 3 months"],
    recommendation: "Repeat TSH after 3 months",
    assistantLabel: "Lab assistant name",
    assistant: "Karthick",
    result:
      "Thyroid profile report: add the verified TSH, T3 and T4 values from the original laboratory report. This demo text is not a diagnosis and must be replaced with the signed laboratory result.",
    imageKey: "thyroid"
  },
  {
    key: "vitamind",
    subtitle: "Lab Report",
    label: "Vitamin D Checkup",
    issue: "Vitamin D Checkup",
    doctor: "Dr. Swetha",
    date: "05 Mar, 2026",
    time: "11:00 AM",
    notes: ["Vitamin D sample collected", "Laboratory report added for review", "Sunlight and diet advice discussed"],
    extraLabel: "Recommendation",
    extra: ["Vitamin D Supplement Advised"],
    recommendation: "Vitamin D Supplement Advised",
    assistantLabel: "Lab assistant name",
    assistant: "Faizul",
    result:
      "Vitamin D checkup report: add the verified 25-OH vitamin D value from the original laboratory report. This demo text is not a diagnosis and must be replaced with the signed laboratory result.",
    imageKey: "vitamind"
  },
  {
    key: "sugar",
    subtitle: "Lab Report",
    label: "Blood Sugar Checkup",
    issue: "Blood Sugar (Fasting & PP)",
    doctor: "Dr. Swetha",
    date: "28 Feb, 2026",
    time: "09:30 AM",
    notes: ["Fasting and post-meal samples collected", "Laboratory report added for review", "Diet and lifestyle advice discussed"],
    extraLabel: "Recommendation",
    extra: ["Repeat test after 3 months"],
    recommendation: "Repeat test after 3 months",
    assistantLabel: "Lab assistant name",
    assistant: "Karthick",
    result:
      "Blood sugar report: add the verified fasting and post-meal glucose values from the original laboratory report. This demo text is not a diagnosis and must be replaced with the signed laboratory result.",
    imageKey: "sugar"
  }
];

// Checkups listed for a patient. A patient can set its own list with `checkupKeys`;
// every other patient keeps the original four.
const DEFAULT_CHECKUP_KEYS = ["general", "blood", "pregnancy", "knee"];

function normalize(text = "") {
  return String(text).toLowerCase();
}

function detectKind(report = {}) {
  const value = normalize([report.name, report.title, report.issue, report.type, report.reportType].filter(Boolean).join(" "));
  if (/hemoglobin|haemoglobin/.test(value)) return "hemoglobin";
  if (/thyroid|tsh/.test(value)) return "thyroid";
  if (/vitamin d/.test(value)) return "vitamind";
  if (/blood sugar|glucose|hba1c/.test(value)) return "sugar";
  if (/pregnan|prenatal|antenatal|baby scan|ultrasound/.test(value)) return "pregnancy";
  if (/knee|kneel|x.?ray|joint pain/.test(value)) return "knee";
  if (/blood|cbc|haem|hemoglobin|glucose|sugar|lab report|laboratory/.test(value)) return "blood";
  if (/general|consultation|checkup/.test(value)) return "general";
  return null;
}

function findSource(patient, kind) {
  const reports = Array.isArray(patient?.reports) ? patient.reports : [];
  const visits = Array.isArray(patient?.visits) ? patient.visits : [];
  return [...reports, ...visits].find((item) => detectKind(item) === kind) || {};
}

function getPatientCheckups(patient) {
  const keys = Array.isArray(patient?.checkupKeys) ? patient.checkupKeys : DEFAULT_CHECKUP_KEYS;
  return keys.map((key) => CHECKUPS.find((item) => item.key === key)).filter(Boolean).map((base) => {
    const source = findSource(patient, base.key);
    const reportImages = patient?.reportImages || {};
    return {
      ...base,
      doctor: source.doctor || source.doctorName || source.provider || base.doctor,
      date: source.date || source.visitDate || base.date,
      time: source.time || source.visitTime || base.time,
      issue: source.issue || source.name || base.issue,
      notes: Array.isArray(source.notes) ? source.notes : base.notes,
      recommendation: source.recommendation || source.advice || base.recommendation,
      assistant: source.labAssistant || source.assistant || base.assistant,
      result: source.results || source.resultText || source.description || base.result,
      image: source.reportImage || source.imageUrl || source.image || reportImages[base.key] || null
    };
  });
}

const formatMoney = (value) =>
  typeof value === "number" ? `₹${value.toLocaleString("en-IN")}` : "—";

// Pending and paid totals always come from the patient's own bill records, so they tally with the bills.
const getBillTotals = (patient) =>
  (patient?.reports || []).reduce(
    (totals, report) => {
      const amount = Number(report.amount) || 0;
      if (report.billStatus === "Paid") totals.paid += amount;
      else totals.pending += amount;
      return totals;
    },
    { pending: 0, paid: 0 }
  );

// Bill number built from the patient's UHID and the position of the bill (stable, nothing random).
const getBillNumber = (patient, index) => {
  const tail = String(patient?.uhid || "").split("-").pop() || "000000";
  return `BL-${tail}-${String(index + 1).padStart(2, "0")}`;
};

export default function PatientMedicalHistory({ patient, reportIndex = 0, onBack }) {
  const visits = useMemo(() => getPatientCheckups(patient), [patient]);
<<<<<<< HEAD
  const [selectedKey, setSelectedKey] = useState("general");
  const [billIndex, setBillIndex] = useState(Number.isInteger(reportIndex) ? reportIndex : null);
=======
  const initialReportIndex = Number.isInteger(reportIndex) && reportIndex >= 0
    ? reportIndex
    : null;
  const initialReport = initialReportIndex === null
    ? null
    : patient?.reports?.[initialReportIndex];
  const [selectedKey, setSelectedKey] = useState(() =>
    initialReport ? detectKind(initialReport) : "general"
  );
  const [billIndex, setBillIndex] = useState(() =>
    initialReport ? initialReportIndex : null
  );
>>>>>>> origin/main
  const billRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
<<<<<<< HEAD
    const reports = Array.isArray(patient?.reports) ? patient.reports : [];
    const selectedReport = reports[reportIndex];
    const kind = selectedReport ? detectKind(selectedReport) : null;
    setSelectedKey(kind || "general");
    setBillIndex(selectedReport ? reportIndex : null);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [patient?.id, patient?.uhid, reportIndex]);
=======
    if (listRef.current) listRef.current.scrollTop = 0;
  }, []);
>>>>>>> origin/main

  // Clicking a visit shows the bill report of that visit and scrolls down to it.
  const openVisitBill = (visit) => {
    const reports = Array.isArray(patient?.reports) ? patient.reports : [];
    const index = reports.findIndex((report) => detectKind(report) === visit.key);
    setSelectedKey(visit.key);
    setBillIndex(index >= 0 ? index : null);
    requestAnimationFrame(() => {
      billRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  if (!patient) return null;

  const selected = visits.find((visit) => visit.key === selectedKey) || visits[0];
  const reportList = Array.isArray(patient.reports) ? patient.reports : [];
  const bill = Number.isInteger(billIndex) ? reportList[billIndex] : null;
  const numberedVisits = visits.map((visit, i) => ({ visit, number: i + 1 }));
  // Visits always stay in their normal order (Visit 1, Visit 2, ...).
  const orderedVisits = numberedVisits;
  const totals = getBillTotals(patient);
  const pending = totals.pending > 0 ? formatMoney(totals.pending) : "—";
  const completed = totals.paid > 0 ? formatMoney(totals.paid) : "—";

  return (
    <main className="pmh-page">
      <div className="pmh-heading">      
        {onBack && <button type="button" className="pmh-back" onClick={onBack}><ArrowLeft size={15} /> Back to Patient Management</button>}
      </div>

      <div className="pmh-layout">
        <aside className="pmh-patient-card">
          <div className="pmh-avatar pmh-avatar-initial" aria-label={patient.name || "Patient"}>
            {(String(patient.name || "").trim().charAt(0) || "?").toUpperCase()}
          </div>
          <h2>{patient.name}</h2>
          <p className="pmh-uhid">UHID: {patient.uhid || "—"}</p>
          <div className="pmh-patient-fields">
            <div><span>Appointment no</span><strong>{patient.appointment || "—"}</strong></div>
            <div><span>Doctor</span><strong>{patient.doctor || "—"}</strong></div>
            <div className={`pmh-field-wide pmh-money-cell ${completed !== "—" ? "paid" : ""}`}><span>Complete Payment</span><strong>{completed}</strong></div>
            <div className={`pmh-field-wide pmh-money-cell ${pending !== "—" ? "pending" : ""}`}><span>Pending Payment</span><strong className={pending !== "—" ? "pmh-money-pending" : ""}>{pending}</strong></div>
            <div className="pmh-field-wide"><span>Phone number</span><strong>{patient.phone || "—"}</strong></div>
            <div className="pmh-field-wide"><span>Email</span><strong>{patient.email || "—"}</strong></div>
          </div>
        </aside>

        <section className="pmh-history-card">
          <div className="pmh-tabs">
            <span className="pmh-tab active">General Checkup &amp; Reports</span>
          </div>

          <div className="pmh-visit-list" ref={listRef}>
            {orderedVisits.map(({ visit, number }) => {
              // Pending bill = red row. Paid (or nothing pending) = blue row. Checked for every patient and every visit.
              const visitBill = (Array.isArray(patient.reports) ? patient.reports : []).find((report) => detectKind(report) === visit.key);
              const visitBillClass = visitBill && visitBill.billStatus !== "Paid" ? "bill-pending" : "bill-paid";
              return (
              <button
                type="button"
                key={visit.key}
                className={`pmh-visit-row ${visitBillClass} ${selectedKey === visit.key ? "active" : ""}`}
                onClick={() => openVisitBill(visit)}
                aria-pressed={selectedKey === visit.key}
              >
                <div className="pmh-visit-title">
                  <div>
                    <strong>Visit {number} · {visit.label}</strong>
                    <small>{visit.subtitle}</small>
                  </div>
                  <span className="pmh-visit-doctor-date">{visit.doctor} <i /> {visit.date} <i /> {visit.time}</span>
                  <span className="pmh-visit-action">{selectedKey === visit.key ? "Selected" : "View details"}</span>
                </div>

                <div className="pmh-visit-columns">
                  <div><span>Doctor name</span><strong>{visit.doctor}</strong></div>
                  <div><span>Date &amp; Time</span><strong>{visit.date}</strong><small>{visit.time}</small></div>
                  <div><span>Issue</span><strong>{visit.issue}</strong></div>
                  <div className="pmh-notes-col"><span>Doctor Notes</span><ul>{visit.notes.map((note, noteIndex) => <li key={noteIndex}>{note}</li>)}</ul></div>
                  <div><span>{visit.extraLabel}</span>{visit.extra.map((line, lineIndex) => <strong className="pmh-extra-line" key={lineIndex}>{line}</strong>)}</div>
                </div>
              </button>
              );
            })}
          </div>
        </section>
      </div>

      <section className="pmh-bill-section" ref={billRef} key={`${selected.key}-${billIndex}`}>
        {bill ? (
          <PatientBill
            patient={patient}
            bill={bill}
            billNumber={getBillNumber(patient, billIndex)}
            kind={detectKind(bill) || selected.key}
            visit={selected}
          />
        ) : (
          <div className="pmh-report-card">
            <div className="pmh-report-copy">
              <p className="pmh-recommendation-label">Bill Report · {selected.label}</p>
              <h2>No bill for this visit</h2>
              <p className="pmh-result-text">No bill record is linked to this visit for {patient.name}.</p>
            </div>
            <div className="pmh-report-image pmh-bill-image">
              <div className="pmh-image-placeholder">
                <Receipt size={28} />
                <strong>No bill record</strong>
                <span>Bills appear here when a bill is added for this visit.</span>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}