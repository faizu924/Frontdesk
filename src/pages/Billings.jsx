<<<<<<< HEAD
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileText,
  FlaskConical,
  Layers,
  Mail,
  MoreVertical,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Stethoscope,
  Undo2,
  X,
} from "lucide-react";
import bloomLifeLogo from "/src/assets/logo.webp";
import { departments, doctorsByDepartment } from "./Dashboard";
import "./Billings.css";

const BILLINGS_STORAGE_KEY = "bloomlife-billings-state-v1";
const TODAY_ISO = "2026-12-17";

const BILL_TYPES = [
  { key: "OPD", label: "OPD", Icon: Stethoscope },
  { key: "IPD", label: "IPD", Icon: BedDouble },
  { key: "Investigation", label: "Investigation", Icon: FlaskConical },
  { key: "Procedure", label: "Procedure", Icon: Activity },
];

const PAYMENT_STATUSES = ["All Bills", "Paid", "Pending", "Refunded"];
const PAYMENT_MODES = ["UPI", "Card", "Cash"];
const AVATAR_TONES = ["rose", "mint", "amber", "lavender", "pink", "sky"];

const SERVICES_BY_TYPE = {
  OPD: [
    { name: "General Medicine Consultation", price: 500 },
    { name: "Gynaecology & OBG Consultation", price: 750 },
    { name: "Cardiology Specialist Consultation", price: 1200 },
    { name: "Orthopaedics Consultation", price: 800 },
    { name: "Paediatrics Consultation", price: 650 },
    { name: "ENT Specialist Consultation", price: 700 },
    { name: "Neurology Consultation", price: 1200 },
    { name: "Oncology Consultation", price: 1500 },
    { name: "Nephrology / Urology Consultation", price: 1000 },
    { name: "Pulmonology Consultation", price: 900 },
    { name: "Gastroenterology Consultation", price: 1000 },
    { name: "Psychiatry & Counselling Session", price: 1100 },
    { name: "Dental Consultation & Checkup", price: 500 },
    { name: "Reproductive Medicine / IVF Consultation", price: 1500 },
    { name: "Nutrition & Dietary Consultation", price: 600 },
    { name: "AYUSH Wellness Consultation", price: 550 },
    { name: "Follow-up Consultation", price: 400 },
    { name: "Emergency & Trauma Triage Assessment", price: 950 },
  ],
  IPD: [
    { name: "General Ward Bed Charges", price: 2500 },
    { name: "Semi-Private Room Charges", price: 4500 },
    { name: "Private Suite / Maternity Room Charges", price: 7500 },
    { name: "ICU / NICU / PICU Bed & Monitoring", price: 9500 },
    { name: "HDU / CCU Critical Care Charges", price: 7000 },
    { name: "Surgical Ward Post-Op Care", price: 5500 },
    { name: "Operation Theatre (OT) Charges", price: 15000 },
    { name: "Anaesthesiology Charges", price: 6500 },
    { name: "Nursing & Doctor Visit Charges", price: 1800 },
    { name: "Inpatient Pharmacy & Consumables", price: 4250 },
    { name: "Dialysis Session (IPD)", price: 3200 },
    { name: "Ambulance Emergency Transfer", price: 1500 },
  ],
  Investigation: [
    { name: "Complete Blood Count (CBC)", price: 450 },
    { name: "Blood Sugar (Fasting / PP)", price: 250 },
    { name: "HbA1c & Lipid Profile", price: 1100 },
    { name: "Liver & Kidney Function Test (LFT / KFT)", price: 1400 },
    { name: "Thyroid Profile (T3, T4, TSH)", price: 850 },
    { name: "Urine Routine & Culture", price: 550 },
    { name: "ECG (12-Lead)", price: 400 },
    { name: "2D Echocardiogram", price: 2200 },
    { name: "X-Ray (Chest / Limb)", price: 600 },
    { name: "Ultrasound (USG Abdomen / Pelvis)", price: 1500 },
    { name: "CT Scan (Plain / Contrast)", price: 4500 },
    { name: "MRI Scan", price: 6500 },
    { name: "Pulmonary Function Test (PFT)", price: 1200 },
  ],
  Procedure: [
    { name: "Minor Suturing & Wound Dressing", price: 1200 },
    { name: "IV Cannulation & Infusion", price: 450 },
    { name: "Nebulization & Oxygen Therapy", price: 500 },
    { name: "Dental Scaling & Restoration", price: 2200 },
    { name: "Physiotherapy & Rehabilitation Session", price: 900 },
    { name: "ENT Endoscopy Procedure", price: 3800 },
    { name: "Dialysis Session (OPD)", price: 2800 },
    { name: "Plaster Cast / Splint Application", price: 1800 },
    { name: "Vaccination & Immunization", price: 850 },
    { name: "Biopsy / Minor Excision", price: 4500 },
    { name: "IVF / IUI Procedure Package", price: 18000 },
  ],
};

