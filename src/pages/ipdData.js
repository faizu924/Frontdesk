/* ---------------------------------------------------------------------------
   IPD data layer
   ---------------------------------------------------------------------------
   The project had no ward / bed / admission records, so this file adds the
   minimum structure needed. Patients are NOT duplicated here: an admission only
   stores the `patientId` of an existing "IP Patient" record from the Dashboard
   data (name, UHID, age, doctor ... are always read from that record).

   Replace WARDS / ADMISSION_SEED with real data when a backend is available.
   --------------------------------------------------------------------------- */

/* ---- Ward and bed master ------------------------------------------------- */
const makeBeds = (prefix, count) =>
  Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${String(index + 1).padStart(2, "0")}`,
  }));

export const WARDS = [
<<<<<<< HEAD
  { id: "general-ward", name: "General Ward", floor: "1 Floor", beds: makeBeds("GW", 8) },
  { id: "icu", name: "ICU", floor: "2 Floor", beds: makeBeds("ICU", 4) },
  { id: "surgical-ward", name: "Surgical Ward", floor: "3 Floor", beds: makeBeds("SW", 6) },
  { id: "maternity-ward", name: "Maternity Ward", floor: "4 Floor", beds: makeBeds("MW", 4) },
=======
  { id: "general-ward", name: "General Ward", beds: makeBeds("GW", 8) },
  { id: "icu", name: "ICU", beds: makeBeds("ICU", 4) },
>>>>>>> origin/main
];

/* ---- Admission records ----------------------------------------------------
   One record = one stay of one patient in one bed.
     admitOffset     days from today the patient is admitted (0 = today)
     dischargeOffset days from today the patient is discharged, or null while
                     the patient is still admitted

   A bed is occupied on a date when:  admittedOn <= date < dischargedOn
   (the discharge day itself is already free, so a patient admitted yesterday
   and discharged today shows as occupied yesterday and available today).

   Offsets are used so the sample stays meaningful whatever day the app opens.
<<<<<<< HEAD
   `patientId` values are ids of existing Dashboard patient records (IP Patient
   group and Appointments group). */
=======
   `patientId` values are the ids of the Dashboard's existing IP Patient group. */
>>>>>>> origin/main
const ADMISSION_SEED = [
  { patientId: 20001, wardId: "general-ward", bedId: "GW-02", admitOffset: -3, dischargeOffset: null },
  { patientId: 20002, wardId: "icu", bedId: "ICU-01", admitOffset: -2, dischargeOffset: null },
  { patientId: 20003, wardId: "general-ward", bedId: "GW-04", admitOffset: -6, dischargeOffset: -1 },
  { patientId: 20004, wardId: "general-ward", bedId: "GW-05", admitOffset: -1, dischargeOffset: 0 },
  { patientId: 20005, wardId: "general-ward", bedId: "GW-05", admitOffset: 0, dischargeOffset: null },
  { patientId: 20006, wardId: "icu", bedId: "ICU-03", admitOffset: 2, dischargeOffset: 5 },
<<<<<<< HEAD

  /* Admissions of existing patients from other departments. These ids are the
     Dashboard's Appointments records (Trauma, Cardiology, General Medicine, ENT,
     Surgery, Obstetrics, Diabetology), so no patient is duplicated. */
  { patientId: 1, wardId: "icu", bedId: "ICU-04", admitOffset: -1, dischargeOffset: null },
  { patientId: 11, wardId: "icu", bedId: "ICU-03", admitOffset: -5, dischargeOffset: -2 },
  { patientId: 12, wardId: "general-ward", bedId: "GW-01", admitOffset: -2, dischargeOffset: null },
  { patientId: 61, wardId: "general-ward", bedId: "GW-03", admitOffset: -4, dischargeOffset: 1 },
  { patientId: 62, wardId: "general-ward", bedId: "GW-06", admitOffset: -1, dischargeOffset: 2 },
  { patientId: 41, wardId: "general-ward", bedId: "GW-07", admitOffset: -2, dischargeOffset: null },
  { patientId: 51, wardId: "surgical-ward", bedId: "SW-01", admitOffset: -2, dischargeOffset: 3 },
  { patientId: 81, wardId: "surgical-ward", bedId: "SW-02", admitOffset: -1, dischargeOffset: null },
  { patientId: 82, wardId: "surgical-ward", bedId: "SW-04", admitOffset: -3, dischargeOffset: 0 },
  { patientId: 2, wardId: "surgical-ward", bedId: "SW-05", admitOffset: -4, dischargeOffset: null },
  { patientId: 71, wardId: "maternity-ward", bedId: "MW-01", admitOffset: -1, dischargeOffset: 2 },
  { patientId: 72, wardId: "maternity-ward", bedId: "MW-03", admitOffset: 0, dischargeOffset: 3 },
];

/* ---- Bed maintenance windows ----------------------------------------------
   A bed under maintenance cannot be used, so it is shown as "Maintenance" on
   every date inside its window (both ends included). `toOffset: null` keeps the
   bed in maintenance until the record is edited. Same offset idea as above. */
const MAINTENANCE_SEED = [
  { bedId: "ICU-02", fromOffset: -1, toOffset: 2 },
=======
>>>>>>> origin/main
];

/* ---- Date helpers (all dates are local "YYYY-MM-DD" strings) -------------- */
const pad = (value) => String(value).padStart(2, "0");

export const toIsoDate = (date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseIsoDate = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const addDaysToIso = (iso, days) => {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

export const formatIsoDate = (iso, options) =>
  parseIsoDate(iso).toLocaleDateString(
    "en-IN",
    options || { day: "2-digit", month: "short", year: "numeric" }
  );

/* ---- Admissions with real dates ------------------------------------------ */
export const buildAdmissions = (baseDate = new Date()) => {
  const today = toIsoDate(baseDate);
  return ADMISSION_SEED.map(({ admitOffset, dischargeOffset, ...admission }) => ({
    ...admission,
    admittedOn: addDaysToIso(today, admitOffset),
    dischargedOn:
      dischargeOffset === null ? null : addDaysToIso(today, dischargeOffset),
  }));
};

<<<<<<< HEAD
/* ---- Maintenance windows with real dates --------------------------------- */
export const buildMaintenance = (baseDate = new Date()) => {
  const today = toIsoDate(baseDate);
  return MAINTENANCE_SEED.map(({ bedId, fromOffset, toOffset }) => ({
    bedId,
    from: addDaysToIso(today, fromOffset),
    to: toOffset === null ? null : addDaysToIso(today, toOffset),
  }));
};

/* True when the bed is under maintenance on `isoDate`. */
export const isBedUnderMaintenance = (maintenance, bedId, isoDate) =>
  maintenance.some(
    (window) =>
      window.bedId === bedId &&
      window.from <= isoDate &&
      (window.to === null || isoDate <= window.to)
  );

=======
>>>>>>> origin/main
/* ---- Bed availability for a selected date ---------------------------------
   Returns the admission that holds the bed on `isoDate`, or null if the bed is
   available that day. ISO strings compare correctly as plain text. */
export const findAdmissionForBedOnDate = (admissions, bedId, isoDate) => {
  const matches = admissions.filter(
    (admission) =>
      admission.bedId === bedId &&
      admission.admittedOn <= isoDate &&
      (admission.dischargedOn === null || isoDate < admission.dischargedOn)
  );
  if (!matches.length) return null;
  // Defensive: if records ever overlap, the most recent admission wins.
  return matches.reduce((latest, current) =>
    current.admittedOn > latest.admittedOn ? current : latest
  );
};