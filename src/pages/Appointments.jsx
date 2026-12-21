import { X } from "lucide-react";
<<<<<<< HEAD
import React, {
=======
import {
>>>>>>> origin/main
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AppointmentCard,
  DragRail,
  getAppointmentBoard,
  getMinutesFromTime,
  getPatientDisplayName,
  rescheduleSharedAppointments,
  setSharedPatientStatus,
  timeSlotDefinitions,
  usePatientStatuses,
  useSharedRoster,
} from "./Dashboard";
import "./Appointments.css";

/* ------------------------------------------------------------------ */
/*  CONSTANTS + MOCK DATA  (calendar summary + reschedule screen only; */
/*  the appointment cards come from the Dashboard data)                */
/* ------------------------------------------------------------------ */

const TABS = [
  { key: "all", label: "All appointments" },
  { key: "out", label: "Out patients" },
  { key: "in", label: "In patients" },
  { key: "emergency", label: "Emergency", dot: true },
  { key: "reschedule", label: "Reschedule" },
];

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/* Per-day summary used by calendar rings + popup. key = YYYY-MM-DD */
/*
  Only the 4 category counts + completed are stored.
  total   = consultation + surgery + administration + advance
  pending = total - completed
  The calendar ring colours are drawn from the SAME counts, so the ring
  always matches what the popup shows.
*/
const DAY_DATA = {
  "2026-03-02": { consultation: 6, surgery: 0, administration: 0, advance: 0, completed: 4 },
  "2026-03-03": { consultation: 4, surgery: 3, administration: 0, advance: 0, completed: 3 },
  "2026-03-05": { consultation: 0, surgery: 0, administration: 0, advance: 5, completed: 5 },
  "2026-03-07": { consultation: 0, surgery: 0, administration: 0, advance: 8, completed: 8 },
  "2026-03-08": { consultation: 0, surgery: 0, administration: 0, advance: 9, completed: 9 },
  "2026-03-09": { consultation: 0, surgery: 0, administration: 0, advance: 7, completed: 7 },
  "2026-03-11": { consultation: 0, surgery: 0, administration: 0, advance: 10, completed: 10 },
  "2026-03-12": { consultation: 0, surgery: 0, administration: 0, advance: 6, completed: 6 },
  "2026-03-14": { consultation: 6, surgery: 0, administration: 1, advance: 0, completed: 5 },
  "2026-03-17": { consultation: 5, surgery: 4, administration: 1, advance: 0, completed: 6 },
  "2026-03-19": { consultation: 11, surgery: 0, administration: 0, advance: 2, completed: 10 },
  "2026-03-20": { consultation: 15, surgery: 2, administration: 0, advance: 0, completed: 13 },
  "2026-03-22": { consultation: 5, surgery: 0, administration: 0, advance: 0, completed: 3 },
  "2026-03-23": { consultation: 4, surgery: 4, administration: 0, advance: 1, completed: 4 },
  "2026-03-24": { consultation: 3, surgery: 5, administration: 0, advance: 0, completed: 4 },
  "2026-03-25": { consultation: 9, surgery: 0, administration: 2, advance: 0, completed: 7 },
  "2026-03-26": { consultation: 12, surgery: 2, administration: 0, advance: 0, completed: 8 },
  "2026-03-29": { consultation: 2, surgery: 3, administration: 0, advance: 0, completed: 2 },
  "2026-03-30": { consultation: 3, surgery: 4, administration: 0, advance: 0, completed: 3 },
};

const CATEGORIES = [
  { key: "consultation", label: "Consultation", color: "#18e0e8" },
  { key: "surgery", label: "Surgery", color: "#c40000" },
  { key: "administration", label: "Administration", color: "#ff9d00" },
  { key: "advance", label: "Advance", color: "#2bb24c" },
];

const getSummary = (key) => {
  const d = DAY_DATA[key];
  if (!d) return null;
  const total = CATEGORIES.reduce((sum, c) => sum + d[c.key], 0);
  return { ...d, total, pending: Math.max(total - d.completed, 0) };
};

/* Builds a multi-colour ring: each category gets an arc proportional to its count */
function ringBackground(summary) {
  if (!summary || !summary.total) return "#d4d4d4";
  let acc = 0;
  const stops = [];
  CATEGORIES.forEach((c) => {
    const v = summary[c.key];
    if (!v) return;
    const start = acc;
    acc += (v / summary.total) * 100;
    stops.push(`${c.color} ${start.toFixed(2)}% ${acc.toFixed(2)}%`);
  });
  return `conic-gradient(${stops.join(", ")})`;
}

const pad = (n) => String(n).padStart(2, "0");
const toKey = (y, m, d) => {
  const dt = new Date(y, m, d);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
};

/* ------------------------------------------------------------------ */
<<<<<<< HEAD
/*  AVATAR  (professional illustrated portrait, real photo optional)   */
/* ------------------------------------------------------------------ */

const SKIN_TONES = [
  { skin: "#c68a5e", shade: "#b4784d" },
  { skin: "#b87a4f", shade: "#a56a42" },
  { skin: "#d6a074", shade: "#c28d62" },
  { skin: "#a86b43", shade: "#955b36" },
  { skin: "#c99263", shade: "#b6805a" },
];
const HAIR_COLORS = ["#16110f", "#1f1612", "#2a1d16", "#0e0b0a"];
const BACKDROPS = ["#dbe9fb", "#d9f0ee", "#e6e0f7", "#fde9d6", "#e1f0dc", "#f9e0e6"];
const MALE_TOPS = ["#2f5d9e", "#3c4a5e", "#5a7d9a", "#2e6b64", "#6a5b8c", "#7a5a45"];
const FEMALE_TOPS = ["#b54a6b", "#2f7f86", "#6b4fa3", "#c1693c", "#3f6fb5", "#4c8a5b"];

const hashName = (name) => {
  let h = 7;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return h;
};
const pickBy = (arr, h, salt) => arr[Math.floor(h / (salt + 1)) % arr.length];

function Portrait({ name, gender }) {
  const h = hashName(name);
  const female = /^f/i.test(gender || "");
  const tone = pickBy(SKIN_TONES, h, 1);
  const hair = pickBy(HAIR_COLORS, h, 2);
  const bg = pickBy(BACKDROPS, h, 3);
  const top = pickBy(female ? FEMALE_TOPS : MALE_TOPS, h, 4);
  const variant = pickBy([0, 1, 2], h, 5);
  const glasses = !female && pickBy([0, 1, 2], h, 6) === 0;

  const maleHair =
    variant === 1
      ? "M32 45 C28 22 44 17 54 20 C66 22 72 30 68 45 C66 36 60 30 46 31 C38 32 34 38 32 45 Z"
      : "M32.5 44 C30 24 40 20 50 20 C60 20 70 24 67.5 44 C66 36 62 31 50 31 C38 31 34 36 32.5 44 Z";
  const femaleHair =
    variant === 1
      ? "M32 46 C29 24 46 16 58 22 C68 26 70 36 68 46 C64 35 56 30 44 33 C38 36 34 40 32 46 Z"
      : "M32 46 C30 26 40 21 50 21 C60 21 70 26 68 46 C65 34 58 30 50 31 C42 30 35 34 32 46 Z";

  return (
    <svg
      className="ap-avatar ap-avatar-art"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={name}
    >
      <rect width="100" height="100" fill={bg} />

      {/* long hair behind shoulders */}
      {female && variant !== 2 && (
        <path d="M29 46 C26 20 74 20 71 46 L75 84 C60 92 40 92 25 84 Z" fill={hair} />
      )}

      {/* shoulders / clothing */}
      <path d="M8 100 C10 78 28 72 50 72 C72 72 90 78 92 100 Z" fill={top} />

      {/* neck */}
      <path d="M43 58 H57 V74 C57 78 43 78 43 74 Z" fill={tone.shade} />

      {/* collar / neckline */}
      {female ? (
        <path d="M42 72 Q50 88 58 72 Z" fill={tone.skin} />
      ) : (
        <path d="M41 73 L50 86 L59 73 L55 71 L50 77 L45 71 Z" fill="#ffffff" />
      )}

      {/* ears */}
      <ellipse cx="33.5" cy="47" rx="3" ry="4.5" fill={tone.shade} />
      <ellipse cx="66.5" cy="47" rx="3" ry="4.5" fill={tone.shade} />
      {female && (
        <>
          <circle cx="33.5" cy="52.5" r="1.5" fill="#d4af37" />
          <circle cx="66.5" cy="52.5" r="1.5" fill="#d4af37" />
        </>
      )}

      {/* head */}
      <ellipse cx="50" cy="45" rx="17" ry="20" fill={tone.skin} />

      {/* beard (some men) */}
      {!female && variant === 2 && (
        <path
          d="M33 48 C33 64 41 69 50 69 C59 69 67 64 67 48 C64 58 58 61 50 61 C42 61 36 58 33 48 Z"
          fill={hair}
        />
      )}

      {/* hair */}
      {female && variant === 2 && <circle cx="50" cy="17.5" r="8.5" fill={hair} />}
      <path d={female ? femaleHair : maleHair} fill={hair} />

      {/* face */}
      <path d="M38.5 40 Q43 38 47.5 40" stroke={hair} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M52.5 40 Q57 38 61.5 40" stroke={hair} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="43" cy="45" r="1.7" fill="#2b2220" />
      <circle cx="57" cy="45" r="1.7" fill="#2b2220" />
      <path d="M50 46 Q48.5 52 50.5 52.5" stroke={tone.shade} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M44.5 57 Q50 60.5 55.5 57" stroke="#7a3b30" strokeWidth="1.6" fill="none" strokeLinecap="round" />

      {glasses && (
        <g fill="none" stroke="#2b2b2b" strokeWidth="1.3">
          <circle cx="43" cy="45" r="5.5" />
          <circle cx="57" cy="45" r="5.5" />
          <path d="M48.5 45 H51.5" />
        </g>
      )}
    </svg>
  );
}

function Avatar({ name, src, gender }) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        className="ap-avatar"
        src={src}
        alt={name}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }
  return <Portrait name={name} gender={gender} />;
}