const PATIENT_DIRECTORY = [
  {
    uhid: "123456-000001",
    name: "Mrs. Ananya John",
    mobile: "9876543210",
    visitId: "OPD-2026-001",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
  },
  {
    uhid: "123456-000003",
    name: "Mrs. Kavya Raj",
    mobile: "9876543211",
    visitId: "OPD-2026-002",
    department: "Cardiology",
    doctor: "Dr. Kumar",
  },
  {
    uhid: "123456-000201",
    name: "Mr. Ramesh Kumar",
    mobile: "9876543201",
    visitId: "IPD-2026-00201",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
  },
  {
    uhid: "123456-000004",
    name: "Ms. Divya Prakash",
    mobile: "9876543212",
    visitId: "OPD-2026-003",
    department: "Orthopaedics & Surgeries",
    doctor: "Dr. Senthil",
  },
  {
    uhid: "123456-000202",
    name: "Mrs. Priya Nair",
    mobile: "9876543202",
    visitId: "IPD-2026-00202",
    department: "Cardiology",
    doctor: "Dr. Kumar",
  },
  {
    uhid: "123456-000005",
    name: "Mrs. Harini Ramesh",
    mobile: "9876543213",
    visitId: "OPD-2026-004",
    department: "ENT & Surgeries",
    doctor: "Dr. Karthik",
  },
];

const INITIAL_BILLS = [
  {
    id: 1,
    billNo: "BILL-OPD-001",
    uhid: "123456-000001",
    visitId: "OPD-2026-001",
    patientName: "Mrs. Ananya John",
    mobile: "9876543210",
    type: "OPD",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
    items: [{ name: "OPD Consultation", qty: 1, amount: 750 }],
    subtotal: 750,
    discount: 0,
    amount: 750,
    status: "Paid",
    paymentMode: "UPI",
    date: "2026-12-17",
    time: "09:20 AM",
    avatarTone: "rose",
  },
  {
    id: 2,
    billNo: "BILL-OPD-002",
    uhid: "123456-000003",
    visitId: "OPD-2026-002",
    patientName: "Mrs. Kavya Raj",
    mobile: "9876543211",
    type: "OPD",
    department: "Cardiology",
    doctor: "Dr. Kumar",
    items: [{ name: "Cardiology Specialist Consultation", qty: 1, amount: 1200 }],
    subtotal: 1200,
    discount: 0,
    amount: 1200,
    status: "Paid",
    paymentMode: "Card",
    date: "2026-12-17",
    time: "09:45 AM",
    avatarTone: "mint",
  },
  {
    id: 3,
    billNo: "BILL-IPD-001",
    uhid: "123456-000201",
    visitId: "IPD-2026-00201",
    patientName: "Mr. Ramesh Kumar",
    mobile: "9876543201",
    type: "IPD",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
    items: [
      { name: "General Ward Bed Charges (Per Day)", qty: 3, amount: 10500 },
      { name: "Surgical Care & Nursing Package", qty: 1, amount: 14000 },
    ],
    subtotal: 24500,
    discount: 0,
    amount: 24500,
    status: "Pending",
    paymentMode: "—",
    date: "2026-12-17",
    time: "10:10 AM",
    avatarTone: "amber",
  },
  {
    id: 4,
    billNo: "BILL-OPD-003",
    uhid: "123456-000004",
    visitId: "OPD-2026-003",
    patientName: "Ms. Divya Prakash",
    mobile: "9876543212",
    type: "OPD",
    department: "Orthopaedics & Surgeries",
    doctor: "Dr. Senthil",
    items: [{ name: "Follow-up Consultation", qty: 1, amount: 500 }],
    subtotal: 500,
    discount: 0,
    amount: 500,
    status: "Paid",
    paymentMode: "Cash",
    date: "2026-12-17",
    time: "10:25 AM",
    avatarTone: "rose",
  },
  {
    id: 5,
    billNo: "BILL-IPD-002",
    uhid: "123456-000202",
    visitId: "IPD-2026-00202",
    patientName: "Mrs. Priya Nair",
    mobile: "9876543202",
    type: "IPD",
    department: "Cardiology",
    doctor: "Dr. Kumar",
    items: [
      { name: "ICU Room & Monitoring Charges", qty: 2, amount: 17000 },
      { name: "Inpatient Pharmacy & Consumables", qty: 1, amount: 1750 },
    ],
    subtotal: 18750,
    discount: 0,
    amount: 18750,
    status: "Pending",
    paymentMode: "—",
    date: "2026-12-17",
    time: "10:40 AM",
    avatarTone: "lavender",
  },
  {
    id: 6,
    billNo: "BILL-INV-001",
    uhid: "123456-000005",
    visitId: "OPD-2026-004",
    patientName: "Mrs. Harini Ramesh",
    mobile: "9876543213",
    type: "Investigation",
    department: "Radiology",
    doctor: "Dr. Nirmala",
    items: [{ name: "MRI Scan", qty: 1, amount: 6500 }],
    subtotal: 6500,
    discount: 500,
    amount: 6000,
    status: "Paid",
    paymentMode: "UPI",
    date: "2026-12-17",
    time: "11:05 AM",
    avatarTone: "sky",
  },
  {
    id: 7,
    billNo: "BILL-PRO-001",
    uhid: "123456-000006",
    visitId: "OPD-2026-005",
    patientName: "Ms. Nandhini Arun",
    mobile: "9876543214",
    type: "Procedure",
    department: "Dental",
    doctor: "Dr. Priya",
    items: [{ name: "Dental Scaling & Restoration", qty: 1, amount: 2500 }],
    subtotal: 2500,
    discount: 0,
    amount: 2500,
    status: "Refunded",
    paymentMode: "Card",
    date: "2026-12-17",
    time: "11:20 AM",
    avatarTone: "pink",
  },
  {
    id: 8,
    billNo: "BILL-OPD-004",
    uhid: "123456-000007",
    visitId: "OPD-2026-006",
    patientName: "Mrs. Sowmya Vijay",
    mobile: "9876543215",
    type: "OPD",
    department: "Gynaecology",
    doctor: "Dr. Meenakshi",
    items: [{ name: "OPD Consultation", qty: 1, amount: 750 }],
    subtotal: 750,
    discount: 0,
    amount: 750,
    status: "Paid",
    paymentMode: "UPI",
    date: "2026-12-16",
    time: "04:15 PM",
    avatarTone: "mint",
  },
];

