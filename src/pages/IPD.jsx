<<<<<<< HEAD
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  FileText,
  LogOut,
  Pencil,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  UserPlus,
  Wrench,
  X,
} from "lucide-react";
import { departments, doctorsByDepartment } from "./Dashboard";
import PatientDetailsModal from "../components/ipd/PatientDetailsModal";
import TransferBedModal from "../components/ipd/TransferBedModal";
import DischargePatientModal from "../components/ipd/DischargePatientModal";
import {
  TODAY_ISO,
  WARDS,
  formatCurrentTimestamp,
  loadIpdState,
  saveIpdState,
} from "./ipdStore";
import "./IPD.css";

const GENDERS = ["Female", "Male", "Other"];
const ADMISSION_TYPES = ["Scheduled", "Emergency", "Transfer"];
const STATUS_FILTERS = ["All", "Admitted", "Discharge Ready", "Discharged"];
const AVATAR_TONES = ["rose", "mint", "amber", "lavender", "pink", "sky"];

const CURRENT_STAFF = { name: "Front Desk Officer", role: "Front Desk" };
const ALLOWED_ROLES = new Set(["Front Desk", "Nursing", "Admin"]);

function BedIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z" />
    </svg>
  );
}

function getInitial(name) {
  const cleaned = name.replace(/^(Mrs\.|Ms\.|Mr\.|Dr\.)\s+/i, "").trim();
  return (cleaned.charAt(0) || "P").toUpperCase();
}

function getShortName(name) {
  const cleaned = name.replace(/^(Mrs\.|Ms\.|Mr\.|Dr\.)\s+/i, "").trim();
  return cleaned.split(" ")[0] || cleaned;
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
  if (status === "Admitted") return "is-admitted";
  if (status === "Discharge Ready") return "is-discharge-ready";
  return "is-discharged";
}

const EMPTY_FORM = {
  patientMode: "new",
  existingId: "",
  name: "",
  uhid: "",
  age: "",
  gender: "",
  department: "",
  doctor: "",
  wardId: "",
  bedCode: "",
  admissionType: "Scheduled",
};

