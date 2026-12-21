import React, { useEffect, useRef } from "react";
import { ArrowRightLeft, LogOut, X } from "lucide-react";
import { computeLengthOfStay } from "../../pages/ipdStore";

function getInitial(name) {
  const cleaned = (name || "").replace(/^(Mrs\.|Ms\.|Mr\.|Dr\.)\s+/i, "").trim();
  return (cleaned.charAt(0) || "P").toUpperCase();
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function PatientDetailsModal({
  patient,
  canManage,
  onClose,
  onTransferClick,
  onDischargeClick,
}) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!patient) return null;

  const isDischarged = patient.status === "Discharged";
  const genderLabel =
    patient.gender === "F" ? "Female" : patient.gender === "M" ? "Male" : patient.gender;

  return (
    <div
      className="ipd-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ipd-patient-modal-title"
      onClick={onClose}
    >
      <div className="ipd-modal ipd-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="ipd-modal-head">
          <div className="ipd-modal-patient-banner">
            <span className={`ipd-modal-avatar tone-${patient.avatarTone || "sky"}`}>
              {getInitial(patient.name)}
            </span>
            <div>
              <h3 id="ipd-patient-modal-title">{patient.name}</h3>
              <span className="ipd-modal-sub">
                UHID: {patient.uhid} · {patient.ipdId}
              </span>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="ipd-modal-close"
            onClick={onClose}
            aria-label="Close patient details"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ipd-details-grid">
          <div className="ipd-detail-item">
            <span>Patient Name</span>
            <strong>{patient.name}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>UHID</span>
            <strong>{patient.uhid}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>IPD Admission ID</span>
            <strong>{patient.ipdId}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Age &amp; Gender</span>
            <strong>
              {patient.age} yrs / {genderLabel}
            </strong>
          </div>
          <div className="ipd-detail-item">
            <span>Mobile Number</span>
            <strong>+91 {patient.mobile || "9876500000"}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Admission Date &amp; Time</span>
            <strong>
              {formatDisplayDate(patient.admittedOn)} · {patient.admittedTime || "09:30 AM"}
            </strong>
          </div>
          <div className="ipd-detail-item">
            <span>Admission Type</span>
            <strong>{patient.admissionType}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Department</span>
            <strong>{patient.department}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Consulting Doctor</span>
            <strong>{patient.doctor}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Floor Number</span>
            <strong>{patient.floor}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Ward Name</span>
            <strong>{patient.wardName}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Room Number</span>
            <strong>{patient.roomNumber}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Bed Number</span>
            <strong>{patient.bedCode}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Length of Stay</span>
            <strong>{computeLengthOfStay(patient.admittedOn)}</strong>
          </div>
          <div className="ipd-detail-item">
            <span>Admission Status</span>
            <strong>
              <span
                className={`ipd-badge ${
                  patient.status === "Admitted"
                    ? "is-admitted"
                    : patient.status === "Discharge Ready"
                    ? "is-discharge-ready"
                    : "is-discharged"
                }`}
              >
                {patient.status}
              </span>
            </strong>
          </div>
          <div className="ipd-detail-item">
            <span>Billing Status</span>
            <strong>
              <span
                className={`ipd-badge ${
                  patient.billingStatus === "Paid" ? "is-admitted" : "is-discharge-ready"
                }`}
              >
                {patient.billingStatus || (patient.pendingBill ? "Pending" : "Paid")}
              </span>
            </strong>
          </div>
        </div>

        <div className="ipd-modal-dual-actions">
          <button
            type="button"
            className="ipd-btn-transfer"
            disabled={isDischarged || !canManage}
            onClick={() => onTransferClick(patient)}
            title={
              !canManage
                ? "Insufficient role permissions"
                : isDischarged
                ? "Discharged patients cannot be transferred"
                : "Transfer patient to another available bed"
            }
          >
            <ArrowRightLeft size={16} />
            <span>Transfer Bed</span>
          </button>

          <button
            type="button"
            className="ipd-btn-discharge"
            disabled={isDischarged || !canManage}
            onClick={() => onDischargeClick(patient)}
            title={
              !canManage
                ? "Insufficient role permissions"
                : isDischarged
                ? "Patient is already discharged"
                : "Proceed to discharge confirmation"
            }
          >
            <LogOut size={16} />
            <span>Discharge Patient</span>
          </button>
        </div>
      </div>
    </div>
  );
}
