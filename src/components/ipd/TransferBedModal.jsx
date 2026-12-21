import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Search, ShieldCheck, X } from "lucide-react";
import { WARDS, buildBedCatalog } from "../../pages/ipdStore";

function BedIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M7 13c1.66 0 3-1.34 3-3S8.66 7 7 7s-3 1.34-3 3 1.34 3 3 3zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9c0-2.21-1.79-4-4-4z" />
    </svg>
  );
}

export default function TransferBedModal({
  patient,
  occupiedBedMap,
  maintenanceBeds,
  cleaningBeds,
  submitting,
  onClose,
  onConfirmTransfer,
}) {
  const [floorFilter, setFloorFilter] = useState("");
  const [wardFilter, setWardFilter] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("");
  const [bedTypeFilter, setBedTypeFilter] = useState("");
  const [bedSearch, setBedSearch] = useState("");
  const [selectedBedKey, setSelectedBedKey] = useState("");
  const [reason, setReason] = useState("");
  const [authorizedBy, setAuthorizedBy] = useState(patient?.doctor || "");
  const [clinicalApproved, setClinicalApproved] = useState(false);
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

  const catalog = useMemo(() => buildBedCatalog(), []);

  const floors = useMemo(() => [...new Set(WARDS.map((w) => w.floor))], []);
  const roomTypes = useMemo(() => [...new Set(WARDS.map((w) => w.roomType))], []);
  const bedTypes = useMemo(() => [...new Set(WARDS.map((w) => w.bedType))], []);

  // Only available and clinically appropriate beds (exclude occupied, maintenance, cleaning, and current bed)
  const availableBeds = useMemo(() => {
    const q = bedSearch.trim().toLowerCase();
    const currentKey = patient ? `${patient.wardId}-${patient.bedCode}` : "";

    return catalog.filter((bed) => {
      if (bed.key === currentKey) return false;
      if (occupiedBedMap.has(bed.key)) return false;
      if (maintenanceBeds.includes(bed.key)) return false;
      if (cleaningBeds.includes(bed.key)) return false;

      if (floorFilter && bed.floor !== floorFilter) return false;
      if (wardFilter && bed.wardId !== wardFilter) return false;
      if (roomTypeFilter && bed.roomType !== roomTypeFilter) return false;
      if (bedTypeFilter && bed.bedType !== bedTypeFilter) return false;

      if (q) {
        const hay = `${bed.roomNumber} ${bed.bedCode} ${bed.wardName} ${bed.floor}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    catalog,
    patient,
    occupiedBedMap,
    maintenanceBeds,
    cleaningBeds,
    floorFilter,
    wardFilter,
    roomTypeFilter,
    bedTypeFilter,
    bedSearch,
  ]);

  const selectedBed = useMemo(
    () => catalog.find((b) => b.key === selectedBedKey) || null,
    [catalog, selectedBedKey]
  );

  if (!patient) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    if (!selectedBed) {
      setError("Please select an available destination bed.");
      return;
    }
    if (!reason.trim()) {
      setError("Please enter a transfer reason.");
      return;
    }
    if (!clinicalApproved || !authorizedBy.trim()) {
      setError("Clinical authorization is required before transferring a bed.");
      return;
    }

    onConfirmTransfer({
      patient,
      targetBed: selectedBed,
      reason: reason.trim(),
      authorizedBy: authorizedBy.trim(),
    });
  };

  return (
    <div
      className="ipd-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ipd-transfer-modal-title"
      onClick={() => !submitting && onClose()}
    >
      <div className="ipd-modal ipd-modal-xl" onClick={(e) => e.stopPropagation()}>
        <div className="ipd-modal-head">
          <div>
            <h3 id="ipd-transfer-modal-title">Transfer Bed</h3>
            <p className="ipd-modal-sub">
              <strong>{patient.name}</strong> · UHID: {patient.uhid} · {patient.ipdId} · Current:{" "}
              <strong>{patient.roomBed}</strong> ({patient.wardName})
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="ipd-modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close transfer bed modal"
          >
            <X size={16} />
          </button>
        </div>

        <form className="ipd-transfer-form" onSubmit={handleSubmit}>
          {/* Filters */}
          <div className="ipd-transfer-filters">
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              aria-label="Filter by floor"
            >
              <option value="">All Floors</option>
              {floors.map((fl) => (
                <option key={fl} value={fl}>
                  {fl}
                </option>
              ))}
            </select>

            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              aria-label="Filter by ward"
            >
              <option value="">All Wards</option>
              {WARDS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>

            <select
              value={roomTypeFilter}
              onChange={(e) => setRoomTypeFilter(e.target.value)}
              aria-label="Filter by room type"
            >
              <option value="">All Room Types</option>
              {roomTypes.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>

            <select
              value={bedTypeFilter}
              onChange={(e) => setBedTypeFilter(e.target.value)}
              aria-label="Filter by bed type"
            >
              <option value="">All Bed Types</option>
              {bedTypes.map((bt) => (
                <option key={bt} value={bt}>
                  {bt}
                </option>
              ))}
            </select>

            <div className="ipd-transfer-search">
              <Search size={14} />
              <input
                type="text"
                placeholder="Search room or bed..."
                value={bedSearch}
                onChange={(e) => setBedSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Available Beds Grid */}
          <div className="ipd-transfer-bed-grid">
            {availableBeds.length === 0 ? (
              <div className="ipd-transfer-empty">
                No available beds match your filters.
              </div>
            ) : (
              availableBeds.map((bed) => {
                const isSelected = bed.key === selectedBedKey;
                return (
                  <button
                    key={bed.key}
                    type="button"
                    className={`ipd-transfer-bed-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => {
                      setSelectedBedKey(bed.key);
                      setError("");
                    }}
                  >
                    <div className="ipd-transfer-bed-top">
                      <span className="ipd-transfer-bed-icon">
                        <BedIcon size={18} />
                      </span>
                      {isSelected ? (
                        <CheckCircle2 size={16} className="ipd-transfer-check" />
                      ) : (
                        <span className="ipd-transfer-avail-tag">Available</span>
                      )}
                    </div>
                    <strong>{bed.roomBed}</strong>
                    <span>{bed.wardName} · {bed.floor}</span>
                    <small>{bed.bedType}</small>
                  </button>
                );
              })
            )}
          </div>

          {/* Transfer Summary */}
          <div className="ipd-transfer-summary">
            <div>
              <span>Current Bed</span>
              <strong>{patient.roomBed}</strong>
            </div>
            <ArrowRight size={18} className="ipd-transfer-arrow" />
            <div>
              <span>New Bed</span>
              <strong>{selectedBed ? selectedBed.roomBed : "Select a bed above"}</strong>
            </div>
          </div>

          {/* Reason & Clinical Authorization */}
          <div className="ipd-transfer-meta">
            <label className="ipd-field">
              <span>
                Transfer Reason <b>*</b>
              </span>
              <input
                type="text"
                placeholder="e.g., Step-down from ICU, patient requested private suite"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>

            <label className="ipd-field">
              <span>
                Authorizing Clinician <b>*</b>
              </span>
              <input
                type="text"
                placeholder="Doctor / Nursing Supervisor name"
                value={authorizedBy}
                onChange={(e) => setAuthorizedBy(e.target.value)}
              />
            </label>
          </div>

          <label className="ipd-auth-check">
            <input
              type="checkbox"
              checked={clinicalApproved}
              onChange={(e) => setClinicalApproved(e.target.checked)}
            />
            <ShieldCheck size={16} />
            <span>
              I confirm clinical transfer authorization has been verified for this patient.
            </span>
          </label>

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
              className="ipd-btn-confirm-transfer"
              disabled={submitting}
            >
              {submitting ? "Transferring..." : "Confirm Transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
