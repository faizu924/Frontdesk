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
    </main>
  );
}
