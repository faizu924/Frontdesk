// Persistent IPD data store (localStorage-backed with atomic updates and audit logging)

export const IPD_STORAGE_KEY = "bloomlife-ipd-state-v1";
export const TODAY_ISO = "2026-12-17";

export const WARDS = [
  {
    id: "general-ward",
    floor: "1st Floor",
    name: "General Ward",
    roomPrefix: "Room 10",
    roomType: "Shared / General",
    bedType: "Standard Bed",
    beds: ["B1", "B2", "B3", "B4", "B5", "B6", "B7"],
  },
  {
    id: "icu",
    floor: "2nd Floor",
    name: "ICU",
    roomPrefix: "Room 20",
    roomType: "Intensive Care",
    bedType: "ICU Ventilator Bed",
    beds: ["B1", "B2", "B3", "B4", "B5", "B6", "B7"],
  },
  {
    id: "surgical-ward",
    floor: "3rd Floor",
    name: "Surgical Ward",
    roomPrefix: "Room 30",
    roomType: "Post-Op Recovery",
    bedType: "Electric Fowler Bed",
    beds: ["B1", "B2", "B3", "B4", "B5"],
  },
  {
    id: "maternity-ward",
    floor: "4th Floor",
    name: "Maternity Ward",
    roomPrefix: "Room 40",
    roomType: "Private Suite",
    bedType: "Maternity Bed",
    beds: ["B1", "B2", "B3", "B4"],
  },
];

export const INITIAL_MAINTENANCE_BEDS = ["icu-B2"];
export const INITIAL_CLEANING_BEDS = ["general-ward-B4"];

export const INITIAL_INPATIENTS = [
  {
    id: 1,
    ipdId: "IPD-2026-00201",
    uhid: "123456-000201",
    name: "Mr. Ramesh Kumar",
    age: 52,
    gender: "M",
    mobile: "9876543201",
    department: "General Medicine & Surgeries",
    doctor: "Dr. Anand",
    admittedOn: "2026-12-15",
    admittedTime: "09:30 AM",
    wardId: "general-ward",
    wardName: "General Ward",
    floor: "1st Floor",
    roomNumber: "Room 101",
    bedCode: "B1",
    roomBed: "Room 101 / B1",
    status: "Admitted",
    admissionType: "Scheduled",
    condition: "General Medicine",
    billingStatus: "Pending",
    totalBill: 24500,
    paidAmount: 10000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: true,
    avatarTone: "rose",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 2,
    ipdId: "IPD-2026-00202",
    uhid: "123456-000202",
    name: "Mrs. Priya Nair",
    age: 46,
    gender: "F",
    mobile: "9876543202",
    department: "Cardiology",
    doctor: "Dr. Kumar",
    admittedOn: "2026-12-16",
    admittedTime: "11:15 AM",
    wardId: "general-ward",
    wardName: "General Ward",
    floor: "1st Floor",
    roomNumber: "Room 103",
    bedCode: "B3",
    roomBed: "Room 103 / B3",
    status: "Admitted",
    admissionType: "Scheduled",
    condition: "Cardiology",
    billingStatus: "Paid",
    totalBill: 32000,
    paidAmount: 32000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: false,
    avatarTone: "mint",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 3,
    ipdId: "IPD-2026-00203",
    uhid: "123456-000203",
    name: "Mr. Karthik Raj",
    age: 36,
    gender: "M",
    mobile: "9876543203",
    department: "Orthopaedics & Surgeries",
    doctor: "Dr. Senthil",
    admittedOn: "2026-12-16",
    admittedTime: "02:45 PM",
    wardId: "general-ward",
    wardName: "General Ward",
    floor: "1st Floor",
    roomNumber: "Room 105",
    bedCode: "B5",
    roomBed: "Room 105 / B5",
    status: "Admitted",
    admissionType: "Emergency",
    condition: "Severe Pain",
    billingStatus: "Pending",
    totalBill: 18500,
    paidAmount: 5000,
    doctorApproval: false,
    dischargeSummaryReady: false,
    pendingBill: true,
    avatarTone: "amber",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 4,
    ipdId: "IPD-2026-00204",
    uhid: "123456-000204",
    name: "Mrs. Deepa Mohan",
    age: 29,
    gender: "F",
    mobile: "9876543204",
    department: "ENT & Surgeries",
    doctor: "Dr. Karthik",
    admittedOn: "2026-12-17",
    admittedTime: "08:20 AM",
    wardId: "surgical-ward",
    wardName: "Surgical Ward",
    floor: "3rd Floor",
    roomNumber: "Room 304",
    bedCode: "B4",
    roomBed: "Room 304 / B4",
    status: "Discharge Ready",
    admissionType: "Scheduled",
    condition: "ENT Post-Op",
    billingStatus: "Paid",
    totalBill: 21000,
    paidAmount: 21000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: false,
    avatarTone: "lavender",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 5,
    ipdId: "IPD-2026-00205",
    uhid: "123456-000205",
    name: "Mr. Suresh David",
    age: 60,
    gender: "M",
    mobile: "9876543205",
    department: "Critical Care Units",
    doctor: "Dr. Hari",
    admittedOn: "2026-12-14",
    admittedTime: "06:10 PM",
    wardId: "icu",
    wardName: "ICU",
    floor: "2nd Floor",
    roomNumber: "Room 201",
    bedCode: "B1",
    roomBed: "Room 201 / B1",
    status: "Admitted",
    admissionType: "Scheduled",
    condition: "Critical Care",
    billingStatus: "Paid",
    totalBill: 68000,
    paidAmount: 68000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: false,
    avatarTone: "sky",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 6,
    ipdId: "IPD-2026-00206",
    uhid: "123456-000206",
    name: "Mr. Anish Verma",
    age: 44,
    gender: "M",
    mobile: "9876543206",
    department: "Critical Care Units",
    doctor: "Dr. Janani",
    admittedOn: "2026-12-17",
    admittedTime: "07:50 AM",
    wardId: "icu",
    wardName: "ICU",
    floor: "2nd Floor",
    roomNumber: "Room 205",
    bedCode: "B5",
    roomBed: "Room 205 / B5",
    status: "Admitted",
    admissionType: "Emergency",
    condition: "Low BP",
    billingStatus: "Pending",
    totalBill: 45000,
    paidAmount: 15000,
    doctorApproval: false,
    dischargeSummaryReady: false,
    pendingBill: true,
    avatarTone: "rose",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 7,
    ipdId: "IPD-2026-00207",
    uhid: "123456-000207",
    name: "Mr. Karthick",
    age: 39,
    gender: "M",
    mobile: "9876543207",
    department: "Critical Care Units",
    doctor: "Dr. Hari",
    admittedOn: "2026-12-16",
    admittedTime: "10:05 AM",
    wardId: "icu",
    wardName: "ICU",
    floor: "2nd Floor",
    roomNumber: "Room 207",
    bedCode: "B7",
    roomBed: "Room 207 / B7",
    status: "Admitted",
    admissionType: "Transfer",
    condition: "ICU",
    billingStatus: "Paid",
    totalBill: 52000,
    paidAmount: 52000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: false,
    avatarTone: "mint",
    transferHistory: [],
    dischargedAt: null,
    dischargeRemarks: "",
  },
  {
    id: 8,
    ipdId: "IPD-2026-00208",
    uhid: "123456-000208",
    name: "Mrs. Ananya John",
    age: 31,
    gender: "F",
    mobile: "9876543208",
    department: "Gynaecology",
    doctor: "Dr. Meenakshi",
    admittedOn: "2026-12-15",
    admittedTime: "04:15 PM",
    wardId: "maternity-ward",
    wardName: "Maternity Ward",
    floor: "4th Floor",
    roomNumber: "Room 401",
    bedCode: "B1",
    roomBed: "Room 401 / B1",
    status: "Discharged",
    admissionType: "Scheduled",
    condition: "Maternity Care",
    billingStatus: "Paid",
    totalBill: 29000,
    paidAmount: 29000,
    doctorApproval: true,
    dischargeSummaryReady: true,
    pendingBill: false,
    avatarTone: "pink",
    transferHistory: [],
    dischargedAt: "2026-12-16 03:30 PM",
    dischargeRemarks: "Routine recovery complete.",
  },
];

