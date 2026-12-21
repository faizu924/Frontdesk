import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, LogOut, X } from "lucide-react";
import { computeLengthOfStay, formatCurrentTimestamp } from "../../pages/ipdStore";

function formatDisplayDate(isoDate) {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function DischargePatientModal({
  patient,
  submitting,
  onClose,
  onConfirmDischarge,
}) {
  const [remarks, setRemarks] = useState("");
  const [settlePendingOnDischarge, setSettlePendingOnDischarge] = useState(false);
  const [doctorApprovedOverride, setDoctorApprovedOverride] = useState(
    Boolean(patient?.doctorApproval)
  );
  const [summaryReadyOverride, setSummaryReadyOverride] = useState(
    Boolean(patient?.dischargeSummaryReady)
  );
  const [error, setError] = useState("");

  const closeBtnRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, submitting]);

  if (!patient) return null;

  const totalBill = Number(patient.totalBill || 0);
  const paidAmount = settlePendingOnDischarge ? totalBill : Number(patient.paidAmount || 0);
  const pendingBalance = Math.max(0, totalBill - paidAmount);
  const billingCleared = pendingBalance === 0;
  const { full: dischargeTimestamp } = formatCurrentTimestamp();

  const canCompleteDischarge =
    doctorApprovedOverride && summaryReadyOverride && billingCleared && !submitting;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!doctorApprovedOverride) {
      setError("Doctor's discharge approval is required before completing discharge.");
      return;
    }
    if (!summaryReadyOverride) {
      setError("Discharge summary must be completed before discharge.");
      return;
    }
    if (!billingCleared) {
      setError("Pending billing balance must be cleared before completing discharge.");
      return;
    }

    onConfirmDischarge({
      patient,
      dischargeTimestamp,
      remarks: remarks.trim(),
      markCleanImmediately: false,
      settledAmount: paidAmount,
    });
  };

  return (
    <div
      className="ipd-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ipd-discharge-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div className="ipd-modal ipd-modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="ipd-modal-head">
          <div>
            <h3 id="ipd-discharge-modal-title">Discharge Confirmation</h3>
            <span className="ipd-modal-sub">
              {patient.name} · UHID: {patient.uhid} · {patient.ipdId}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="ipd-modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close discharge modal"
          >
            <X size={16} />
          </button>
        </div>

        <form className="ipd-discharge-form" onSubmit={handleSubmit}>
          <div className="ipd-details-grid">
            <div className="ipd-detail-item">
              <span>Patient Name &amp; UHID</span>
              <strong>
                {patient.name} ({patient.uhid})
              </strong>
            </div>
            <div className="ipd-detail-item">
              <span>IPD Admission ID</span>
              <strong>{patient.ipdId}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Admission Date</span>
              <strong>{formatDisplayDate(patient.admittedOn)}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Discharge Date &amp; Time</span>
              <strong>{dischargeTimestamp}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Current Ward, Room &amp; Bed</span>
              <strong>
                {patient.wardName} · {patient.roomBed}
              </strong>
            </div>
            <div className="ipd-detail-item">
              <span>Length of Stay</span>
              <strong>{computeLengthOfStay(patient.admittedOn)}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Doctor&apos;s Discharge Approval</span>
              <strong>
                <span
                  className={`ipd-badge ${
                    doctorApprovedOverride ? "is-admitted" : "is-discharge-ready"
                  }`}
                >
                  {doctorApprovedOverride ? "Approved" : "Pending Approval"}
                </span>
              </strong>
            </div>
            <div className="ipd-detail-item">
              <span>Discharge Summary Status</span>
              <strong>
                <span
                  className={`ipd-badge ${
                    summaryReadyOverride ? "is-admitted" : "is-discharge-ready"
                  }`}
                >
                  {summaryReadyOverride ? "Completed" : "Pending"}
                </span>
              </strong>
            </div>
            <div className="ipd-detail-item">
              <span>Total Bill Amount</span>
              <strong>{formatINR(totalBill)}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Paid Amount</span>
              <strong>{formatINR(paidAmount)}</strong>
            </div>
            <div className="ipd-detail-item">
              <span>Pending Balance</span>
              <strong className={pendingBalance > 0 ? "ipd-text-danger" : "ipd-text-success"}>
                {formatINR(pendingBalance)}
              </strong>
            </div>
            <div className="ipd-detail-item">
              <span>Billing Clearance Status</span>
              <strong>
                <span
                  className={`ipd-badge ${billingCleared ? "is-admitted" : "is-discharge-ready"}`}
                >
                  {billingCleared ? "Cleared" : "Balance Due"}
                </span>
              </strong>
            </div>
          </div>

          {/* Hospital policy checklist / clearance actions */}
          {(!patient.doctorApproval || !patient.dischargeSummaryReady || Number(patient.totalBill - patient.paidAmount) > 0) && (
            <div className="ipd-discharge-checks">
              {!patient.doctorApproval && (
                <label className="ipd-auth-check">
                  <input
                    type="checkbox"
                    checked={doctorApprovedOverride}
                    onChange={(e) => setDoctorApprovedOverride(e.target.checked)}
                  />
                  <span>Verify consulting doctor ({patient.doctor}) discharge approval</span>
                </label>
              )}
              {!patient.dischargeSummaryReady && (
                <label className="ipd-auth-check">
                  <input
                    type="checkbox"
                    checked={summaryReadyOverride}
                    onChange={(e) => setSummaryReadyOverride(e.target.checked)}
                  />
                  <span>Confirm discharge summary is signed and finalized</span>
                </label>
              )}
              {Number(patient.totalBill - patient.paidAmount) > 0 && (
                <label className="ipd-auth-check">
                  <input
                    type="checkbox"
                    checked={settlePendingOnDischarge}
                    onChange={(e) => setSettlePendingOnDischarge(e.target.checked)}
                  />
                  <span>
                    Collect pending balance ({formatINR(patient.totalBill - patient.paidAmount)}) at front desk
                  </span>
                </label>
              )}
            </div>
          )}

          <label className="ipd-field">
            <span>Discharge Remarks</span>
            <input
              type="text"
              placeholder="Optional discharge notes or follow-up instructions"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </label>

          <div className="ipd-discharge-confirm-box">
            <AlertTriangle size={17} />
            <span>Are you sure you want to complete the discharge process for this patient?</span>
          </div>

          {error && <p className="ipd-form-msg is-error">{error}</p>}

          <div className="ipd-modal-dual-actions">
            <button
              type="button"
              className="ipd-btn-cancel"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ipd-btn-discharge"
              disabled={!canCompleteDischarge}
              title={
                !canCompleteDischarge
                  ? "Complete doctor approval, discharge summary, and billing clearance first"
                  : "Complete discharge"
              }
            >
              <LogOut size={16} />
              <span>{submitting ? "Discharging..." : "Confirm Discharge"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