/* ------------------------------------------------------------------ */
=======
>>>>>>> origin/main
/*  SEARCH PANEL                                                       */
/* ------------------------------------------------------------------ */

function SelectBox({ value, onChange, label, children }) {
  return (
    <span className="ap-select-wrap">
      <select className="ap-input ap-select" value={value} onChange={onChange} aria-label={label}>
        {children}
      </select>
    </span>
  );
}

function SearchPanel({ filters, setFilters, cal, onYearMonth, onDay, onSearch, onCancel }) {
  const change = (e) =>
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  const input = (name, placeholder) => (
    <input
      key={name}
      name={name}
      value={filters[name]}
      onChange={change}
      placeholder={placeholder}
      className="ap-input"
      type="text"
      autoComplete="off"
    />
  );

  const daysInMonth = new Date(cal.year, cal.month + 1, 0).getDate();
  const yearStart = Math.min(2020, cal.year);
  const yearEnd = Math.max(2040, cal.year);
  const years = Array.from({ length: yearEnd - yearStart + 1 }, (_, i) => yearStart + i);

  return (
    <section className="ap-card ap-search">
      <h3 className="ap-card-title">Search Details</h3>
      <form
        className="ap-search-grid"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
      >
        {input("uhid", "UHID")}
        {input("department", "Department")}
        {input("name", "Patient name")}
        {input("doctor", "Doctor")}

        {/* Date filter: year + month drive the calendar on the right */}
        <div className="ap-date-group" role="group" aria-label="Date filter">
          <SelectBox
            label="Year"
            value={cal.year}
            onChange={(e) => onYearMonth(Number(e.target.value), cal.month)}
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </SelectBox>

          <SelectBox
            label="Month"
            value={cal.month}
            onChange={(e) => onYearMonth(cal.year, Number(e.target.value))}
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </SelectBox>

          <SelectBox label="Date" value={filters.day} onChange={(e) => onDay(e.target.value)}>
            <option value="">Date</option>
            {Array.from({ length: daysInMonth }, (_, i) => (
              <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
            ))}
          </SelectBox>
        </div>

        {input("source", "Source")}

        <div className="ap-search-actions">
          <button type="button" className="ap-btn ap-btn-cancel" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="ap-btn ap-btn-primary">
            Search Details
          </button>
        </div>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CALENDAR                                                           */
/* ------------------------------------------------------------------ */

function Calendar({ year, month, onChangeMonth, selectedDay, onSelectDay }) {
  const cells = useMemo(() => {
    const first = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const out = [];

    for (let i = first - 1; i >= 0; i--) {
      out.push({ day: prevDays - i, other: true, key: toKey(year, month - 1, prevDays - i) });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      out.push({ day: d, other: false, key: toKey(year, month, d) });
    }
    let next = 1;
    while (out.length % 7 !== 0 || out.length < 35) {
      out.push({ day: next, other: true, key: toKey(year, month + 1, next) });
      next++;
    }
    return out;
  }, [year, month]);

  const summary = selectedDay ? getSummary(selectedDay) : null;

  return (
    <section className="ap-card ap-calendar">
      <div className="ap-cal-head">
        <button className="ap-round-btn" onClick={() => onChangeMonth(-1)} aria-label="Previous month">‹</button>
        <h3>{MONTH_NAMES[month]}</h3>
        <button className="ap-round-btn" onClick={() => onChangeMonth(1)} aria-label="Next month">›</button>
      </div>

      <div className="ap-cal-week">
        {WEEK_DAYS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      {selectedDay && summary ? (
        <div className="ap-day-popup" key={selectedDay}>
          <div className="ap-day-popup-head">
            <h4>
              {Number(selectedDay.slice(8))} {MONTH_NAMES[Number(selectedDay.slice(5, 7)) - 1]} {selectedDay.slice(0, 4)}
            </h4>
            <button className="ap-close" onClick={() => onSelectDay(null)} aria-label="Close">×</button>
          </div>

          <div className="ap-day-popup-body">
            <ul className="ap-legend">
              {CATEGORIES.map((c) => (
                <li key={c.key}>
                  <i style={{ background: c.color }} />
                  {c.label}
                  <b>: {summary[c.key]} Patients</b>
                </li>
              ))}
            </ul>
            <div className="ap-day-totals">
              <p>Completed Patients : {summary.completed}</p>
              <p>Pending Patients : {pad(summary.pending)}</p>
              <p className="ap-total">Total Patients : {summary.total}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="ap-cal-grid">
          {cells.map((c) => {
            const s = getSummary(c.key);
            return (
              <button
                key={c.key}
                className={`ap-day ${s ? "has-data" : ""}`}
                style={s ? { background: ringBackground(s) } : undefined}
                onClick={() => s && onSelectDay(c.key)}
                tabIndex={s ? 0 : -1}
                title={
                  s
                    ? CATEGORIES.filter((x) => s[x.key] > 0)
                        .map((x) => `${x.label}: ${s[x.key]}`)
                        .join(" | ")
                    : undefined
                }
              >
                <span className="ap-day-num">{c.day}</span>
              </button>
            );
          })}
        </div>
      )}

      {!selectedDay && (
        <div className="ap-cal-key">
          {CATEGORIES.map((c) => (
            <span key={c.key}>
              <i style={{ background: c.color }} />
              {c.label}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  APPOINTMENT CARDS  (the Dashboard card, grouped department-wise)  */
/* ------------------------------------------------------------------ */

/* Tabs map onto the Dashboard's own categories (Appointments / OPD / IP). */
const TAB_GROUP_KEYS = {
  all: ["appointments", "opd", "ip"],
  out: ["opd"],
  in: ["ip"],
  emergency: ["appointments", "opd", "ip"],
};

/* Outcome pill shown on this page: Check In / Not Coming / Completed.
   Ongoing and Next stay on the Dashboard. */
const getOutcome = (entry) => {
  if (entry.isDone) return "Completed";
  if (entry.isManualAbsent) return "Not Coming";
  if (entry.status === "Check In") return "Check In";
  return "";
};

/* Same pill classes the Dashboard uses (Check In has no Dashboard pill,
   so it borrows the pill geometry and gets its own colours in the CSS). */
const OUTCOME_LABEL_CLASS = {
  Completed: "bl-completed-label",
  "Not Coming": "bl-absent-label",
  "Check In": "bl-ongoing-label ap-checkin-label",
};

const appointmentIsoDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : toKey(d.getFullYear(), d.getMonth(), d.getDate());
};

const patientCountLabel = (n) => `${n} ${n === 1 ? "patient" : "patients"}`;

/* Details panel: the Dashboard's own `bl-patient-details` markup and classes,
   opened beside the card exactly like the Dashboard. The rows / buttons are
   the Appointments page's existing details and actions. */
function AppointmentDetailsPanel({ entry, onClose, onCheckIn, onNotComing, onComplete, onReschedule }) {
  const p = entry.patient;
  const outcome = getOutcome(entry);
  const completed = entry.isDone;

  return (
    <section className="bl-patient-details" aria-label={`${p.name} details`}>
      <header className="bl-details-header">
        <div className="bl-details-heading">
          <strong>{getPatientDisplayName(p)} {p.spouseOrFatherName}</strong>
          <span>{p.time} / {p.appointmentDate}</span>
        </div>

        <div className="bl-details-controls">
          <button
            type="button"
            className="bl-details-close"
            title="Close details"
            aria-label="Close details"
            onClick={onClose}
          >
            <X size={13} />
          </button>
        </div>
      </header>

      <div className="bl-details-table">
        <div className="bl-details-row"><span>1. Name</span><i>:</i><b>{p.name}</b></div>
        <div className="bl-details-row"><span>2. Appointment</span><i>:</i><b>{p.time} / {p.appointmentDate}</b></div>
        <div className="bl-details-row"><span>3. Age</span><i>:</i><b>{p.age}</b></div>
        <div className="bl-details-row"><span>4. Patient visit</span><i>:</i><b>{p.condition}</b></div>
        <div className="bl-details-row"><span>5. Status</span><i>:</i><b>{outcome || "Scheduled"}</b></div>
        <div className="bl-details-row">
          <span>6. Action</span>
          <i>:</i>
          <b className="ap-details-actions">
            {entry.status !== "Check In" && !completed && (
              <button type="button" className="ap-mini-btn green" onClick={() => onCheckIn(p.id)}>Check In</button>
            )}
            {!entry.isManualAbsent && !completed && (
              <button type="button" className="ap-mini-btn red" onClick={() => onNotComing(p.id)}>Not Coming</button>
            )}
            {!completed && (
              <button type="button" className="ap-mini-btn teal" onClick={() => onComplete(p.id)}>Complete</button>
            )}
            <button type="button" className="ap-mini-btn blue" onClick={onReschedule}>Reschedule</button>
          </b>
        </div>
      </div>
    </section>
  );
}

/* Doctor-wise rows inside a department: that doctor's patient cards in a
   Dashboard rail, with the doctor's name above the cards (under the department heading). */
function AppointmentRail({ entries, selectedId, onSelect, railKey, renderPanel }) {
  const doctorGroups = useMemo(() => {
    const byDoctor = new Map();
    entries.forEach((entry) => {
      const doctor = entry.patient.doctor;
      if (!byDoctor.has(doctor)) byDoctor.set(doctor, []);
      byDoctor.get(doctor).push(entry);
    });
    return [...byDoctor.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [entries]);

  return (
    <>
      {doctorGroups.map(([doctor, list]) => {
        return (
          <div className="bl-doctor-group" key={doctor}>
            <p className="ap-doctor-label">{doctor}</p>
            <div className="bl-doctor-row">
              <DragRail anchorKey={`${railKey}-${doctor}`} focusId={selectedId}>
                {list.map((entry) => {
                  const outcome = getOutcome(entry);
                  const isSelected = selectedId === entry.patient.id;
                  return (
                    <article
                      className={`bl-patient-item ${isSelected ? "is-expanded" : ""}`}
                      data-pid={entry.patient.id}
                      key={entry.patient.id}
                    >
                      <AppointmentCard
                        patient={entry.patient}
                        isSelected={isSelected}
                        isDone={entry.isDone}
                        isAbsent={entry.isManualAbsent}
                        labelText={outcome}
                        labelClass={OUTCOME_LABEL_CLASS[outcome] || ""}
                        onSelect={onSelect}
                      />

                      {isSelected && renderPanel(entry)}
                    </article>
                  );
                })}
              </DragRail>
            </div>
          </div>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  RESCHEDULE SCREEN                                                  */
/* ------------------------------------------------------------------ */

/* Everything on this screen is built from the same appointment board the
   Appointments tabs use (the Dashboard's data + registrations + earlier
   reschedules). Nothing is hard-coded: departments, doctors, dates, slots and
   patients all come from that board, and a reschedule writes the new
   department / doctor / date / time / slot back through the Dashboard's shared
   roster, so every page that reads the appointment data sees the change. */
const noop = () => {};

/* The Dashboard books each doctor in 15-minute steps inside every one-hour slot. */
const QUARTER_STEPS = [0, 15, 30, 45];

const minutesToTime = (total) => {
  const h24 = Math.floor(total / 60);
  const period = h24 >= 12 ? "PM" : "AM";
  return `${pad(h24 % 12 || 12)}:${pad(total % 60)} ${period}`;
};
const slotLabel = (slot) => `${minutesToTime(slot.start)} – ${minutesToTime(slot.end)}`;
const isoToDisplayDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });

/* Slot of a patient: the Dashboard's explicit slotId, else derived from the time. */
const slotIdOf = (patient) => {
  if (patient.slotId) return patient.slotId;
  const m = getMinutesFromTime(patient.time);
  return (timeSlotDefinitions.find((s) => m >= s.start && m < s.end) || {}).id || "";
};
const compareByTime = (a, b) =>
  getMinutesFromTime(a.patient.time) - getMinutesFromTime(b.patient.time);
const uniqueSorted = (values) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

/* Reschedule patient card = the Dashboard card (AppointmentCard), shown compact. */
function MiniCard({ entry, selected, onClick }) {
  const outcome = getOutcome(entry);
  return (
    <article className="bl-patient-item" data-pid={entry.patient.id}>
      <AppointmentCard
        patient={entry.patient}
        isSelected={Boolean(selected)}
        isDone={entry.isDone}
        isAbsent={entry.isManualAbsent}
        labelText={outcome}
        labelClass={OUTCOME_LABEL_CLASS[outcome] || ""}
        onSelect={onClick || noop}
      />
    </article>
  );
}

/* The fields shared by the From and To sections. From has a Date + Time group
   (`timeField` = the Time dropdown). To has no Time box: after the date is
   chosen, its free time slots appear as cards underneath. */
function AppointmentFields({
  heading,
  dept,
  onDept,
  deptOptions,
  doctor,
  onDoctor,
  doctorOptions,
  date,
  onDate,
  dateMin,
  timeField,
}) {
  return (
    <div className="ap-rs-filters">
      <h4 className="ap-rs-heading">{heading}</h4>
      <SelectBox label={`${heading} department`} value={dept} onChange={(e) => onDept(e.target.value)}>
        <option value="">Department</option>
        {deptOptions.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </SelectBox>
      <SelectBox label={`${heading} doctor`} value={doctor} onChange={(e) => onDoctor(e.target.value)}>
        <option value="">{dept ? "Doctor" : "Select department first"}</option>
        {doctorOptions.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </SelectBox>
      <div
        className={`ap-rs-datetime${timeField ? "" : " is-date-only"}`}
        role="group"
        aria-label={timeField ? `${heading} date and time` : `${heading} date`}
      >
        <input
          className="ap-input"
          type="date"
          min={dateMin}
          value={date}
          onChange={(e) => onDate(e.target.value)}
          aria-label={`${heading} date`}
        />
        {timeField}
      </div>
    </div>
  );
}

function ReschedulePanel({ board, nowMs, onDone, notify }) {
  const todayIso = useMemo(() => {
    const d = new Date(nowMs);
    return toKey(d.getFullYear(), d.getMonth(), d.getDate());
  }, [nowMs]);

  /* FROM: the existing appointment */
  const [dept, setDept] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState(todayIso);
  const [slotId, setSlotId] = useState("");
  const [loaded, setLoaded] = useState(null); // { dept, doctor, date, slotId }
  const [selected, setSelected] = useState([]); // patient ids
  const [after, setAfter] = useState("00:00");

  /* TO: the destination appointment (independent of From) */
  const [toDept, setToDept] = useState("");
  const [toDoctor, setToDoctor] = useState("");
  const [toDate, setToDate] = useState("");
  const [targetSlotId, setTargetSlotId] = useState("");

  /* every appointment with its calendar date and slot worked out once */
  const rows = useMemo(
    () =>
      board.map((entry) => ({
        ...entry,
        isoDate: appointmentIsoDate(entry.patient.appointmentDate),
        slot: slotIdOf(entry.patient),
      })),
    [board]
  );

  const deptOptions = useMemo(() => uniqueSorted(rows.map((e) => e.patient.department)), [rows]);
  const doctorsOf = (department) =>
    department
      ? uniqueSorted(rows.filter((e) => e.patient.department === department).map((e) => e.patient.doctor))
      : [];
  const doctorOptions = useMemo(() => doctorsOf(dept), [rows, dept]); // eslint-disable-line react-hooks/exhaustive-deps
  const toDoctorOptions = useMemo(() => doctorsOf(toDept), [rows, toDept]); // eslint-disable-line react-hooks/exhaustive-deps

  /* From: the hourly slots in which this doctor has appointments on this date */
  const slotOptions = useMemo(() => {
    if (!dept || !doctor || !date) return [];
    const inDay = rows.filter(
      (e) => e.patient.department === dept && e.patient.doctor === doctor && e.isoDate === date
    );
    return timeSlotDefinitions.filter((s) => inDay.some((e) => e.slot === s.id));
  }, [rows, dept, doctor, date]);

  const loadedEntries = useMemo(
    () =>
      loaded
        ? rows
            .filter(
              (e) =>
                e.patient.department === loaded.dept &&
                e.patient.doctor === loaded.doctor &&
                e.isoDate === loaded.date &&
                e.slot === loaded.slotId
            )
            .sort(compareByTime)
        : [],
    [rows, loaded]
  );

  /* To: for one doctor on one date, every hourly slot with the 15-minute times
     that are still free. A time is taken if that doctor already has an
     appointment at it; times already past (today) and the slot the patients are
     leaving are not offered. */
  const slotsFor = useCallback(
    (department, doc, iso) => {
      if (!department || !doc || !iso || iso < todayIso) return [];
      const occupied = new Set(
        rows
          .filter((e) => e.patient.department === department && e.patient.doctor === doc && e.isoDate === iso)
          .map((e) => getMinutesFromTime(e.patient.time))
      );
      const nowDate = new Date(nowMs);
      const nowMinutes = nowDate.getHours() * 60 + nowDate.getMinutes();
      const isToday = iso === todayIso;
      const sameAsSource =
        loaded && loaded.dept === department && loaded.doctor === doc && loaded.date === iso;
      return timeSlotDefinitions
        .filter((s) => !(sameAsSource && s.id === loaded.slotId))
        .map((slot) => ({
          slot,
          freeTimes: QUARTER_STEPS.map((step) => slot.start + step).filter(
            (m) => !occupied.has(m) && !(isToday && m <= nowMinutes)
          ),
        }));
    },
    [rows, todayIso, nowMs, loaded]
  );

  /* first date (from today) on which this doctor has a free slot, or "" */
  const nextAvailableDate = useCallback(
    (department, doc) => {
      for (let i = 0; i < 90; i += 1) {
        const d = new Date(`${todayIso}T12:00:00`);
        d.setDate(d.getDate() + i);
        const iso = toKey(d.getFullYear(), d.getMonth(), d.getDate());
        if (slotsFor(department, doc, iso).some((x) => x.freeTimes.length > 0)) return iso;
      }
      return "";
    },
    [slotsFor, todayIso]
  );

  const toReady = Boolean(toDept && toDoctor && toDate);
  const availableSlots = useMemo(
    () =>
      slotsFor(toDept, toDoctor, toDate)
        // the slot just used stays visible (even if now full) so the choice does not vanish
        .filter((x) => x.freeTimes.length > 0 || x.slot.id === targetSlotId),
    [slotsFor, toDept, toDoctor, toDate, targetSlotId]
  );

  const activeSlot = availableSlots.find((x) => x.slot.id === targetSlotId) || null;

  /* ---------- selection ---------- */
  const afterMinutes = (() => {
    const [h, m] = String(after || "00:00").split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  })();
  const eligible = loadedEntries.filter(
    (e) => !e.isDone && getMinutesFromTime(e.patient.time) >= afterMinutes
  );
  const selectedIds = selected.filter((id) => loadedEntries.some((e) => e.patient.id === id));
  const allSelected = eligible.length > 0 && eligible.every((e) => selectedIds.includes(e.patient.id));

  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () => setSelected(allSelected ? [] : eligible.map((e) => e.patient.id));

  /* ---------- From filters (each depends on the one before) ---------- */
  const changeDept = (value) => {
    setDept(value);
    setDoctor("");
    setSlotId("");
  };
  const changeDoctor = (value) => {
    setDoctor(value);
    setSlotId("");
  };
  const changeDate = (value) => {
    setDate(value);
    setSlotId("");
  };

  const loadPatients = () => {
    if (!dept || !doctor || !date || !slotId) {
      notify("Select department, doctor, date and time first");
      return;
    }
    const found = rows.some(
      (e) =>
        e.patient.department === dept &&
        e.patient.doctor === doctor &&
        e.isoDate === date &&
        e.slot === slotId
    );
    if (!found) {
      notify("No patients found for that selection");
      return;
    }
    setLoaded({ dept, doctor, date, slotId });
    setSelected([]); // the destination choice is left as it is
  };

  /* ---------- To filters: any change clears the chosen slot ---------- */
  const changeToDept = (value) => {
    setToDept(value);
    setToDoctor("");
    setTargetSlotId("");
  };
  const changeToDoctor = (value) => {
    setToDoctor(value);
    setTargetSlotId("");
    // no date chosen yet: start on the first date this doctor really has free slots (still editable)
    if (value && !toDate) setToDate(nextAvailableDate(toDept, value));
  };
  const changeToDate = (value) => {
    setToDate(value);
    setTargetSlotId("");
  };

  /* ---------- reschedule ---------- */
  const commit = () => {
    if (!loaded) {
      notify("Load patients first");
      return false;
    }
    if (!selectedIds.length) {
      notify("Select at least one patient to reschedule");
      return false;
    }
    if (!toReady) {
      notify("Select the destination department, doctor and date");
      return false;
    }
    if (!activeSlot) {
      notify("Choose an available destination time slot");
      return false;
    }
    if (activeSlot.freeTimes.length < selectedIds.length) {
      notify(
        `Only ${activeSlot.freeTimes.length} free time${activeSlot.freeTimes.length === 1 ? "" : "s"} in that slot`
      );
      return false;
    }
    const moving = loadedEntries.filter((e) => selectedIds.includes(e.patient.id));
    const moves = moving.map((entry, i) => ({
      id: entry.patient.id,
      department: toDept,
      doctor: toDoctor,
      time: minutesToTime(activeSlot.freeTimes[i]),
      appointmentDate: isoToDisplayDate(toDate),
      slotId: activeSlot.slot.id,
    }));
    rescheduleSharedAppointments(moves);
    moves.forEach((m) => setSharedPatientStatus(m.id, "Scheduled")); // a rescheduled visit is active again
    setSelected([]);
    notify(
      `${moves.length} appointment${moves.length > 1 ? "s" : ""} rescheduled to ${toDoctor}, ${isoToDisplayDate(toDate)}, ${slotLabel(activeSlot.slot)}`
    );
    return true;
  };

  const handleCancel = () => {
    setDept("");
    setDoctor("");
    setDate(todayIso);
    setSlotId("");
    setLoaded(null);
    setSelected([]);
    setAfter("00:00");
    setToDept("");
    setToDoctor("");
    setToDate("");
    setTargetSlotId("");
  };

  const handleOk = () => {
    if (selectedIds.length) {
      if (commit()) onDone();
      return;
    }
    onDone();
  };

  return (
    <div className="ap-rs">
      <div className="ap-rs-top">
        <label className="ap-rs-selectall">
          <input type="checkbox" checked={allSelected} onChange={toggleAll} />
          <span>Select all for Reschedule</span>
        </label>
        <input
          className="ap-time-chip"
          type="time"
          value={after}
          onChange={(e) => setAfter(e.target.value)}
          aria-label="Select patients after this time"
        />
        <span className="ap-rs-after">After</span>

        <div className="ap-rs-top-actions">
          <button className="ap-pill pill-cancel" onClick={handleCancel}>Cancel</button>
          <button className="ap-pill pill-ok" onClick={handleOk}>Ok</button>
        </div>
      </div>

      <div className="ap-rs-body">
        {/* ---------------- FROM: existing appointment ---------------- */}
        <div className="ap-rs-col">
          <AppointmentFields
            heading="From"
            dept={dept}
            onDept={changeDept}
            deptOptions={deptOptions}
            doctor={doctor}
            onDoctor={changeDoctor}
            doctorOptions={doctorOptions}
            date={date}
            onDate={changeDate}
            timeField={
              <SelectBox label="From time" value={slotId} onChange={(e) => setSlotId(e.target.value)}>
                <option value="">
                  {dept && doctor && date && !slotOptions.length ? "No appointments on this date" : "Time"}
                </option>
                {slotOptions.map((s) => (
                  <option key={s.id} value={s.id}>{slotLabel(s)}</option>
                ))}
              </SelectBox>
            }
          />

          <button className="ap-rs-btn move ap-rs-load" onClick={loadPatients}>
            Load Patients
          </button>

          <div className="ap-rs-cards ap-board bl-time-group">
            <div className="bl-doctor-row">
              <div className="ap-rs-track ap-rs-compact">
                {!loaded && (
                  <p className="ap-empty small">
                    Select department, doctor, date and time, then load the patients.
                  </p>
                )}
                {loaded && loadedEntries.length === 0 && (
                  <p className="ap-empty small">No patients left in this appointment.</p>
                )}
                {loadedEntries.map((entry) => (
                  <MiniCard
                    key={entry.patient.id}
                    entry={entry}
                    selected={selectedIds.includes(entry.patient.id)}
                    onClick={entry.isDone ? undefined : toggleOne}
                  />
                ))}
              </div>
            </div>
          </div>
          {loaded && (
            <p className="ap-rs-count">
              {patientCountLabel(loadedEntries.length)} · {selectedIds.length} selected
            </p>
          )}
        </div>

        <div className="ap-rs-divider" />

        {/* ---------------- TO: destination appointment ---------------- */}
        <div className="ap-rs-col">
          <AppointmentFields
            heading="To"
            dept={toDept}
            onDept={changeToDept}
            deptOptions={deptOptions}
            doctor={toDoctor}
            onDoctor={changeToDoctor}
            doctorOptions={toDoctorOptions}
            date={toDate}
            onDate={changeToDate}
            dateMin={todayIso}
          />

          {toReady && (
            <p className="ap-rs-slots-title">
              Available time slots
              {availableSlots.length > 0 && <span>{availableSlots.length} available</span>}
            </p>
          )}
          {toReady && (
            <div className="ap-rs-slots" role="group" aria-label="Available time slots">
              {availableSlots.length === 0 && (
                <div className="ap-empty small">
                  <p>
                    No available slots for {toDoctor} on {isoToDisplayDate(toDate)}. Select another date.
                  </p>
                  {(() => {
                    const next = nextAvailableDate(toDept, toDoctor);
                    return next ? (
                      <button type="button" className="ap-rs-nextdate" onClick={() => changeToDate(next)}>
                        Go to next available date: {isoToDisplayDate(next)}
                      </button>
                    ) : null;
                  })()}
                </div>
              )}
              {availableSlots.map(({ slot, freeTimes }) => {
                const tooFew = selectedIds.length > freeTimes.length;
                const active = targetSlotId === slot.id;
                return (
                  <button
                    type="button"
                    key={slot.id}
                    className={`ap-rs-slot ${active ? "is-active" : ""}`}
                    aria-pressed={active}
                    disabled={!active && (freeTimes.length === 0 || tooFew)}
                    onClick={() => setTargetSlotId(slot.id)}
                  >
                    <b>{slotLabel(slot)}</b>
                    <span>
                      {freeTimes.length === 0
                        ? "Full"
                        : tooFew
                          ? `Only ${freeTimes.length} free`
                          : `${freeTimes.length} free`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {!toReady && (
            <p className="ap-rs-hint">Select the destination department, doctor and date to see the available slots.</p>
          )}

          {selectedIds.length > 0 && (
            <p className="ap-rs-summary">
              Moving {patientCountLabel(selectedIds.length)}
              {activeSlot
                ? ` → ${toDoctor}, ${isoToDisplayDate(toDate)}, ${slotLabel(activeSlot.slot)}`
                : " — choose a destination slot"}
            </p>
          )}
          <button className="ap-rs-btn resched" onClick={commit}>
            Move &amp; Reschedule{selectedIds.length ? ` (${selectedIds.length})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN PAGE                                                          */
/* ------------------------------------------------------------------ */

/* year/month live in `cal` (shared with the calendar); `day` + `dateOn` belong to the filter */
const EMPTY_FILTERS = { uhid: "", department: "", name: "", doctor: "", source: "", day: "", dateOn: false };
const INITIAL_CAL = { year: 2026, month: 2 }; // March 2026

export default function Appointments() {
  /* Shared with the Dashboard: same statuses map, same registered patients,
     same appointment timing logic. */
  const patientStatuses = usePatientStatuses();
  const roster = useSharedRoster();

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [tab, setTab] = useState("all");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [toast, setToast] = useState("");
  /* list filters shown beside the tabs */
  const [deptFilter, setDeptFilter] = useState("");
  const [slotFilter, setSlotFilter] = useState("");

  const [cal, setCal] = useState(INITIAL_CAL);
  const [selectedDay, setSelectedDay] = useState(null);

  /* ---------- live clock ----------
     Appointment windows are minute-aligned, so the clock only needs to move
     when the minute changes (keeps the page light with many cards). */
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow((prev) => {
        const next = new Date();
        const sameMinute =
          next.getMinutes() === prev.getMinutes() &&
          next.getHours() === prev.getHours() &&
          next.getDate() === prev.getDate();
        return sameMinute ? prev : next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  /* ---------- toast ---------- */
  const notify = useCallback((msg) => setToast(msg), []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---------- calendar ---------- */
  const changeMonth = (delta) => {
    setSelectedDay(null);
    setFilters((f) => ({ ...f, day: "" }));
    setCal(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  /* year / month dropdowns -> move the calendar to that month */
  const handleYearMonth = (year, month) => {
    setCal({ year, month });
    setSelectedDay(null);
    setFilters((f) => ({ ...f, day: "", dateOn: true }));
  };

  /* date dropdown -> open that day's summary in the calendar (if it has data) */
  const handleDay = (day) => {
    setFilters((f) => ({ ...f, day, dateOn: true }));
    if (!day) {
      setSelectedDay(null);
      return;
    }
    const key = toKey(cal.year, cal.month, Number(day));
    setSelectedDay(getSummary(key) ? key : null);
  };

  /* clicking a day in the calendar keeps the date dropdown in sync */
  const selectDay = (key) => {
    setSelectedDay(key);
    const sameMonth = key && Number(key.slice(5, 7)) - 1 === cal.month;
    setFilters((f) => ({ ...f, day: sameMonth ? String(Number(key.slice(8))) : "" }));
  };

  /* ---------- search ---------- */
  const handleSearch = () => setApplied({ ...filters, year: cal.year, month: cal.month });

  const handleCancel = () => {
    setFilters(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setCal(INITIAL_CAL);
    setSelectedDay(null);
  };

  /* ---------- appointments from the Dashboard data ---------- */
  const board = useMemo(
    () =>
      getAppointmentBoard(
        TAB_GROUP_KEYS[tab] || TAB_GROUP_KEYS.all,
        now.getTime(),
        patientStatuses,
        roster
      ),
    [tab, now, patientStatuses, roster]
  );

  const visibleEntries = useMemo(() => {
    const has = (val, q) => !q || String(val ?? "").toLowerCase().includes(q.trim().toLowerCase());
    let datePrefix = "";
    if (applied.dateOn) {
      datePrefix = `${applied.year}-${pad(applied.month + 1)}`;
      if (applied.day) datePrefix += `-${pad(Number(applied.day))}`;
    }
    return board.filter(({ patient: p }) => {
      if (tab === "emergency" && p.priority !== "Emergency") return false;
      if (deptFilter && p.department !== deptFilter) return false;
      if (slotFilter && slotIdOf(p) !== slotFilter) return false;
      return (
        has(p.uhid, applied.uhid) &&
        has(p.department, applied.department) &&
        (has(p.name, applied.name) || has(getPatientDisplayName(p), applied.name)) &&
        has(p.doctor, applied.doctor) &&
        has(p.source, applied.source) &&
        (!datePrefix || appointmentIsoDate(p.appointmentDate).startsWith(datePrefix))
      );
    });
  }, [board, tab, applied, deptFilter, slotFilter]);

  /* options come from the appointments themselves (never hard-coded) */
  const filterDeptOptions = useMemo(
    () => uniqueSorted([...board.map((e) => e.patient.department), ...(deptFilter ? [deptFilter] : [])]),
    [board, deptFilter]
  );
  const filterSlotOptions = useMemo(() => {
    const used = new Set(board.map((e) => slotIdOf(e.patient)));
    return timeSlotDefinitions.filter((s) => used.has(s.id) || s.id === slotFilter);
  }, [board, slotFilter]);

  /* ---------- department-wise grouping ----------
     Only the departments already on the Dashboard appear. Completed
     appointments (manual or by the live clock) leave the active sections and
     show once, at the bottom, still grouped by their department. */
  const { deptSections, completedSections, completedCount } = useMemo(() => {
    const byTime = (a, b) =>
      getMinutesFromTime(a.patient.time) - getMinutesFromTime(b.patient.time);
    const byDept = new Map();
    visibleEntries.forEach((entry) => {
      const name = entry.patient.department;
      if (!byDept.has(name)) byDept.set(name, { active: [], done: [] });
      byDept.get(name)[entry.isDone ? "done" : "active"].push(entry);
    });

    const sorted = [...byDept.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    return {
      deptSections: sorted.map(([department, g]) => ({
        department,
        entries: g.active.sort(byTime),
      })),
      completedSections: sorted
        .filter(([, g]) => g.done.length)
        .map(([department, g]) => ({ department, entries: g.done.sort(byTime) })),
      completedCount: sorted.reduce((sum, [, g]) => sum + g.done.length, 0),
    };
  }, [visibleEntries]);

  /* ---------- patient actions (write to the shared statuses map) ---------- */
  const selectPatient = useCallback(
    (id) => setSelectedPatient((cur) => (cur === id ? null : id)),
    []
  );

  const checkIn = (id) => {
    setSharedPatientStatus(id, "Check In");
    notify("Patient checked in");
  };

  const markNotComing = (id) => {
    setSharedPatientStatus(id, "Not Coming");
    notify("Patient marked as not coming");
  };

  const completeAppointment = (id) => {
    setSharedPatientStatus(id, "Completed");
    setSelectedPatient(null);
    notify("Appointment marked as completed");
  };

  const goReschedule = () => {
    setSelectedPatient(null);
    setTab("reschedule");
  };

  const renderPanel = (entry) => (
    <AppointmentDetailsPanel
      entry={entry}
      onClose={() => setSelectedPatient(null)}
      onCheckIn={checkIn}
      onNotComing={markNotComing}
      onComplete={completeAppointment}
      onReschedule={goReschedule}
    />
  );

  /* ---------- render ---------- */
  return (
    <div className="ap-page">
      <main className="ap-main">
        <div className="ap-title-row">
          <h1>Appointments</h1>
          <button className="ap-add-booking">
            <span>＋</span> {tab === "reschedule" ? "Add Patients" : "Add Booking"}
          </button>
        </div>

        <div className="ap-top-grid">
          <SearchPanel
            filters={filters}
            setFilters={setFilters}
            cal={cal}
            onYearMonth={handleYearMonth}
            onDay={handleDay}
            onSearch={handleSearch}
            onCancel={handleCancel}
          />
          <Calendar
            year={cal.year}
            month={cal.month}
            onChangeMonth={changeMonth}
            selectedDay={selectedDay}
            onSelectDay={selectDay}
          />
        </div>

        <div className="ap-tabs-row">
          <div className="ap-tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                className={`ap-tab ${tab === t.key ? "active" : ""}`}
                onClick={() => {
                  setTab(t.key);
                  setSelectedPatient(null);
                }}
              >
                {t.label}
                {t.dot && <span className="ap-tab-dot" />}
              </button>
            ))}
          </div>

          {tab !== "reschedule" && (
            <div className="ap-list-filters" role="group" aria-label="Appointment filters">
              <SelectBox
                label="Filter by department"
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setSelectedPatient(null);
                }}
              >
                <option value="">All departments</option>
                {filterDeptOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </SelectBox>
              <SelectBox
                label="Filter by time slot"
                value={slotFilter}
                onChange={(e) => {
                  setSlotFilter(e.target.value);
                  setSelectedPatient(null);
                }}
              >
                <option value="">All time slots</option>
                {filterSlotOptions.map((slot) => (
                  <option key={slot.id} value={slot.id}>{slotLabel(slot)}</option>
                ))}
              </SelectBox>
            </div>
          )}
        </div>

        <section className="ap-list" key={tab === "reschedule" ? "rs" : "list"}>
          {tab === "reschedule" ? (
            <ReschedulePanel
              board={board}
              nowMs={now.getTime()}
              onDone={() => setTab("all")}
              notify={notify}
            />
          ) : visibleEntries.length === 0 ? (
            <p className="ap-empty">No appointments found.</p>
          ) : (
            <div className="ap-board bl-time-group bl-time-group-active">
              {deptSections.map((section) => (
                <section
                  className="bl-department-section"
                  key={section.department}
                  aria-label={`${section.department} appointments`}
                >
                  <div className="bl-department-heading">
                    <h3>{section.department}</h3>
                    <span className="bl-department-count">
                      {patientCountLabel(section.entries.length)}
                    </span>
                    <span className="bl-department-heading-line" />
                  </div>
                  {section.entries.length === 0 ? (
                    <p className="ap-dept-empty">No active appointments.</p>
                  ) : (
                    <AppointmentRail
                      entries={section.entries}
                      selectedId={selectedPatient}
                      onSelect={selectPatient}
                      railKey={`${tab}-${section.department}`}
                      renderPanel={renderPanel}
                    />
                  )}
                </section>
              ))}

              <section
                className="bl-department-section ap-completed-section"
                aria-label="Completed appointments"
              >
                <div className="bl-department-heading">
                  <h3>Completed Appointments</h3>
                  <span className="bl-department-count">{patientCountLabel(completedCount)}</span>
                  <span className="bl-department-heading-line" />
                </div>

                {completedSections.length === 0 ? (
                  <p className="ap-dept-empty">No completed appointments yet.</p>
                ) : (
                  completedSections.map((section) => (
                    <div className="ap-completed-dept-block" key={section.department}>
                      <div className="ap-completed-dept">
                        <h4>{section.department}</h4>
                        <span>{patientCountLabel(section.entries.length)}</span>
                      </div>
                      <AppointmentRail
                        entries={section.entries}
                        selectedId={selectedPatient}
                        onSelect={selectPatient}
                        railKey={`${tab}-done-${section.department}`}
                        renderPanel={renderPanel}
                      />
                        </div>
                  ))
                )}
              </section>
            </div>
          )}
        </section>
      </main>

      <div className={`ap-toast ${toast ? "show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