export function computeLengthOfStay(admittedOn, referenceIso = TODAY_ISO) {
  if (!admittedOn) return "1 day";
  const [ay, am, ad] = admittedOn.split("-").map(Number);
  const [ry, rm, rd] = referenceIso.split("-").map(Number);
  const start = new Date(ay, am - 1, ad);
  const end = new Date(ry, rm - 1, rd);
  const diff = Math.max(1, Math.round((end - start) / 86400000) + 1);
  return `${diff} ${diff === 1 ? "day" : "days"}`;
}

export function buildBedCatalog() {
  return WARDS.flatMap((ward) =>
    ward.beds.map((bedCode) => {
      const idx = Number(bedCode.replace("B", ""));
      const roomNumber = `${ward.roomPrefix}${idx}`;
      return {
        key: `${ward.id}-${bedCode}`,
        wardId: ward.id,
        wardName: ward.name,
        floor: ward.floor,
        roomType: ward.roomType,
        bedType: ward.bedType,
        roomNumber,
        bedCode,
        roomBed: `${roomNumber} / ${bedCode}`,
      };
    })
  );
}

export function loadIpdState() {
  try {
    const raw = window.localStorage.getItem(IPD_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.inpatients)) {
        return {
          inpatients: parsed.inpatients,
          maintenanceBeds: Array.isArray(parsed.maintenanceBeds)
            ? parsed.maintenanceBeds
            : INITIAL_MAINTENANCE_BEDS,
          cleaningBeds: Array.isArray(parsed.cleaningBeds)
            ? parsed.cleaningBeds
            : INITIAL_CLEANING_BEDS,
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        };
      }
    }
  } catch {
    /* ignore storage errors */
  }
  return {
    inpatients: INITIAL_INPATIENTS,
    maintenanceBeds: INITIAL_MAINTENANCE_BEDS,
    cleaningBeds: INITIAL_CLEANING_BEDS,
    auditLogs: [],
  };
}

export function saveIpdState(state) {
  try {
    window.localStorage.setItem(IPD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore storage errors */
  }
}

export function formatCurrentTimestamp() {
  const now = new Date();
  const datePart = now.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { datePart, timePart, full: `${datePart}, ${timePart}` };
}