function loadInitialBills() {
  try {
    const raw = window.localStorage.getItem(BILLINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore storage errors */
  }
  return INITIAL_BILLS;
}

function getInitial(name) {
  const cleaned = (name || "").replace(/^(Mrs\.|Ms\.|Mr\.|Dr\.)\s+/i, "").trim();
  return (cleaned.charAt(0) || "P").toUpperCase();
}

function formatINR(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusClass(status) {
  if (status === "Paid") return "is-paid";
  if (status === "Pending") return "is-pending";
  if (status === "Refunded") return "is-refunded";
  return "";
}

function typeClass(type) {
  if (type === "OPD") return "is-opd";
  if (type === "IPD") return "is-ipd";
  if (type === "Investigation") return "is-inv";
  return "is-pro";
}

const EMPTY_FORM = {
  type: "OPD",
  patientSearch: "",
  patientName: "",
  uhid: "",
  visitId: "",
  department: "",
  doctor: "",
  selectedService: "",
  unitAmount: "",
  items: [],
  gstPercent: 0,
};

export default function Billings() {
  const [bills, setBills] = useState(loadInitialBills);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);

  const [dateFilter, setDateFilter] = useState(TODAY_ISO);
  const [typeFilter, setTypeFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All Bills");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [activeBill, setActiveBill] = useState(null);
  const [collectMode, setCollectMode] = useState("UPI");
  const [printBill, setPrintBill] = useState(null);
  const [allPaymentsOpen, setAllPaymentsOpen] = useState(false);

  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BILLINGS_STORAGE_KEY, JSON.stringify(bills));
    } catch {
      /* ignore */
    }
  }, [bills]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  };

  const availableDoctors = useMemo(
    () => (form.department ? doctorsByDepartment[form.department] || [] : []),
    [form.department]
  );

  const serviceOptions = useMemo(
    () => SERVICES_BY_TYPE[form.type] || [],
    [form.type]
  );

  const patientSuggestions = useMemo(() => {
    const q = form.patientSearch.trim().toLowerCase();
    if (!q) return PATIENT_DIRECTORY;
    return PATIENT_DIRECTORY.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.uhid.toLowerCase().includes(q) ||
        p.mobile.toLowerCase().includes(q)
    );
  }, [form.patientSearch]);

  const subtotal = useMemo(() => {
    const itemsSum = form.items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    if (itemsSum > 0) return itemsSum;
    return Number(form.unitAmount || 0);
  }, [form.items, form.unitAmount]);

  const gstAmount = useMemo(
    () => Math.round((subtotal * Math.max(0, Number(form.gstPercent || 0))) / 100),
    [subtotal, form.gstPercent]
  );

  const totalAmount = useMemo(
    () => subtotal + gstAmount,
    [subtotal, gstAmount]
  );

  const dateBills = useMemo(
    () => (dateFilter ? bills.filter((b) => b.date === dateFilter) : bills),
    [bills, dateFilter]
  );

  const kpis = useMemo(() => {
    const paid = dateBills.filter((b) => b.status === "Paid");
    const pending = dateBills.filter((b) => b.status === "Pending");
    const refunded = dateBills.filter((b) => b.status === "Refunded");

    const collection = paid.reduce((sum, b) => sum + Number(b.amount || 0), 0);
    const refundTotal = refunded.reduce((sum, b) => sum + Number(b.amount || 0), 0);

    return {
      collection,
      totalCount: dateBills.length,
      paidCount: paid.length,
      pendingCount: pending.length,
      refundedCount: refunded.length,
      refundTotal,
    };
  }, [dateBills]);

  const filteredBills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dateBills.filter((b) => {
      if (typeFilter !== "All" && b.type !== typeFilter) return false;
      if (deptFilter !== "All" && b.department !== deptFilter) return false;
      if (statusFilter !== "All Bills" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.billNo.toLowerCase().includes(q) ||
        b.patientName.toLowerCase().includes(q) ||
        b.uhid.toLowerCase().includes(q) ||
        b.department.toLowerCase().includes(q)
      );
    });
  }, [dateBills, typeFilter, deptFilter, statusFilter, searchQuery]);

  const getBillTimestamp = (b) => {
    if (b.paidAt) return Number(b.paidAt);
    const [y, m, d] = (b.date || TODAY_ISO).split("-").map(Number);
    const match = (b.time || "").match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    let hours = 0;
    let mins = 0;
    if (match) {
      hours = Number(match[1]) % 12;
      if (match[3].toUpperCase() === "PM") hours += 12;
      mins = Number(match[2]);
    }
    return new Date(y, (m || 1) - 1, d || 1, hours, mins).getTime();
  };

  const recentPayments = useMemo(
    () =>
      bills
        .filter((b) => b.status === "Paid")
        .slice()
        .sort((a, b) => getBillTimestamp(b) - getBillTimestamp(a)),
    [bills]
  );

  const handleSelectPatient = (p) => {
    setForm((prev) => ({
      ...prev,
      patientSearch: p.name,
      patientName: p.name,
      uhid: p.uhid,
      visitId: p.visitId,
      department: p.department,
      doctor: p.doctor,
    }));
    setShowSuggestions(false);
    setFormError("");
  };

  const handleServiceSelect = (serviceName) => {
    const found = serviceOptions.find((s) => s.name === serviceName);
    setForm((prev) => ({
      ...prev,
      selectedService: serviceName,
      unitAmount: found ? String(found.price) : "",
    }));
  };

  const handleAddItem = () => {
    setFormError("");
    const serviceName = form.selectedService || `${form.type} Service`;
    const amount = Number(form.unitAmount || 0);
    if (!form.selectedService && amount <= 0) {
      setFormError("Select a service item or enter a valid charge amount.");
      return;
    }
    if (amount <= 0) {
      setFormError("Charge amount must be greater than ₹0.");
      return;
    }

    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { name: serviceName, qty: 1, amount },
      ],
      selectedService: "",
      unitAmount: "",
    }));
  };

  const handleRemoveItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleGenerateBill = (e) => {
    e.preventDefault();
    setFormError("");

    const resolvedName = (form.patientName || form.patientSearch).trim();
    if (!resolvedName || !form.visitId.trim() || !form.department || !form.doctor) {
      setFormError("Please fill all required fields marked with *.");
      return;
    }

    const finalItems =
      form.items.length > 0
        ? form.items
        : Number(form.unitAmount || 0) > 0
        ? [
            {
              name: form.selectedService || `${form.type} Charge`,
              qty: 1,
              amount: Number(form.unitAmount),
            },
          ]
        : [];

    if (finalItems.length === 0 || totalAmount <= 0) {
      setFormError("Please add at least one service charge to generate the bill.");
      return;
    }

    const prefix =
      form.type === "OPD"
        ? "OPD"
        : form.type === "IPD"
        ? "IPD"
        : form.type === "Investigation"
        ? "INV"
        : "PRO";
    const typeCount = bills.filter((b) => b.type === form.type).length + 1;
    const billNo = `BILL-${prefix}-${String(typeCount).padStart(3, "0")}`;
    const timeStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newBill = {
      id: Date.now(),
      billNo,
      uhid: form.uhid.trim() || `123456-${String(bills.length + 10).padStart(6, "0")}`,
      visitId: form.visitId.trim(),
      patientName: resolvedName,
      mobile: "9876500000",
      type: form.type,
      department: form.department,
      doctor: form.doctor,
      items: finalItems,
      subtotal,
      gstPercent: Math.max(0, Number(form.gstPercent || 0)),
      gstAmount,
      amount: totalAmount,
      status: "Pending",
      paymentMode: "—",
      date: dateFilter || TODAY_ISO,
      time: timeStr,
      avatarTone: AVATAR_TONES[bills.length % AVATAR_TONES.length],
    };

    setBills((prev) => [newBill, ...prev]);
    setForm({ ...EMPTY_FORM, type: form.type });
    showToast(`Generated ${newBill.billNo} (${formatINR(newBill.amount)}).`);
  };

  const handleCollectPayment = (billId) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const paidAt = now.getTime();
    setBills((prev) =>
      prev.map((b) =>
        b.id === billId
          ? {
              ...b,
              status: "Paid",
              paymentMode: collectMode,
              time: timeStr,
              paidAt,
            }
          : b
      )
    );
    setActiveBill(null);
    showToast(`Bill marked as Paid via ${collectMode}.`);
  };

  const handleRefundBill = (billId) => {
    setBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, status: "Refunded" } : b))
    );
    setActiveBill((prev) =>
      prev && prev.id === billId ? { ...prev, status: "Refunded" } : prev
    );
    showToast("Bill marked as Refunded.");
  };

  return (
    <main className="bill-page">
      {toast && (
        <div className="bill-toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="bill-header">
        <div>
          <p className="bill-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="bill-title">Billing</h1>
        </div>
      </header>

      {/* 5 KPI Summary Cards */}
      <section className="bill-kpi-grid" aria-label="Billing summary">
        <div className="bill-kpi-card">
          <span className="bill-kpi-icon tone-purple">
            <Layers size={20} />
          </span>
          <div className="bill-kpi-copy">
            <span>Today&apos;s Collection</span>
            <div className="bill-kpi-val-row">
              <strong>{formatINR(kpis.collection)}</strong>
              <span className="bill-growth-pill">↑ +12.5%</span>
            </div>
          </div>
        </div>

        <div className="bill-kpi-card">
          <span className="bill-kpi-icon tone-mint">
            <FileText size={20} />
          </span>
          <div className="bill-kpi-copy">
            <span>Bills Generated</span>
            <strong>{kpis.totalCount}</strong>
          </div>
        </div>

        <div className="bill-kpi-card">
          <span className="bill-kpi-icon tone-green">
            <CheckCircle2 size={20} />
          </span>
          <div className="bill-kpi-copy">
            <span>Paid Bills</span>
            <strong>{kpis.paidCount}</strong>
          </div>
        </div>

        <div className="bill-kpi-card">
          <span className="bill-kpi-icon tone-amber">
            <Clock size={20} />
          </span>
          <div className="bill-kpi-copy">
            <span>Pending Bills</span>
            <strong>{kpis.pendingCount}</strong>
          </div>
        </div>

        <div className="bill-kpi-card">
          <span className="bill-kpi-icon tone-rose">
            <Undo2 size={20} />
          </span>
          <div className="bill-kpi-copy">
            <span>Refunds</span>
            <strong>{formatINR(kpis.refundTotal)}</strong>
          </div>
        </div>
      </section>

      {/* Main Horizontal-Row Workspace */}
      <section className="bill-workspace">
        {/* Row 1: Generate Bill */}
        <article className="bill-card bill-form-card">
          <div className="bill-form-topbar">
            <div className="bill-form-head">
              <FileText size={18} className="bill-form-head-icon" />
              <h2 className="bill-card-title">Generate Bill</h2>
            </div>

            <div className="bill-type-tabs" role="tablist" aria-label="Bill type">
              {BILL_TYPES.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={form.type === key}
                  className={`bill-type-tab ${form.type === key ? "is-active" : ""}`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      type: key,
                      selectedService: "",
                      unitAmount: "",
                    }))
                  }
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <form className="bill-form" onSubmit={handleGenerateBill}>
            <div className="bill-form-grid-row">
              <div className="bill-field bill-autocomplete">
                <span>
                  Patient <b>*</b>
                </span>
                <div className="bill-search-input">
                  <input
                    type="text"
                    placeholder="Search by UHID / Name / Mobile"
                    value={form.patientSearch}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setForm((prev) => ({
                        ...prev,
                        patientSearch: e.target.value,
                        patientName: e.target.value,
                      }));
                      setShowSuggestions(true);
                    }}
                  />
                  <Search size={15} />
                </div>

                {showSuggestions && patientSuggestions.length > 0 && (
                  <div className="bill-suggestions">
                    {patientSuggestions.map((p) => (
                      <button
                        key={p.uhid}
                        type="button"
                        className="bill-suggestion-item"
                        onClick={() => handleSelectPatient(p)}
                      >
                        <strong>{p.name}</strong>
                        <span>
                          {p.uhid} · {p.visitId}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <label className="bill-field">
                <span>UHID</span>
                <input
                  type="text"
                  placeholder="Auto fetch"
                  value={form.uhid}
                  onChange={(e) => setForm((prev) => ({ ...prev, uhid: e.target.value }))}
                />
              </label>

              <label className="bill-field">
                <span>
                  Visit / Admission ID <b>*</b>
                </span>
                <input
                  type="text"
                  placeholder="Enter ID"
                  value={form.visitId}
                  onChange={(e) => setForm((prev) => ({ ...prev, visitId: e.target.value }))}
                />
              </label>

              <label className="bill-field">
                <span>
                  Department <b>*</b>
                </span>
                <select
                  value={form.department}
                  onChange={(e) => {
                    const dept = e.target.value;
                    const docs = doctorsByDepartment[dept] || [];
                    setForm((prev) => ({
                      ...prev,
                      department: dept,
                      doctor: docs[0] || "",
                    }));
                  }}
                >
                  <option value="">Select Department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>

              <label className="bill-field">
                <span>
                  Doctor <b>*</b>
                </span>
                <select
                  value={form.doctor}
                  onChange={(e) => setForm((prev) => ({ ...prev, doctor: e.target.value }))}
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

            <div className="bill-form-bottom-row">
              <div className="bill-field bill-service-col">
                <span>
                  Services / Charges <b>*</b>
                </span>
                <div className="bill-service-row">
                  <select
                    value={form.selectedService}
                    onChange={(e) => handleServiceSelect(e.target.value)}
                    aria-label="Service or item"
                  >
                    <option value="">Select service / item</option>
                    {serviceOptions.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name} (₹{s.price})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    className="bill-amt-input"
                    value={form.unitAmount}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, unitAmount: e.target.value }))
                    }
                    aria-label="Amount in rupees"
                  />

                  <button
                    type="button"
                    className="bill-add-item-btn"
                    onClick={handleAddItem}
                  >
                    <Plus size={14} />
                    <span>Add</span>
                  </button>
                </div>

                {form.items.length > 0 && (
                  <div className="bill-added-items">
                    {form.items.map((item, idx) => (
                      <div className="bill-added-item" key={`${item.name}-${idx}`}>
                        <span>
                          {item.name} × {item.qty}
                        </span>
                        <div>
                          <strong>{formatINR(item.amount)}</strong>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            aria-label="Remove item"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bill-totals-inline">
                <div className="bill-total-chip">
                  <span>Subtotal</span>
                  <strong>{formatINR(subtotal)}</strong>
                </div>

                <div className="bill-total-chip">
                  <span>GST (%)</span>
                  <div className="bill-gst-wrap">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="bill-discount-input"
                      value={form.gstPercent}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, gstPercent: e.target.value }))
                      }
                    />
                    <strong className="bill-gst-amt">{formatINR(gstAmount)}</strong>
                  </div>
                </div>

                <div className="bill-total-chip is-grand">
                  <span>Total Amount</span>
                  <strong>{formatINR(totalAmount)}</strong>
                </div>
              </div>

              <div className="bill-form-actions">
                <button
                  type="button"
                  className="bill-btn-clear"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    setFormError("");
                  }}
                >
                  <RotateCcw size={15} />
                  <span>Clear</span>
                </button>
                <button type="submit" className="bill-btn-generate">
                  <FileText size={15} />
                  <span>Generate Bill</span>
                </button>
              </div>
            </div>

            {formError && <p className="bill-form-error">{formError}</p>}
          </form>
        </article>

        {/* Row 2: Bills List */}
        <article className="bill-card bill-list-card">
            <div className="bill-list-top">
              <div className="bill-list-title">
                <FileText size={17} className="bill-list-icon" />
                <h2 className="bill-card-title">Bills List</h2>
                <span className="bill-list-subtitle">({filteredBills.length} Records)</span>
              </div>

              <div className="bill-list-filters">
                <label className="bill-date-filter" title="Filter by bill date">
                  <CalendarDays size={14} />
                  <input
                    type="date"
                    max={TODAY_ISO}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      className="bill-date-clear"
                      onClick={(e) => {
                        e.preventDefault();
                        setDateFilter("");
                      }}
                      title="Show all dates"
                    >
                      <X size={12} />
                    </button>
                  )}
                </label>

                <select
                  className="bill-filter-select"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  aria-label="Filter by bill type"
                >
                  <option value="All">All Bills</option>
                  {BILL_TYPES.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <select
                  className="bill-filter-select"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  aria-label="Filter by department"
                >
                  <option value="All">All Departments</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className={`bill-search-toggle ${searchOpen ? "is-active" : ""}`}
                  onClick={() => setSearchOpen((prev) => !prev)}
                  aria-label="Search bills"
                >
                  <Search size={15} />
                </button>
              </div>
            </div>

            <div className="bill-status-pills">
              {PAYMENT_STATUSES.map((st) => {
                const count =
                  st === "All Bills"
                    ? kpis.totalCount
                    : st === "Paid"
                    ? kpis.paidCount
                    : st === "Pending"
                    ? kpis.pendingCount
                    : kpis.refundedCount;
                return (
                  <button
                    key={st}
                    type="button"
                    className={`bill-status-pill ${statusClass(st)} ${
                      statusFilter === st ? "is-active" : ""
                    }`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>

            {searchOpen && (
              <div className="bill-list-search">
                <Search size={14} />
                <input
                  type="text"
                  placeholder="Search by Bill No., UHID, patient name, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="bill-search-clear"
                    onClick={() => setSearchQuery("")}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            )}

            <div className="bill-table-wrap">
              <table className="bill-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Bill No.</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Type</th>
                    <th>Department</th>
                    <th>Bill Amount</th>
                    <th>Payment Status</th>
                    <th>Payment Mode</th>
                    <th>Bill Date &amp; Time</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBills.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="bill-empty-row">
                        No bills match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredBills.map((item, idx) => (
                      <tr key={item.id}>
                        <td>{idx + 1}</td>
                        <td className="bill-col-no">{item.billNo}</td>
                        <td className="bill-col-uhid">{item.uhid}</td>
                        <td>
                          <div className="bill-patient-cell">
                            <span className={`bill-avatar tone-${item.avatarTone}`}>
                              {getInitial(item.patientName)}
                            </span>
                            <strong>{item.patientName}</strong>
                          </div>
                        </td>
                        <td>
                          <span className={`bill-type-badge ${typeClass(item.type)}`}>
                            {item.type}
                          </span>
                        </td>
                        <td className="bill-col-dept">{item.department}</td>
                        <td className="bill-col-amt">{formatINR(item.amount)}</td>
                        <td>
                          {item.status === "Pending" ? (
                            <button
                              type="button"
                              className={`bill-status-badge ${statusClass(item.status)} is-clickable`}
                              onClick={() => setActiveBill(item)}
                              title="Click to collect payment and mark as Paid"
                            >
                              {item.status}
                            </button>
                          ) : (
                            <span className={`bill-status-badge ${statusClass(item.status)}`}>
                              {item.status}
                            </span>
                          )}
                        </td>
                        <td>{item.paymentMode}</td>
                        <td className="bill-col-dt">
                          {formatDisplayDate(item.date)}, {item.time}
                        </td>
                        <td>
                          <div className="bill-row-actions">
                            <button
                              type="button"
                              className="bill-icon-btn"
                              title="View Bill"
                              onClick={() => setPrintBill(item)}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              className="bill-icon-btn"
                              title="Manage Bill"
                              onClick={() => setActiveBill(item)}
                            >
                              <MoreVertical size={14} />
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

          {/* Row 3: Recent Payments (Horizontal) */}
          <article className="bill-card bill-recent-card">
            <div className="bill-recent-head">
              <div className="bill-summary-title">
                <Clock size={17} className="bill-recent-icon" />
                <h2 className="bill-card-title">Recent Payments</h2>
              </div>
              <button
                type="button"
                className="bill-view-all"
                onClick={() => setAllPaymentsOpen(true)}
              >
                View All →
              </button>
            </div>

            <div className="bill-recent-list bill-recent-list-horizontal">
              {recentPayments.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="bill-recent-item"
                  onClick={() => setPrintBill(p)}
                >
                  <span className="bill-recent-check">
                    <CheckCircle2 size={15} />
                  </span>
                  <div className="bill-recent-copy">
                    <strong>
                      {p.billNo} — {formatINR(p.amount)}
                    </strong>
                    <span>
                      {p.patientName} • Paid via {p.paymentMode}
                    </span>
                  </div>
                  <span className="bill-recent-time">{p.time}</span>
                </button>
              ))}
            </div>
          </article>
      </section>

      {/* View / Collect Payment / Refund Modal */}
      {activeBill && (
        <div className="bill-modal-backdrop" onClick={() => setActiveBill(null)}>
          <div className="bill-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bill-modal-head">
              <div>
                <h3>{activeBill.billNo}</h3>
                <span className="bill-modal-sub">
                  {activeBill.patientName} · UHID: {activeBill.uhid}
                </span>
              </div>
              <button
                type="button"
                className="bill-modal-close"
                onClick={() => setActiveBill(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="bill-modal-body">
              <div className="bill-modal-meta">
                <p><strong>Type:</strong> {activeBill.type}</p>
                <p><strong>Department:</strong> {activeBill.department}</p>
                <p><strong>Doctor:</strong> {activeBill.doctor}</p>
                <p><strong>Status:</strong> {activeBill.status}</p>
              </div>

              <div className="bill-modal-items">
                {(activeBill.items || []).map((it, idx) => (
                  <div className="bill-modal-item-row" key={idx}>
                    <span>
                      {it.name} × {it.qty}
                    </span>
                    <strong>{formatINR(it.amount)}</strong>
                  </div>
                ))}
                {Number(activeBill.gstAmount || 0) > 0 && (
                  <div className="bill-modal-item-row">
                    <span>GST ({activeBill.gstPercent || 0}%)</span>
                    <strong>{formatINR(activeBill.gstAmount)}</strong>
                  </div>
                )}
                <div className="bill-modal-item-row is-total">
                  <strong>Total Amount</strong>
                  <strong>{formatINR(activeBill.amount)}</strong>
                </div>
              </div>

              {activeBill.status === "Pending" && (
                <div className="bill-collect-box">
                  <div className="bill-collect-modes">
                    <span>Payment Mode:</span>
                    {PAYMENT_MODES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`bill-mode-pill ${collectMode === m ? "is-active" : ""}`}
                        onClick={() => setCollectMode(m)}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="bill-btn-generate"
                    onClick={() => handleCollectPayment(activeBill.id)}
                  >
                    <CreditCard size={15} />
                    <span>Collect {formatINR(activeBill.amount)}</span>
                  </button>
                </div>
              )}

              {activeBill.status === "Paid" && (
                <div className="bill-modal-actions">
                  <button
                    type="button"
                    className="bill-btn-clear"
                    onClick={() => handleRefundBill(activeBill.id)}
                  >
                    <Undo2 size={15} />
                    <span>Process Refund</span>
                  </button>
                  <button
                    type="button"
                    className="bill-btn-generate"
                    onClick={() => {
                      setPrintBill(activeBill);
                      setActiveBill(null);
                    }}
                  >
                    <Printer size={15} />
                    <span>Print Receipt</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Print Receipt Modal (BloomLife Hospital Payment Receipt) */}
      {printBill && (
        <div
          className="bill-modal-backdrop bill-print-backdrop"
          onClick={() => setPrintBill(null)}
        >
          <div
            className="bill-modal bill-receipt-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bill-modal-no-print bill-receipt-toolbar">
              <span>Receipt Preview — {printBill.billNo}</span>
              <div className="bill-receipt-toolbar-actions">
                <button
                  type="button"
                  className="bill-btn-generate"
                  onClick={() => window.print()}
                >
                  <Printer size={15} />
                  <span>Print Receipt</span>
                </button>
                <button
                  type="button"
                  className="bill-modal-close"
                  onClick={() => setPrintBill(null)}
                  aria-label="Close receipt preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="pb-paper bill-receipt-sheet">
              {/* Top Header */}
              <div className="bill-rcp-header">
                <img
                  src={bloomLifeLogo}
                  alt="BloomLife Hospital"
                  className="bill-rcp-logo"
                />
                <div className="bill-rcp-title-wrap">
                  <h2>PAYMENT RECEIPT</h2>
                  <div className="bill-rcp-title-bar" />
                </div>
              </div>

              {/* Billed To & Receipt Meta */}
              <div className="bill-rcp-meta-grid">
                <div className="bill-rcp-left-col">
                  <div className="bill-rcp-block">
                    <h4>BILLED TO</h4>
                    <strong>{printBill.patientName}</strong>
                    <p>UHID: {printBill.uhid}</p>
                    <p>Visit / Admission ID: {printBill.visitId || "OPD-2026-001"}</p>
                    <p>Department: {printBill.department}</p>
                    <p>Consulting Doctor: {printBill.doctor}</p>
                  </div>

                  <div className="bill-rcp-block">
                    <h4>YOUR HOSPITAL</h4>
                    <strong>BloomLife Hospital</strong>
                    <p>123, Health City Road</p>
                    <p>Nungambakkam, Chennai - 600034</p>
                    <p>Tamil Nadu, India</p>
                    <p>+91 44 1234 5678</p>
                    <p>info@bloomlifehospital.com</p>
                    <p>www.bloomlifehospital.com</p>
                  </div>
                </div>

                <div className="bill-rcp-right-col">
                  <div className="bill-rcp-kv">
                    <span>Receipt No.</span>
                    <strong>: {printBill.billNo}</strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Transaction ID</span>
                    <strong>: TXN{String(printBill.id).padStart(9, "5").slice(-9)}</strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Payment Date &amp; Time</span>
                    <strong>
                      : {formatDisplayDate(printBill.date)}, {printBill.time}
                    </strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Payment Mode</span>
                    <strong>
                      : {printBill.paymentMode === "—" ? "Pending" : printBill.paymentMode}
                    </strong>
                  </div>
                  <div className="bill-rcp-divider" />
                </div>
              </div>

              {/* Charges Table */}
              <table className="bill-rcp-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Description</th>
                    <th>Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {(printBill.items && printBill.items.length > 0
                    ? printBill.items
                    : [{ name: `${printBill.type} Charges`, qty: 1, amount: printBill.amount }]
                  ).map((it, idx) => (
                    <tr key={`${it.name}-${idx}`}>
                      <td>{idx + 1}</td>
                      <td>
                        {it.name}
                        {it.qty > 1 ? ` (×${it.qty})` : ""}
                      </td>
                      <td>₹ {Number(it.amount || 0).toFixed(2)}</td>
                    </tr>
                  ))}
                  {Number(printBill.gstAmount || 0) > 0 && (
                    <tr>
                      <td>—</td>
                      <td>GST ({printBill.gstPercent || 0}%)</td>
                      <td>₹ {Number(printBill.gstAmount).toFixed(2)}</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>TOTAL AMOUNT</td>
                    <td>₹ {Number(printBill.amount || 0).toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>

              {/* Bottom Summary & Terms */}
              <div className="bill-rcp-bottom-grid">
                <div className="bill-rcp-summary">
                  <h4>PAYMENT SUMMARY</h4>
                  <div className="bill-rcp-kv">
                    <span>Amount Paid</span>
                    <strong>
                      : ₹ {printBill.status === "Paid" ? Number(printBill.amount).toFixed(2) : "0.00"}
                    </strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Payment Method</span>
                    <strong>
                      : {printBill.paymentMode === "—" ? "Pending" : printBill.paymentMode}
                    </strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Transaction ID</span>
                    <strong>: TXN{String(printBill.id).padStart(9, "5").slice(-9)}</strong>
                  </div>
                  <div className="bill-rcp-kv">
                    <span>Payment Status</span>
                    <strong className="bill-rcp-status-val">
                      : {printBill.status.toUpperCase()}
                    </strong>
                  </div>

                  <div className="bill-rcp-thankyou">
                    <h4>THANK YOU!</h4>
                    <p>Your payment has been received successfully.</p>
                    <p>We look forward to serving you.</p>
                  </div>
                </div>

                <div className="bill-rcp-terms">
                  <h4>TERMS &amp; CONDITIONS</h4>
                  <ul>
                    <li>This is a system generated receipt.</li>
                    <li>No signature is required.</li>
                    <li>For any queries, please contact us.</li>
                  </ul>

                  <div className="bill-rcp-mail-box">
                    <Mail size={18} />
                    <span>
                      We&apos;ve also sent the receipt to the patient&apos;s registered contact.
                    </span>
                  </div>

                  <div className="bill-rcp-sign">
                    <div className="bill-rcp-sign-line" />
                    <strong>Authorised Signatory</strong>
                    <span>BloomLife Hospital</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Payments Modal */}
      {allPaymentsOpen && (
        <div className="bill-modal-backdrop" onClick={() => setAllPaymentsOpen(false)}>
          <div className="bill-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bill-modal-head">
              <h3>All Paid Transactions ({recentPayments.length})</h3>
              <button
                type="button"
                className="bill-modal-close"
                onClick={() => setAllPaymentsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="bill-recent-list">
              {recentPayments.map((p) => (
                <div className="bill-recent-item" key={p.id}>
                  <span className="bill-recent-check">
                    <CheckCircle2 size={15} />
                  </span>
                  <div className="bill-recent-copy">
                    <strong>
                      {p.billNo} — {formatINR(p.amount)}
                    </strong>
                    <span>
                      {p.patientName} • Paid via {p.paymentMode}
                    </span>
                  </div>
                  <span className="bill-recent-time">{p.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
=======
import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Billings() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Billings</h1>
        <p>Create bills, review pending payments and manage receipts.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
    </section>
>>>>>>> origin/main
  );
}