export default function IPD() {
  const [ipdState, setIpdState] = useState(() => loadIpdState());
  const { inpatients, maintenanceBeds, cleaningBeds } = ipdState;

  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [formNotice, setFormNotice] = useState("");

  // Single non-stacked modal controller: null | { type: 'details'|'transfer'|'discharge'|'print', patientId }
  const [modalState, setModalState] = useState(null);
  const [submittingAction, setSubmittingAction] = useState(false);
  const [toast, setToast] = useState(null);

  const nameInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const canManageBeds = ALLOWED_ROLES.has(CURRENT_STAFF.role);

  useEffect(() => {
    saveIpdState(ipdState);
  }, [ipdState]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message, tone = "success") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 3600);
  };

  const availableDoctors = useMemo(
    () => (form.department ? doctorsByDepartment[form.department] || [] : []),
    [form.department]
  );

  // Active occupied bed map (Admitted or Discharge Ready occupy a bed)
  const occupiedBedMap = useMemo(() => {
    const map = new Map();
    inpatients.forEach((p) => {
      if (p.status !== "Discharged") {
        map.set(`${p.wardId}-${p.bedCode}`, p);
      }
    });
    return map;
  }, [inpatients]);

  const availableBedsForWard = useMemo(() => {
    if (!form.wardId) return [];
    const ward = WARDS.find((w) => w.id === form.wardId);
    if (!ward) return [];
    return ward.beds
      .filter((bedCode) => {
        const key = `${ward.id}-${bedCode}`;
        return (
          !maintenanceBeds.includes(key) &&
          !cleaningBeds.includes(key) &&
          !occupiedBedMap.has(key)
        );
      })
      .map((bedCode) => {
        const idx = Number(bedCode.replace("B", ""));
        return {
          bedCode,
          label: `${ward.roomPrefix}${idx} / ${bedCode}`,
        };
      });
  }, [form.wardId, occupiedBedMap, maintenanceBeds, cleaningBeds]);

  const totalBedsCount = useMemo(
    () => WARDS.reduce((sum, w) => sum + w.beds.length, 0),
    []
  );

  const counts = useMemo(() => {
    const admitted = inpatients.filter((p) => p.status === "Admitted").length;
    const dischargeReady = inpatients.filter((p) => p.status === "Discharge Ready").length;
    const discharged = inpatients.filter((p) => p.status === "Discharged").length;
    const occupiedBeds = occupiedBedMap.size;
    const unavailableCount = maintenanceBeds.length + cleaningBeds.length;
    const availableBeds = Math.max(0, totalBedsCount - occupiedBeds - unavailableCount);
    const pendingBilling = inpatients.filter(
      (p) => (p.pendingBill || p.billingStatus === "Pending") && p.status !== "Discharged"
    ).length;

    return {
      total: inpatients.length,
      admitted,
      dischargeReady,
      discharged,
      occupiedBeds,
      availableBeds,
      pendingBilling,
    };
  }, [inpatients, occupiedBedMap, maintenanceBeds.length, cleaningBeds.length, totalBedsCount]);

  const filteredInpatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inpatients.filter((item) => {
      if (selectedDate && item.admittedOn !== selectedDate) return false;
      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.uhid.toLowerCase().includes(q) ||
        item.department.toLowerCase().includes(q) ||
        item.doctor.toLowerCase().includes(q) ||
        item.roomBed.toLowerCase().includes(q)
      );
    });
  }, [inpatients, selectedDate, statusFilter, searchQuery]);

  const activeModalPatient = useMemo(() => {
    if (!modalState?.patientId) return null;
    return inpatients.find((p) => p.id === modalState.patientId) || null;
  }, [modalState, inpatients]);

  const handleFieldChange = (field, value) => {
    setFormError("");
    setFormNotice("");
    setForm((prev) => {
      if (field === "department") {
        const docs = doctorsByDepartment[value] || [];
        return { ...prev, department: value, doctor: docs[0] || "" };
      }
      if (field === "wardId") {
        return { ...prev, wardId: value, bedCode: "" };
      }
      if (field === "patientMode") {
        return { ...EMPTY_FORM, patientMode: value };
      }
      if (field === "existingId") {
        const found = inpatients.find((item) => String(item.id) === String(value));
        if (!found) return { ...prev, existingId: value };
        return {
          ...prev,
          existingId: value,
          name: found.name,
          uhid: found.uhid,
          age: String(found.age),
          gender: found.gender === "F" ? "Female" : found.gender === "M" ? "Male" : "Other",
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setFormNotice("");
    setTimeout(() => nameInputRef.current?.focus(), 40);
  };

  const handleAdmitPatient = (event) => {
    event.preventDefault();
    setFormError("");
    setFormNotice("");

    const trimmedName = form.name.trim();
    const ageNum = Number(form.age);

    if (
      !trimmedName ||
      !form.age ||
      !form.gender ||
      !form.department ||
      !form.doctor ||
      !form.wardId ||
      !form.bedCode
    ) {
      setFormError("Please fill all required fields marked with *.");
      return;
    }

    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setFormError("Please enter a valid age between 0 and 120.");
      return;
    }

    const bedKey = `${form.wardId}-${form.bedCode}`;
    if (
      occupiedBedMap.has(bedKey) ||
      maintenanceBeds.includes(bedKey) ||
      cleaningBeds.includes(bedKey)
    ) {
      setFormError("Selected bed is no longer available. Please choose another bed.");
      return;
    }

    const ward = WARDS.find((w) => w.id === form.wardId);
    const bedIdx = Number(form.bedCode.replace("B", ""));
    const roomNumber = `${ward.roomPrefix}${bedIdx}`;
    const roomBed = `${roomNumber} / ${form.bedCode}`;
    const nextNum = inpatients.length + 201;
    const generatedUhid = form.uhid.trim() || `123456-${String(nextNum).padStart(6, "0")}`;
    const genderCode = form.gender === "Female" ? "F" : form.gender === "Male" ? "M" : "O";
    const { timePart, full } = formatCurrentTimestamp();

    const newAdmission = {
      id: Date.now(),
      ipdId: `IPD-2026-${String(nextNum).padStart(5, "0")}`,
      uhid: generatedUhid,
      name: trimmedName,
      age: ageNum,
      gender: genderCode,
      mobile: "9876500100",
      department: form.department,
      doctor: form.doctor,
      admittedOn: TODAY_ISO,
      admittedTime: timePart,
      wardId: form.wardId,
      wardName: ward.name,
      floor: ward.floor,
      roomNumber,
      bedCode: form.bedCode,
      roomBed,
      status: "Admitted",
      admissionType: form.admissionType,
      condition: form.department.split("&")[0].trim(),
      billingStatus: "Pending",
      totalBill: 15000,
      paidAmount: 0,
      doctorApproval: false,
      dischargeSummaryReady: false,
      pendingBill: true,
      avatarTone: AVATAR_TONES[inpatients.length % AVATAR_TONES.length],
      transferHistory: [],
      dischargedAt: null,
      dischargeRemarks: "",
    };

    setIpdState((prev) => ({
      ...prev,
      inpatients: [newAdmission, ...prev.inpatients],
      auditLogs: [
        {
          id: Date.now(),
          action: "ADMISSION",
          ipdId: newAdmission.ipdId,
          uhid: newAdmission.uhid,
          bed: roomBed,
          staff: CURRENT_STAFF.name,
          timestamp: full,
        },
        ...prev.auditLogs,
      ],
    }));

    setForm(EMPTY_FORM);
    setFormNotice(`Admitted ${newAdmission.name} to ${newAdmission.roomBed}.`);
  };

  const cycleStatus = (item) => {
    const order = ["Admitted", "Discharge Ready"];
    if (item.status === "Discharged") return;
    const next = order[(order.indexOf(item.status) + 1) % order.length];
    setIpdState((prev) => ({
      ...prev,
      inpatients: prev.inpatients.map((p) => (p.id === item.id ? { ...p, status: next } : p)),
    }));
  };

  const selectAvailableBed = (wardId, bedCode) => {
    setForm((prev) => ({ ...prev, wardId, bedCode }));
    setFormError("");
    setFormNotice(`Selected bed ${bedCode} in ${WARDS.find((w) => w.id === wardId)?.name}.`);
    nameInputRef.current?.focus();
  };

  const markCleaningBedAvailable = (bedKey, label) => {
    if (!canManageBeds) return;
    const { full } = formatCurrentTimestamp();
    setIpdState((prev) => ({
      ...prev,
      cleaningBeds: prev.cleaningBeds.filter((k) => k !== bedKey),
      auditLogs: [
        {
          id: Date.now(),
          action: "BED_CLEANING_COMPLETE",
          bed: label,
          staff: CURRENT_STAFF.name,
          timestamp: full,
        },
        ...prev.auditLogs,
      ],
    }));
    setModalState(null);
    showToast(`${label} marked Available.`);
  };

  const markMaintenanceBedAvailable = (bedKey, label) => {
    if (!canManageBeds) return;
    const { full } = formatCurrentTimestamp();
    setIpdState((prev) => ({
      ...prev,
      maintenanceBeds: prev.maintenanceBeds.filter((k) => k !== bedKey),
      auditLogs: [
        {
          id: Date.now(),
          action: "BED_MAINTENANCE_COMPLETE",
          bed: label,
          staff: CURRENT_STAFF.name,
          timestamp: full,
        },
        ...prev.auditLogs,
      ],
    }));
    setModalState(null);
    showToast(`${label} maintenance completed and marked Available.`);
  };

  const markBedMaintenance = (bedKey, label) => {
    if (!canManageBeds) return;
    const { full } = formatCurrentTimestamp();
    setIpdState((prev) => ({
      ...prev,
      maintenanceBeds: prev.maintenanceBeds.includes(bedKey)
        ? prev.maintenanceBeds
        : [...prev.maintenanceBeds, bedKey],
      auditLogs: [
        {
          id: Date.now(),
          action: "BED_MAINTENANCE_START",
          bed: label,
          staff: CURRENT_STAFF.name,
          timestamp: full,
        },
        ...prev.auditLogs,
      ],
    }));
    setForm((prev) =>
      `${prev.wardId}-${prev.bedCode}` === bedKey ? { ...prev, bedCode: "" } : prev
    );
    setModalState(null);
    showToast(`${label} marked under Maintenance.`);
  };

  // Atomic Bed Transfer handler
  const handleConfirmTransfer = ({ patient, targetBed, reason, authorizedBy }) => {
    if (submittingAction || !canManageBeds) return;
    setSubmittingAction(true);

    const { datePart, timePart, full } = formatCurrentTimestamp();
    const prevKey = `${patient.wardId}-${patient.bedCode}`;
    const targetKey = targetBed.key;

    // Atomic validation inside state updater to prevent double booking
    let transferError = "";
    setIpdState((prev) => {
      const targetOccupied = prev.inpatients.some(
        (p) => p.status !== "Discharged" && `${p.wardId}-${p.bedCode}` === targetKey
      );
      if (
        targetOccupied ||
        prev.maintenanceBeds.includes(targetKey) ||
        prev.cleaningBeds.includes(targetKey)
      ) {
        transferError = "Destination bed is no longer available.";
        return prev;
      }

      const transferRecord = {
        fromBed: patient.roomBed,
        toBed: targetBed.roomBed,
        reason,
        authorizedBy,
        staff: CURRENT_STAFF.name,
        date: datePart,
        time: timePart,
      };

      const nextInpatients = prev.inpatients.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              wardId: targetBed.wardId,
              wardName: targetBed.wardName,
              floor: targetBed.floor,
              roomNumber: targetBed.roomNumber,
              bedCode: targetBed.bedCode,
              roomBed: targetBed.roomBed,
              transferHistory: [...(p.transferHistory || []), transferRecord],
            }
          : p
      );

      // Release previous bed to Cleaning status according to hospital policy
      const nextCleaning = prev.cleaningBeds.includes(prevKey)
        ? prev.cleaningBeds
        : [...prev.cleaningBeds, prevKey];

      return {
        ...prev,
        inpatients: nextInpatients,
        cleaningBeds: nextCleaning,
        auditLogs: [
          {
            id: Date.now(),
            action: "BED_TRANSFER",
            ipdId: patient.ipdId,
            uhid: patient.uhid,
            fromBed: patient.roomBed,
            toBed: targetBed.roomBed,
            reason,
            authorizedBy,
            staff: CURRENT_STAFF.name,
            timestamp: full,
          },
          ...prev.auditLogs,
        ],
      };
    });

    setSubmittingAction(false);
    if (transferError) {
      showToast(transferError, "error");
      return;
    }

    setModalState(null);
    showToast("Patient transferred successfully.");
  };

  // Atomic Discharge handler
  const handleConfirmDischarge = ({
    patient,
    dischargeTimestamp,
    remarks,
    markCleanImmediately,
    settledAmount,
  }) => {
    if (submittingAction || !canManageBeds) return;
    setSubmittingAction(true);

    const releasedBedKey = `${patient.wardId}-${patient.bedCode}`;

    setIpdState((prev) => {
      const nextInpatients = prev.inpatients.map((p) =>
        p.id === patient.id
          ? {
              ...p,
              status: "Discharged",
              paidAmount: settledAmount,
              billingStatus: "Paid",
              pendingBill: false,
              doctorApproval: true,
              dischargeSummaryReady: true,
              dischargedAt: dischargeTimestamp,
              dischargeRemarks: remarks,
            }
          : p
      );

      const nextCleaning = markCleanImmediately
        ? prev.cleaningBeds.filter((k) => k !== releasedBedKey)
        : prev.cleaningBeds.includes(releasedBedKey)
        ? prev.cleaningBeds
        : [...prev.cleaningBeds, releasedBedKey];

      return {
        ...prev,
        inpatients: nextInpatients,
        cleaningBeds: nextCleaning,
        auditLogs: [
          {
            id: Date.now(),
            action: "PATIENT_DISCHARGE",
            ipdId: patient.ipdId,
            uhid: patient.uhid,
            bed: patient.roomBed,
            remarks,
            staff: CURRENT_STAFF.name,
            timestamp: dischargeTimestamp,
          },
          ...prev.auditLogs,
        ],
      };
    });

    setSubmittingAction(false);
    setModalState(null);
    showToast("Patient discharged successfully.");
  };

  return (
    <main className="ipd-page">
      {/* Toast notification */}
      {toast && (
        <div
          className={`ipd-toast ${toast.tone === "error" ? "is-error" : "is-success"}`}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="ipd-header">
        <div>
          <p className="ipd-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1 className="ipd-title">IPD</h1>
        </div>
      </header>

      {/* 5 KPI Summary Cards */}
      <section className="ipd-kpi-grid" aria-label="IPD summary">
        <div className="ipd-kpi-card">
          <span className="ipd-kpi-icon tone-purple">
            <BedIcon size={20} />
          </span>
          <div className="ipd-kpi-copy">
            <span>Total Admitted</span>
            <strong>{counts.admitted + counts.dischargeReady}</strong>
          </div>
        </div>

        <div className="ipd-kpi-card">
          <span className="ipd-kpi-icon tone-mint">
            <BedIcon size={20} />
          </span>
          <div className="ipd-kpi-copy">
            <span>Occupied Beds</span>
            <strong>{counts.occupiedBeds}</strong>
          </div>
        </div>

        <div className="ipd-kpi-card">
          <span className="ipd-kpi-icon tone-sky">
            <BedIcon size={20} />
          </span>
          <div className="ipd-kpi-copy">
            <span>Available Beds</span>
            <strong>{counts.availableBeds}</strong>
          </div>
        </div>

        <div className="ipd-kpi-card">
          <span className="ipd-kpi-icon tone-rose">
            <LogOut size={19} />
          </span>
          <div className="ipd-kpi-copy">
            <span>Discharges</span>
            <strong>{counts.discharged}</strong>
          </div>
        </div>

        <div className="ipd-kpi-card">
          <span className="ipd-kpi-icon tone-lavender">
            <FileText size={19} />
          </span>
          <div className="ipd-kpi-copy">
            <span>Pending Billing</span>
            <strong>{counts.pendingBilling}</strong>
          </div>
        </div>
      </section>

      {/* Main 2-Column Workspace */}
      <section className="ipd-workspace">
        {/* Left: Admit / Register IPD */}
        <article className="ipd-card ipd-admit-card">
          <h2 className="ipd-card-title">Admit / Register IPD</h2>

          <div className="ipd-mode-tabs" role="tablist" aria-label="Patient mode">
            <button
              type="button"
              role="tab"
              aria-selected={form.patientMode === "new"}
              className={`ipd-mode-tab ${form.patientMode === "new" ? "is-active" : ""}`}
              onClick={() => handleFieldChange("patientMode", "new")}
            >
              <UserPlus size={15} />
              <span>New Patient</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={form.patientMode === "existing"}
              className={`ipd-mode-tab ${form.patientMode === "existing" ? "is-active" : ""}`}
              onClick={() => handleFieldChange("patientMode", "existing")}
            >
              <Search size={15} />
              <span>Existing Patient</span>
            </button>
          </div>

          <form className="ipd-form" onSubmit={handleAdmitPatient}>
            {form.patientMode === "existing" && (
              <label className="ipd-field">
                <span>Select Existing Patient</span>
                <select
                  value={form.existingId}
                  onChange={(e) => handleFieldChange("existingId", e.target.value)}
                >
                  <option value="">Search / choose by UHID or name</option>
                  {inpatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.uhid} — {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="ipd-field">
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

            <div className="ipd-field-row-three">
              <label className="ipd-field">
                <span>UHID</span>
                <input
                  type="text"
                  placeholder="Enter UHID"
                  value={form.uhid}
                  onChange={(e) => handleFieldChange("uhid", e.target.value)}
                />
              </label>

              <label className="ipd-field">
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

              <label className="ipd-field">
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

            <div className="ipd-field-row-two">
              <label className="ipd-field">
                <span>
                  Admitting Department <b>*</b>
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

              <label className="ipd-field">
                <span>
                  Admitting Doctor <b>*</b>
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

            <div className="ipd-field-row-two">
              <label className="ipd-field">
                <span>
                  Bed Type <b>*</b>
                </span>
                <select
                  value={form.wardId}
                  onChange={(e) => handleFieldChange("wardId", e.target.value)}
                >
                  <option value="">Select Bed Type</option>
                  {WARDS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ipd-field">
                <span>
                  Room / Bed <b>*</b>
                </span>
                <select
                  value={form.bedCode}
                  onChange={(e) => handleFieldChange("bedCode", e.target.value)}
                  disabled={!form.wardId}
                >
                  <option value="">Select Room / Bed</option>
                  {availableBedsForWard.map((b) => (
                    <option key={b.bedCode} value={b.bedCode}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="ipd-field">
              <span>Admission Type</span>
              <div className="ipd-type-pills">
                {ADMISSION_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`ipd-type-pill ${form.admissionType === type ? "is-active" : ""}`}
                    onClick={() => handleFieldChange("admissionType", type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {formError && <p className="ipd-form-msg is-error">{formError}</p>}
            {formNotice && <p className="ipd-form-msg is-success">{formNotice}</p>}

            <div className="ipd-form-actions">
              <button type="button" className="ipd-btn-clear" onClick={resetForm}>
                <RotateCcw size={15} />
                <span>Clear</span>
              </button>
              <button type="submit" className="ipd-btn-admit">
                <CheckCircle2 size={15} />
                <span>Admit Patient</span>
              </button>
            </div>
          </form>
        </article>

        {/* Right Column */}
        <div className="ipd-right-col">
          {/* Inpatients List */}
          <article className="ipd-card ipd-list-card">
            <div className="ipd-list-head">
              <div className="ipd-list-title">
                <h2 className="ipd-card-title">Inpatients List</h2>
                <span className="ipd-list-subtitle">({filteredInpatients.length} Patients)</span>
              </div>

              <div className="ipd-list-controls">
                <label className="ipd-date-filter" title="Filter by admission date">
                  <CalendarDays size={14} />
                  <input
                    type="date"
                    max={TODAY_ISO}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label="Filter inpatients by admission date"
                  />
                  {selectedDate && (
                    <button
                      type="button"
                      className="ipd-date-clear"
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedDate("");
                      }}
                      title="Show all dates"
                    >
                      <X size={12} />
                    </button>
                  )}
                </label>

                <div className="ipd-status-pills">
                  {STATUS_FILTERS.map((status) => {
                    const count =
                      status === "All"
                        ? counts.total
                        : status === "Admitted"
                        ? counts.admitted
                        : status === "Discharge Ready"
                        ? counts.dischargeReady
                        : counts.discharged;
                    return (
                      <button
                        key={status}
                        type="button"
                        className={`ipd-status-pill ${statusClass(status)} ${
                          statusFilter === status ? "is-active" : ""
                        }`}
                        onClick={() => setStatusFilter(status)}
                      >
                        {status} ({count})
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className={`ipd-search-toggle ${searchOpen ? "is-active" : ""}`}
                  onClick={() => setSearchOpen((prev) => !prev)}
                  aria-label="Search inpatients"
                >
                  <Search size={16} />
                </button>
              </div>
            </div>

            {searchOpen && (
              <div className="ipd-list-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search by patient name, UHID, department, doctor, or room..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="ipd-search-clear"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}

            <div className="ipd-table-wrap">
              <table className="ipd-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>UHID</th>
                    <th>Patient Name</th>
                    <th>Age / Gender</th>
                    <th>Department</th>
                    <th>Admitted On</th>
                    <th>Room / Bed</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInpatients.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="ipd-empty-row">
                        No inpatients match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredInpatients.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="ipd-col-idx">{idx + 1}</td>
                        <td className="ipd-col-uhid">{item.uhid}</td>
                        <td>
                          <div className="ipd-patient-cell">
                            <span className={`ipd-avatar tone-${item.avatarTone}`}>
                              {getInitial(item.name)}
                            </span>
                            <strong>{item.name}</strong>
                          </div>
                        </td>
                        <td>
                          {item.age} / {item.gender}
                        </td>
                        <td className="ipd-col-dept">{item.department}</td>
                        <td>{formatDisplayDate(item.admittedOn)}</td>
                        <td className="ipd-col-bed">{item.roomBed}</td>
                        <td>
                          <button
                            type="button"
                            className={`ipd-badge ${statusClass(item.status)}`}
                            onClick={() => cycleStatus(item)}
                            title={
                              item.status === "Discharged"
                                ? "Discharged"
                                : "Click to toggle Admitted / Discharge Ready"
                            }
                          >
                            {item.status}
                          </button>
                        </td>
                        <td>
                          <div className="ipd-row-actions">
                            <button
                              type="button"
                              className="ipd-icon-btn"
                              title="View patient details"
                              onClick={() => setModalState({ type: "details", patientId: item.id })}
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              type="button"
                              className="ipd-icon-btn"
                              title="Transfer or update status"
                              onClick={() =>
                                setModalState({
                                  type: item.status === "Discharged" ? "details" : "transfer",
                                  patientId: item.id,
                                })
                              }
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="ipd-icon-btn"
                              title="Print admission slip"
                              onClick={() => setModalState({ type: "print", patientId: item.id })}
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

          {/* Bed Status */}
          <article className="ipd-card ipd-bed-card">
            <div className="ipd-bed-head">
              <h2 className="ipd-card-title">Bed Status</h2>

              <div className="ipd-bed-legend" aria-label="Bed status legend">
                <span className="ipd-legend-item is-available">
                  <BedIcon size={16} /> = Available
                </span>
                <span className="ipd-legend-item is-occupied">
                  <BedIcon size={16} /> = Occupied
                </span>
                <span className="ipd-legend-item is-emergency">
                  <BedIcon size={16} /> = Emergency
                </span>
                <span className="ipd-legend-item is-maintenance">
                  <Wrench size={14} /> = Maintenance
                </span>
                <span className="ipd-legend-item is-cleaning">
                  <Sparkles size={14} /> = Cleaning
                </span>
              </div>
            </div>

            <div className="ipd-bed-matrix">
              <div className="ipd-bed-matrix-header">
                <span>Floor</span>
                <span>Ward</span>
                <div className="ipd-bed-col-headers">
                  {Array.from({ length: 7 }, (_, i) => (
                    <span key={i}>Bed {i + 1}</span>
                  ))}
                </div>
              </div>

              {WARDS.map((ward) => (
                <div className="ipd-ward-row" key={ward.id}>
                  <span className="ipd-ward-floor">{ward.floor}</span>
                  <span className="ipd-ward-name">{ward.name}</span>

                  <div className="ipd-ward-beds">
                    {ward.beds.map((bedCode) => {
                      const key = `${ward.id}-${bedCode}`;
                      const isMaint = maintenanceBeds.includes(key);
                      const isCleaning = cleaningBeds.includes(key);
                      const occupant = occupiedBedMap.get(key);
                      const isEmergency = occupant?.admissionType === "Emergency";
                      const tileState = isMaint
                        ? "is-maintenance"
                        : isCleaning
                        ? "is-cleaning"
                        : occupant
                        ? isEmergency
                          ? "is-emergency"
                          : "is-occupied"
                        : "is-available";

                      const bedLabel = `${ward.name} ${bedCode}`;

                      return (
                        <button
                          key={bedCode}
                          type="button"
                          className={`ipd-bed-tile ${tileState}`}
                          onClick={() => {
                            if (occupant) {
                              setModalState({ type: "details", patientId: occupant.id });
                            } else if (isCleaning) {
                              setModalState({ type: "cleaning", bedKey: key, ward, bedCode });
                            } else if (isMaint) {
                              setModalState({ type: "maintenance", bedKey: key, ward, bedCode });
                            } else {
                              setModalState({ type: "available", bedKey: key, ward, bedCode });
                            }
                          }}
                          title={
                            occupant
                              ? `${occupant.name} (${occupant.uhid}) — Click for patient details`
                              : isMaint
                              ? `${bedLabel} under maintenance — Click to manage`
                              : isCleaning
                              ? `${bedLabel} cleaning in progress — Click to mark Available`
                              : `${bedLabel} available — Click to select for admission`
                          }
                        >
                          {isMaint ? (
                            <>
                              <span className="ipd-tile-icon is-maint">
                                <Wrench size={20} />
                              </span>
                              <span className="ipd-tile-bednum">{bedCode}</span>
                              <span className="ipd-tile-label">Maintenance</span>
                            </>
                          ) : isCleaning ? (
                            <>
                              <span className="ipd-tile-icon is-clean">
                                <Sparkles size={19} />
                              </span>
                              <span className="ipd-tile-bednum">{bedCode}</span>
                              <span className="ipd-tile-label">Cleaning</span>
                              <span className="ipd-tile-sub-clean">In process</span>
                            </>
                          ) : occupant ? (
                            <>
                              <span className={`ipd-tile-avatar tone-${occupant.avatarTone}`}>
                                {getInitial(occupant.name)}
                              </span>
                              <strong className="ipd-tile-name">{getShortName(occupant.name)}</strong>
                              <span className="ipd-tile-uhid">{occupant.uhid}</span>
                              <span className="ipd-tile-bednum">{bedCode}</span>
                            </>
                          ) : (
                            <>
                              <span className="ipd-tile-icon is-avail">
                                <BedIcon size={20} />
                              </span>
                              <span className="ipd-tile-bednum">{bedCode}</span>
                              <span className="ipd-tile-label">Available</span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* 1. Patient Details Modal */}
      {modalState?.type === "details" && activeModalPatient && (
        <PatientDetailsModal
          patient={activeModalPatient}
          canManage={canManageBeds}
          onClose={() => setModalState(null)}
          onTransferClick={(p) => setModalState({ type: "transfer", patientId: p.id })}
          onDischargeClick={(p) => setModalState({ type: "discharge", patientId: p.id })}
        />
      )}

      {/* 2. Transfer Bed Modal (replaces Patient Details modal) */}
      {modalState?.type === "transfer" && activeModalPatient && (
        <TransferBedModal
          patient={activeModalPatient}
          occupiedBedMap={occupiedBedMap}
          maintenanceBeds={maintenanceBeds}
          cleaningBeds={cleaningBeds}
          submitting={submittingAction}
          onClose={() => setModalState(null)}
          onConfirmTransfer={handleConfirmTransfer}
        />
      )}

      {/* 3. Discharge Confirmation Modal (replaces Patient Details modal) */}
      {modalState?.type === "discharge" && activeModalPatient && (
        <DischargePatientModal
          patient={activeModalPatient}
          submitting={submittingAction}
          onClose={() => setModalState(null)}
          onConfirmDischarge={handleConfirmDischarge}
        />
      )}

      {/* Available Bed Modal */}
      {modalState?.type === "available" && modalState.ward && (
        <div className="ipd-modal-backdrop" onClick={() => setModalState(null)}>
          <div className="ipd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ipd-modal-head">
              <div>
                <h3>Available Bed</h3>
                <span className="ipd-modal-sub">
                  {modalState.ward.floor} · {modalState.ward.name} · {modalState.bedCode}
                </span>
              </div>
              <button
                type="button"
                className="ipd-modal-close"
                onClick={() => setModalState(null)}
                aria-label="Close available bed modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="ipd-modal-body">
              <p><strong>Ward:</strong> {modalState.ward.name} ({modalState.ward.floor})</p>
              <p><strong>Room / Bed:</strong> {modalState.ward.roomPrefix}{Number(modalState.bedCode.replace("B", ""))} / {modalState.bedCode}</p>
              <p><strong>Bed Type:</strong> {modalState.ward.bedType}</p>
              <p><strong>Current Status:</strong> Available</p>
              <div className="ipd-modal-dual-actions">
                <button
                  type="button"
                  className="ipd-btn-maint"
                  disabled={!canManageBeds}
                  onClick={() =>
                    markBedMaintenance(
                      modalState.bedKey,
                      `${modalState.ward.name} ${modalState.bedCode}`
                    )
                  }
                >
                  <Wrench size={16} />
                  <span>Maintenance</span>
                </button>
                <button
                  type="button"
                  className="ipd-btn-confirm-transfer"
                  onClick={() => {
                    selectAvailableBed(modalState.ward.id, modalState.bedCode);
                    setModalState(null);
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>Select for Admission</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cleaning Bed Modal */}
      {modalState?.type === "cleaning" && modalState.ward && (
        <div className="ipd-modal-backdrop" onClick={() => setModalState(null)}>
          <div className="ipd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ipd-modal-head">
              <div>
                <h3>Bed Cleaning in Process</h3>
                <span className="ipd-modal-sub">
                  {modalState.ward.floor} · {modalState.ward.name} · {modalState.bedCode}
                </span>
              </div>
              <button
                type="button"
                className="ipd-modal-close"
                onClick={() => setModalState(null)}
                aria-label="Close cleaning modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="ipd-modal-body">
              <p><strong>Ward:</strong> {modalState.ward.name} ({modalState.ward.floor})</p>
              <p><strong>Room / Bed:</strong> {modalState.ward.roomPrefix}{Number(modalState.bedCode.replace("B", ""))} / {modalState.bedCode}</p>
              <p><strong>Bed Type:</strong> {modalState.ward.bedType}</p>
              <p><strong>Current Status:</strong> Cleaning in process (unavailable until sanitized)</p>
              <div className="ipd-modal-dual-actions">
                <button
                  type="button"
                  className="ipd-btn-cancel"
                  onClick={() => setModalState(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="ipd-btn-avail"
                  disabled={!canManageBeds}
                  onClick={() =>
                    markCleaningBedAvailable(
                      modalState.bedKey,
                      `${modalState.ward.name} ${modalState.bedCode}`
                    )
                  }
                >
                  <CheckCircle2 size={16} />
                  <span>Mark Available</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Bed Modal */}
      {modalState?.type === "maintenance" && modalState.ward && (
        <div className="ipd-modal-backdrop" onClick={() => setModalState(null)}>
          <div className="ipd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ipd-modal-head">
              <div>
                <h3>Bed Maintenance</h3>
                <span className="ipd-modal-sub">
                  {modalState.ward.floor} · {modalState.ward.name} · {modalState.bedCode}
                </span>
              </div>
              <button
                type="button"
                className="ipd-modal-close"
                onClick={() => setModalState(null)}
                aria-label="Close maintenance modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="ipd-modal-body">
              <p><strong>Ward:</strong> {modalState.ward.name} ({modalState.ward.floor})</p>
              <p><strong>Room / Bed:</strong> {modalState.ward.roomPrefix}{Number(modalState.bedCode.replace("B", ""))} / {modalState.bedCode}</p>
              <p><strong>Bed Type:</strong> {modalState.ward.bedType}</p>
              <p><strong>Current Status:</strong> Maintenance (unavailable for admissions &amp; transfers)</p>
              <div className="ipd-modal-dual-actions">
                <button
                  type="button"
                  className="ipd-btn-cancel"
                  onClick={() => setModalState(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="ipd-btn-avail"
                  disabled={!canManageBeds}
                  onClick={() =>
                    markMaintenanceBedAvailable(
                      modalState.bedKey,
                      `${modalState.ward.name} ${modalState.bedCode}`
                    )
                  }
                >
                  <CheckCircle2 size={16} />
                  <span>Mark Available</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Admission Slip Modal */}
      {modalState?.type === "print" && activeModalPatient && (
        <div className="ipd-modal-backdrop" onClick={() => setModalState(null)}>
          <div className="ipd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ipd-modal-head">
              <h3>IPD Admission Slip</h3>
              <button
                type="button"
                className="ipd-modal-close"
                onClick={() => setModalState(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ipd-modal-body">
              <p><strong>IPD ID:</strong> {activeModalPatient.ipdId}</p>
              <p><strong>Room / Bed:</strong> {activeModalPatient.roomBed}</p>
              <p><strong>Patient:</strong> {activeModalPatient.name} ({activeModalPatient.uhid})</p>
              <p><strong>Department:</strong> {activeModalPatient.department}</p>
              <p><strong>Doctor:</strong> {activeModalPatient.doctor}</p>
              <p><strong>Admitted On:</strong> {formatDisplayDate(activeModalPatient.admittedOn)}</p>
              <div className="ipd-modal-actions">
                <button type="button" className="ipd-btn-admit" onClick={() => window.print()}>
                  <Printer size={15} />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
=======
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  X,
} from "lucide-react";
import {
  getGroupPatients,
  getPatientDisplayName,
  useSharedRoster,
} from "./Dashboard";
import {
  WARDS,
  addDaysToIso,
  buildAdmissions,
  findAdmissionForBedOnDate,
  formatIsoDate,
  toIsoDate,
} from "./ipdData";
import "./IPD.css";

/* Same dropdown markup / classes as the Dashboard filters (Department, Doctor). */
function WardDropdown({ id, label, value, placeholder, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const selectedLabel = options.find((option) => option.value === value)?.label;

  return (
    <div className="bl-filter" ref={dropdownRef}>
      <label id={`${id}-label`}>{label}</label>
      <div className={`bl-custom-dropdown ${isOpen ? "is-open" : ""}`}>
        <button
          type="button"
          className="bl-dropdown-trigger"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${id}-label`}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className={value ? "bl-dropdown-value" : "bl-dropdown-placeholder"}>
            {selectedLabel || placeholder}
          </span>
          <ChevronDown size={16} className="bl-dropdown-arrow" aria-hidden="true" />
        </button>

        {isOpen && (
          <div className="bl-dropdown-menu" role="listbox" aria-label={label}>
            <button
              type="button"
              role="option"
              aria-selected={!value}
              className={`bl-dropdown-option ${!value ? "selected" : ""}`}
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
            >
              <span>{placeholder}</span>
              {!value && <CheckCircle2 size={14} />}
            </button>

            {options.map((option) => {
              const selected = value === option.value;
              return (
                <button
                  type="button"
                  key={option.value}
                  role="option"
                  aria-selected={selected}
                  className={`bl-dropdown-option ${selected ? "selected" : ""}`}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                >
                  <span>{option.label}</span>
                  {selected && <CheckCircle2 size={14} />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const getFamilyRelationLabel = (patient) =>
  patient.maritalStatus === "Married" ? "Husband" : "Father";

export default function IPD() {
  const [wardFilter, setWardFilter] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => toIsoDate());
  const [selectedBedId, setSelectedBedId] = useState(null);
  const panelRef = useRef(null);

  const today = toIsoDate();

  /* Existing "IP Patient" records from the Dashboard (base data + registrations). */
  const {
    registeredPatients,
    appointmentTimeOverrides,
    appointmentDateOverrides,
    appointmentSlotOverrides,
    appointmentPlacementOverrides,
  } = useSharedRoster();

  const patientById = useMemo(() => {
    const ipPatients = getGroupPatients(
      "ip",
      registeredPatients,
      appointmentTimeOverrides,
      appointmentDateOverrides,
      appointmentSlotOverrides,
      appointmentPlacementOverrides
    );
    return new Map(ipPatients.map((patient) => [patient.id, patient]));
  }, [
    registeredPatients,
    appointmentTimeOverrides,
    appointmentDateOverrides,
    appointmentSlotOverrides,
    appointmentPlacementOverrides,
  ]);

  const admissions = useMemo(() => buildAdmissions(), []);

  const wardOptions = useMemo(
    () => WARDS.map((ward) => ({ value: ward.id, label: ward.name })),
    []
  );

  /* Ward filter + bed status for the SELECTED DATE (never a fixed status). */
  const wardSections = useMemo(
    () =>
      WARDS.filter((ward) => !wardFilter || ward.id === wardFilter).map((ward) => {
        const beds = ward.beds.map((bed) => {
          const admission = findAdmissionForBedOnDate(admissions, bed.id, selectedDate);
          const patient = admission ? patientById.get(admission.patientId) || null : null;
          return {
            id: bed.id,
            ward,
            admission: patient ? admission : null,
            patient,
          };
        });
        return {
          ...ward,
          beds,
          occupied: beds.filter((bed) => bed.patient).length,
        };
      }),
    [admissions, patientById, selectedDate, wardFilter]
  );

  const totals = useMemo(() => {
    const total = wardSections.reduce((sum, ward) => sum + ward.beds.length, 0);
    const occupied = wardSections.reduce((sum, ward) => sum + ward.occupied, 0);
    return { total, occupied, available: total - occupied };
  }, [wardSections]);

  /* The panel only shows for a bed that is occupied in the current view. */
  const selectedBed = useMemo(
    () =>
      wardSections
        .flatMap((ward) => ward.beds)
        .find((bed) => bed.id === selectedBedId && bed.patient) || null,
    [wardSections, selectedBedId]
  );

  /* On narrow screens the panel sits below the wards, so bring it into view. */
  useEffect(() => {
    if (!selectedBedId) return;
    if (window.matchMedia("(max-width: 850px)").matches) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedBedId]);

  const changeDate = (value) => {
    if (!value) return;
    setSelectedDate(value);
    setSelectedBedId(null);
  };

  const changeWard = (value) => {
    setWardFilter(value);
    setSelectedBedId(null);
  };

  const handleBedClick = (bed) => {
    // Available beds have no patient, so they never open the details panel.
    if (!bed.patient) return;
    setSelectedBedId((current) => (current === bed.id ? null : bed.id));
  };

  const renderPatientDetails = (bed) => {
    const { patient, admission, ward } = bed;
    return (
      <section className="bl-patient-details" aria-label={`${patient.name} details`}>
        <header className="bl-details-header">
          <div className="bl-details-heading">
            <strong>
              {getPatientDisplayName(patient)} {patient.spouseOrFatherName}
            </strong>
            <span>
              {bed.id} / {ward.name}
            </span>
          </div>

          <div className="bl-details-controls">
            <button
              type="button"
              className="bl-details-close"
              title="Close details"
              aria-label="Close details"
              onClick={() => setSelectedBedId(null)}
            >
              <X size={13} />
            </button>
          </div>
        </header>

        <div className="bl-details-table">
          <div className="bl-details-row">
            <span>1. Name</span>
            <i>:</i>
            <b>{patient.name}</b>
          </div>

          <div className="bl-details-row">
            <span>2. {getFamilyRelationLabel(patient)} Name</span>
            <i>:</i>
            <b>{patient.spouseOrFatherName}</b>
          </div>

          <div className="bl-details-row">
            <span>3. UHID No</span>
            <i>:</i>
            <b>{patient.uhid}</b>
          </div>

          <div className="bl-details-row">
            <span>4. Age</span>
            <i>:</i>
            <b>{patient.age}</b>
          </div>

          <div className="bl-details-row">
            <span>5. Assigned Doctor</span>
            <i>:</i>
            <b>{patient.doctor}</b>
          </div>

          <div className="bl-details-row">
            <span>6. Department</span>
            <i>:</i>
            <b>{patient.department}</b>
          </div>

          <div className="bl-details-row">
            <span>7. Patient Visit</span>
            <i>:</i>
            <b>{patient.condition}</b>
          </div>

          <div className="bl-details-row">
            <span>8. Pending Payments</span>
            <i>:</i>
            <b className={patient.payment === "Pending" ? "is-pending" : ""}>
              <IndianRupee size={11} />
              {patient.payment === "Pending"
                ? Number(patient.amount || 0).toLocaleString("en-IN")
                : "0"}
            </b>
          </div>

          <div className="bl-details-row">
            <span>9. Ward</span>
            <i>:</i>
            <b>{ward.name}</b>
          </div>

          <div className="bl-details-row">
            <span>10. Bed No</span>
            <i>:</i>
            <b>{bed.id}</b>
          </div>

          <div className="bl-details-row">
            <span>11. Admitted On</span>
            <i>:</i>
            <b>{formatIsoDate(admission.admittedOn)}</b>
          </div>

          <div className="bl-details-row">
            <span>12. Discharge On</span>
            <i>:</i>
            <b>
              {admission.dischargedOn
                ? formatIsoDate(admission.dischargedOn)
                : "Not discharged"}
            </b>
          </div>
        </div>

        <footer className="bl-details-footer">
          <span>
            Status: <b>Admitted</b>
          </span>
          <span>{patient.phone}</span>
        </footer>
      </section>
    );
  };

  return (
    <main className="bl-dashboard ipd-page">
      <div className="ipd-head">
        <h2>In-Patient Department</h2>
        <div className="bl-live-clock">
          <CalendarDays size={14} aria-hidden="true" />
          <span>
            Bed status for{" "}
            <strong>
              {formatIsoDate(selectedDate, {
                weekday: "long",
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </strong>
          </span>
        </div>
      </div>

      {/* Ward + Date filters */}
      <section className="bl-toolbar ipd-toolbar">
        <WardDropdown
          id="ipd-ward"
          label="Ward"
          value={wardFilter}
          placeholder="All Wards"
          options={wardOptions}
          onChange={changeWard}
        />

        <div className="bl-filter">
          <label htmlFor="ipd-date">Date</label>
          <div className="ipd-date-row">
            <button
              type="button"
              className="ipd-date-step"
              aria-label="Previous day"
              title="Previous day"
              onClick={() => changeDate(addDaysToIso(selectedDate, -1))}
            >
              <ChevronLeft size={16} />
            </button>

            <div className="bl-search ipd-date-input">
              <CalendarDays size={16} aria-hidden="true" />
              <input
                id="ipd-date"
                type="date"
                value={selectedDate}
                onChange={(event) => changeDate(event.target.value)}
                aria-label="Select date to view bed occupancy"
              />
            </div>

            <button
              type="button"
              className="ipd-date-step"
              aria-label="Next day"
              title="Next day"
              onClick={() => changeDate(addDaysToIso(selectedDate, 1))}
            >
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              className="ipd-today"
              disabled={selectedDate === today}
              onClick={() => changeDate(today)}
            >
              Today
            </button>
          </div>
        </div>

        <div className="ipd-summary" aria-label="Bed summary for the selected date">
          <span className="ipd-chip">
            <BedDouble size={15} />
            Total <strong>{totals.total}</strong>
          </span>
          <span className="ipd-chip is-occupied">
            Occupied <strong>{totals.occupied}</strong>
          </span>
          <span className="ipd-chip is-available">
            Available <strong>{totals.available}</strong>
          </span>
        </div>
      </section>

      <div className={`ipd-layout ${selectedBed ? "has-panel" : ""}`}>
        <div className="ipd-wards">
          {wardSections.map((ward) => (
            <section className="bl-department-section" key={ward.id}>
              <div className="bl-department-heading">
                <h3>{ward.name}</h3>
                <span className="bl-department-count">
                  {ward.occupied} of {ward.beds.length} beds occupied
                </span>
                <span className="bl-department-heading-line" />
              </div>

              <div className="ipd-bed-grid">
                {ward.beds.map((bed) => {
                  const isOccupied = Boolean(bed.patient);
                  const isSelected = selectedBed?.id === bed.id;
                  const body = (
                    <>
                      <span className="ipd-bed-top">
                        <span className="ipd-bed-icon">
                          <BedDouble size={20} strokeWidth={1.9} />
                        </span>
                        <span className="ipd-bed-id">
                          <strong>{bed.id}</strong>
                          <em className="ipd-bed-status">
                            {isOccupied ? "Occupied" : "Available"}
                          </em>
                        </span>
                      </span>

                      {isOccupied ? (
                        <span className="ipd-bed-patient">
                          <b title={bed.patient.name}>{bed.patient.name}</b>
                          <small>UHID: {bed.patient.uhid}</small>
                        </span>
                      ) : (
                        <span className="ipd-bed-patient is-empty">
                          <small>No patient assigned</small>
                        </span>
                      )}
                    </>
                  );

                  return isOccupied ? (
                    <button
                      type="button"
                      key={bed.id}
                      className={`ipd-bed is-occupied ${isSelected ? "is-selected" : ""}`}
                      aria-pressed={isSelected}
                      aria-label={`Bed ${bed.id}, occupied by ${bed.patient.name}, UHID ${bed.patient.uhid}`}
                      onClick={() => handleBedClick(bed)}
                    >
                      {body}
                    </button>
                  ) : (
                    <div
                      key={bed.id}
                      className="ipd-bed is-available"
                      role="group"
                      aria-label={`Bed ${bed.id}, available`}
                    >
                      {body}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {selectedBed && (
          <aside className="ipd-side" ref={panelRef}>
            {renderPatientDetails(selectedBed)}
          </aside>
        )}
      </div>
>>>>>>> origin/main
    </main>
  );
}
