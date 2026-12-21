<<<<<<< HEAD
import React, { useMemo, useRef, useState } from "react";
import {
  Search, CalendarDays, ChevronDown, Eye, FileText, UserRound,
  Phone, Mail, MapPin, Clock3, Activity, X, ArrowLeft
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./PatientManagement.css";
import PatientMedicalHistory from "../components/PatientMedicalHistory";

const COMMON_REPORT_IMAGES = {
  general: "src/assets/reports/general-checkup.webp",
  blood: "src/assets/reports/blood-checkup.webp",
  pregnancy: "src/assets/reports/pregnancy-checkup.webp",
  knee: "src/assets/reports/knee-xray.webp"
=======
import { useMemo, useRef, useState } from "react";
import {
  Search, CalendarDays, ChevronDown, Eye, FileText, UserRound, X
} from "lucide-react";
import "./PatientManagement.css";
import PatientMedicalHistory from "../components/PatientMedicalHistory";
import generalCheckupImage from "../assets/reports/general-checkup.webp";
import bloodCheckupImage from "../assets/reports/blood-checkup.webp";
import pregnancyCheckupImage from "../assets/reports/pregnancy-checkup.webp";
import kneeXrayImage from "../assets/reports/knee-xray.webp";

const COMMON_REPORT_IMAGES = {
  general: generalCheckupImage,
  blood: bloodCheckupImage,
  pregnancy: pregnancyCheckupImage,
  knee: kneeXrayImage
>>>>>>> origin/main
};

const patientsData = [
  {
    id: 1, doorNo: "5B", name: "Emila", email: "Emila08@gmail.com", age: 26, gender: "Female", paymentStatus: "Pending",
    department: "OPD", visit: "Prenatal checkup", uhid: "123456-000575",
    appointment: "15", doctor: "Dr. Smith", payment: "₹4,500",
    photo: "https://randomuser.me/api/portraits/women/44.jpg",
    city: "T. Nagar, Chennai", phone: "+91 1234567890", zip: "600012",
    address: "St. Stain Street", status: "Upcoming", registerDate: "12.03.2026",
    dob: "24.05.2000",
    reports: [
      { name: "General Checkup", doctor: "Dr. Swetha", date: "12 Mar, 2026", type: "Consultation", dueDate: "27 Mar, 2026", billStatus: "Pending", amount: 2500 },
      { name: "Blood Checkup", doctor: "Dr. Swetha", date: "23 Feb, 2026", type: "Lab Report", dueDate: "10 Mar, 2026", billStatus: "Pending", amount: 2000 },
      { name: "Hemoglobin Checkup", doctor: "Dr. Suruthi", date: "18 Feb, 2026", type: "Lab Report", dueDate: "05 Mar, 2026", billStatus: "Paid", amount: 800 },
      { name: "Thyroid Profile Checkup", doctor: "Dr. Suruthi", date: "12 Mar, 2026", type: "Lab Report", dueDate: "27 Mar, 2026", billStatus: "Paid", amount: 1000 },
      { name: "Vitamin D Checkup", doctor: "Dr. Swetha", date: "05 Mar, 2026", type: "Lab Report", dueDate: "20 Mar, 2026", billStatus: "Paid", amount: 900 },
      { name: "Blood Sugar Checkup", doctor: "Dr. Swetha", date: "28 Feb, 2026", type: "Lab Report", dueDate: "15 Mar, 2026", billStatus: "Paid", amount: 600 }
    ],
    checkupKeys: ["general", "blood", "hemoglobin", "thyroid", "vitamind", "sugar"]
  },
  {
    id: 2, doorNo: "14", name: "Emma Wilson", email: "emma.wilson@gmail.com", age: 28, gender: "Female", paymentStatus: "Pending",
    department: "OPD", visit: "Pregnancy checkup", uhid: "123456-000576",
    appointment: "18", doctor: "Dr. Kavya", payment: "₹2,800",
    photo: "https://randomuser.me/api/portraits/women/68.jpg",
    city: "Adyar, Chennai", phone: "+91 9876543210", zip: "600020",
    address: "2nd Main Road", status: "Upcoming", registerDate: "14.03.2026",
    dob: "18.08.1998",
    reports: [
      { name: "Pregnancy Checkup", doctor: "Dr. Kavya", date: "16 Mar, 2026", type: "Scan Report", dueDate: "31 Mar, 2026", billStatus: "Pending", amount: 2800 },
      { name: "Blood Checkup", doctor: "Dr. Swetha", date: "10 Mar, 2026", type: "Lab Report", dueDate: "25 Mar, 2026", billStatus: "Paid", amount: 1200 },
      { name: "General Checkup", doctor: "Dr. Kavya", date: "05 Mar, 2026", type: "Consultation", dueDate: "20 Mar, 2026", billStatus: "Paid", amount: 500 }
    ]
  },
  {
    id: 3, doorNo: "27A", name: "Robertson", email: "robertson@gmail.com", age: 30, gender: "Male",
    department: "OPD", visit: "Body scan", uhid: "123456-000577",
    appointment: "21", doctor: "Dr. Smith", payment: "₹1,200",
    photo: "https://randomuser.me/api/portraits/men/32.jpg",
    city: "Velachery, Chennai", phone: "+91 9876501234", zip: "600042",
    address: "Vijaya Nagar", status: "Completed", registerDate: "15.03.2026",
    dob: "12.11.1996",
    reports: [
      { name: "Knee Pain Checkup", doctor: "Dr. Smith", date: "15 Mar, 2026", type: "Radiology Report", dueDate: "30 Mar, 2026", billStatus: "Paid", amount: 900 },
      { name: "General Checkup", doctor: "Dr. Smith", date: "12 Mar, 2026", type: "Consultation", dueDate: "27 Mar, 2026", billStatus: "Paid", amount: 300 }
    ]
  },
  {
    id: 4, doorNo: "9", name: "Harini", email: "harini@gmail.com", age: 25, gender: "Female", paymentStatus: "Pending",
    department: "Cardiology", visit: "Heart checkup", uhid: "123456-000581",
    appointment: "24", doctor: "Dr. Meera", payment: "₹3,100",
    photo: "https://randomuser.me/api/portraits/women/21.jpg",
    city: "Anna Nagar, Chennai", phone: "+91 9000012345", zip: "600040",
    address: "Shanthi Colony", status: "Upcoming", registerDate: "16.03.2026",
    dob: "06.02.2001",
    reports: [
      { name: "Blood Checkup", doctor: "Dr. Meera", date: "17 Mar, 2026", type: "Lab Report", dueDate: "01 Apr, 2026", billStatus: "Pending", amount: 3100 },
      { name: "General Checkup", doctor: "Dr. Meera", date: "14 Mar, 2026", type: "Consultation", dueDate: "29 Mar, 2026", billStatus: "Paid", amount: 1800 }
    ]
  },
  {
    id: 5, doorNo: "112", name: "Nandhini", email: "nandhini@gmail.com", age: 32, gender: "Female",
    department: "Orthopaedics", visit: "Knee consultation", uhid: "123456-000582",
    appointment: "27", doctor: "Dr. Kumar", payment: "₹0",
    photo: "https://randomuser.me/api/portraits/women/52.jpg",
    city: "Tambaram, Chennai", phone: "+91 9888877777", zip: "600045",
    address: "GST Road", status: "Completed", registerDate: "18.03.2026",
    dob: "21.09.1994",
    reports: [
      { name: "Knee Pain Checkup", doctor: "Dr. Kumar", date: "18 Mar, 2026", type: "Radiology Report", dueDate: "02 Apr, 2026", billStatus: "Paid", amount: 0 },
      { name: "General Checkup", doctor: "Dr. Kumar", date: "11 Mar, 2026", type: "Consultation", dueDate: "26 Mar, 2026", billStatus: "Paid", amount: 0 }
    ]
  },
  {
    id: 6, doorNo: "3C", name: "Priya", email: "priya@gmail.com", age: 24, gender: "Female",
    department: "General Medicine", visit: "Fever consultation", uhid: "123456-000578",
    appointment: "30", doctor: "Dr. Swetha", payment: "₹850",
    photo: "https://randomuser.me/api/portraits/women/65.jpg",
    city: "Mylapore, Chennai", phone: "+91 9444411111", zip: "600004",
    address: "Luz Church Road", status: "Upcoming", registerDate: "19.03.2026",
    dob: "09.04.2002",
    reports: [
      { name: "Blood Checkup", doctor: "Dr. Swetha", date: "19 Mar, 2026", type: "Lab Report", dueDate: "03 Apr, 2026", billStatus: "Paid", amount: 500 },
      { name: "General Checkup", doctor: "Dr. Swetha", date: "18 Mar, 2026", type: "Consultation", dueDate: "02 Apr, 2026", billStatus: "Paid", amount: 350 }
    ]
  },
  {
    id: 7, doorNo: "68", name: "Aishwarya", email: "aishwarya@gmail.com", age: 29, gender: "Female",
    department: "Dermatology", visit: "Skin consultation", uhid: "123456-000583",
    appointment: "32", doctor: "Dr. Priya", payment: "₹1,500",
    photo: "https://randomuser.me/api/portraits/women/33.jpg",
    city: "Guindy, Chennai", phone: "+91 9555512345", zip: "600032",
    address: "Race Course Road", status: "Completed", registerDate: "20.03.2026",
    dob: "02.01.1997",
    reports: [
      { name: "General Checkup", doctor: "Dr. Priya", date: "20 Mar, 2026", type: "Consultation", dueDate: "04 Apr, 2026", billStatus: "Paid", amount: 1500 }
    ]
  },
  {
    id: 8, doorNo: "41", name: "Kavya", email: "kavya@gmail.com", age: 35, gender: "Female",
    department: "Neurology", visit: "Migraine review", uhid: "123456-000579",
    appointment: "35", doctor: "Dr. John", payment: "₹2,000",
    photo: "https://randomuser.me/api/portraits/women/29.jpg",
    city: "Porur, Chennai", phone: "+91 9333312345", zip: "600116",
    address: "Mount Poonamallee Road", status: "Upcoming", registerDate: "21.03.2026",
    dob: "15.06.1991",
    reports: [
      { name: "General Checkup", doctor: "Dr. John", date: "21 Mar, 2026", type: "Consultation", dueDate: "05 Apr, 2026", billStatus: "Paid", amount: 1200 }
    ]
  }
];

const BILL_STATUSES = ["Paid", "Pending"];

// First letter of the patient's name, used for the circular profile avatar.
const getInitial = (name) => (String(name || "").trim().charAt(0) || "?").toUpperCase();

// One complete address: door number, street, area, city and PIN code (wraps to a second line when long).
const getFullAddress = (patient) =>
  [patient.doorNo, patient.address, patient.city, patient.zip].map((v) => String(v || "").trim()).filter(Boolean).join(", ");

// Payment status of one bill (falls back to Pending if a record has none).
const getBillStatus = (report) => (BILL_STATUSES.includes(report.billStatus) ? report.billStatus : "Pending");

const formatMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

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

// Billing status of a patient comes from their bill records: any unpaid bill means billing is Pending.
const getBillingStatus = (patient) =>
  (patient.reports || []).some((report) => getBillStatus(report) === "Pending") ? "Pending" : "Paid";

// Soft pastel colours for the initial avatars in the patients list (stable for each patient).
const AVATAR_PALETTE = [
  { bg: "#e4f1fb", fg: "#3b7cb0" },
  { bg: "#e5f6ee", fg: "#2f8a63" },
  { bg: "#fdeee3", fg: "#c0703a" },
  { bg: "#f1eafb", fg: "#7c5cb5" },
  { bg: "#fde8ef", fg: "#bf5479" },
  { bg: "#fff4d6", fg: "#a87b12" }
];
const getAvatarColors = (patient) => {
  const key = String(patient.name || patient.id || "");
  const hash = [...key].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

// Scrolls the page (and any scrollable parent container) back to the top.
const scrollToTop = (element) => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  let node = element ? element.parentElement : null;
  while (node) {
    const { overflowY } = window.getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      node.scrollTo({ top: 0, behavior: "smooth" });
    }
    node = node.parentElement;
  }
};

const tabs = [
  { key: "All Patients", label: "All Patients" },
  { key: "Upcoming", label: "Upcoming" },
  { key: "Completed", label: "Completed" }
];

export default function PatientManagement() {
<<<<<<< HEAD
  const navigate = useNavigate();
  // Back goes to the previous page (e.g. All Appointments); falls back to the dashboard.
  const goBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate("/dashboard");
  };
=======
>>>>>>> origin/main
  // All patients use the same four shared report images.
  const [patients] = useState(() => patientsData.map((patient) => ({
    ...patient,
    reportImages: COMMON_REPORT_IMAGES
  })));
  const [selectedId, setSelectedId] = useState(patientsData[0].id);
  const [activeTab, setActiveTab] = useState("All Patients");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");
  const [activeReport, setActiveReport] = useState(null);
  const pageRef = useRef(null);

  const selectedPatient = patients.find((p) => p.id === selectedId) || patients[0];
  const billingPending = getBillingStatus(selectedPatient) === "Pending";
  const pendingAmount = formatMoney(getBillTotals(selectedPatient).pending);
  const doctors = [...new Set(patients.map((p) => p.doctor))];

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      const tabMatch = activeTab === "All Patients" || p.status === activeTab;
      const searchMatch = !q || [p.name, p.uhid, p.phone, p.department, p.visit]
        .some((v) => String(v).toLowerCase().includes(q));
      const doctorMatch = !doctorFilter || p.doctor === doctorFilter;
      const dateMatch = !dateFilter || p.registerDate === dateFilter;
      return tabMatch && searchMatch && doctorMatch && dateMatch;
    });
  }, [patients, activeTab, search, dateFilter, doctorFilter]);

  const counts = {
    all: patients.length,
    upcoming: patients.filter((p) => p.status === "Upcoming").length,
    completed: patients.filter((p) => p.status === "Completed").length
  };

  const selectPatient = (patient) => {
    setSelectedId(patient.id);
    setActiveReport(null);
    // View Profile: bring the person back to the top, where the patient profile is shown.
    scrollToTop(pageRef.current);
  };

  return (
    <main className="pm-page" ref={pageRef}>
  

      <div className="pm-page-heading">
        <div>
          <p className="pm-eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
          <h1>OP Management</h1>
        </div>
        <span className="pm-record-count"><UserRound size={16} /> {counts.all} Patient Records</span>
      </div>

      {activeReport !== null ? (
        <PatientMedicalHistory
<<<<<<< HEAD
=======
          key={`${selectedPatient.id}-${activeReport}`}
>>>>>>> origin/main
          patient={selectedPatient}
          reportIndex={activeReport}
          onBack={() => setActiveReport(null)}
        />
      ) : (
        <>
      <section className="pm-overview">
        <article className="pm-profile-card pm-panel">
          <div className="pm-profile-avatar" aria-label={selectedPatient.name}>
            {getInitial(selectedPatient.name)}
          </div>
          <h2>{selectedPatient.name}</h2>
          <a href={`mailto:${selectedPatient.email}`}>{selectedPatient.email}</a>
          <div className="pm-profile-stats">
            <div><span>Appointment no</span><strong>{selectedPatient.appointment}</strong></div>
            <div><span>Doctor</span><strong>{selectedPatient.doctor}</strong></div>
            <div className="pm-payment-summary">
              <span>{billingPending ? "Pending" : "Payment"}</span>
              <strong>
                <span className={`pm-pay-pill ${billingPending ? "pending" : "paid"}`}>
                  {billingPending ? pendingAmount : "Paid"}
                </span>
              </strong>
            </div>
          </div>
        </article>

        <article className="pm-demographics pm-panel">
          <div className="pm-info-grid pm-info-layout">
            <div className="pm-info-col">
              <div><span>Gender</span><strong>{selectedPatient.gender}</strong></div>
              <div><span>UHID</span><strong>{selectedPatient.uhid}</strong></div>
              <div><span>Mobile no</span><strong>{selectedPatient.phone}</strong></div>
            </div>
            <div className="pm-info-col">
              <div><span>Date of birth</span><strong>{selectedPatient.dob}</strong></div>
              <div><span>Register date</span><strong>{selectedPatient.registerDate}</strong></div>
              <div><span>Department</span><strong>{selectedPatient.department}</strong></div>
            </div>
            <div className="pm-info-address">
              <span>Address</span><strong>{getFullAddress(selectedPatient)}</strong>
            </div>
          </div>
        </article>

        <article className="pm-reports pm-panel">
          <div className="pm-section-title">
            <div><h2>Bill Reports</h2><span>{selectedPatient.reports.length} records</span></div>
          </div>
          <div className="pm-report-list pm-bill-list">
            <div className="pm-bill-head" aria-hidden="true">
              <span>Bill / Service</span>
              <span>Doctor</span>
              <span>Due Date</span>
              <span>Payment Status</span>
              <span>Action</span>
            </div>
            {selectedPatient.reports.map((report, index) => {
              const billStatus = getBillStatus(report);
              return (
                <button className={`pm-bill-row ${billStatus.toLowerCase()} ${activeReport === index ? "selected" : ""}`}
                  key={`${report.name}-${index}`} onClick={() => setActiveReport(index)} type="button">
                  <span className="pm-bill-name">{report.name}</span>
                  <span>{report.doctor}</span>
                  <span>{report.dueDate || "-"}</span>
                  <span className="pm-bill-status">{billStatus}</span>
                  <Eye size={16} />
                </button>
              );
            })}
          </div>
          {activeReport !== null && (
            <div className="pm-report-preview">
              <span><FileText size={15} /> {selectedPatient.reports[activeReport]?.name}</span>
              <button type="button" onClick={() => setActiveReport(null)} aria-label="Close report"><X size={15}/></button>
              <small>{selectedPatient.reports[activeReport]?.type} · {selectedPatient.reports[activeReport]?.doctor} · {selectedPatient.reports[activeReport]?.date}</small>
            </div>
          )}
        </article>
      </section>

      <section className="pm-list-section">
        <div className="pm-list-heading">
          <div>
            <h2>Patients list</h2>
            <p>Search, filter and review registered patient records</p>
          </div>
          <div className="pm-list-filters">
            <label className="pm-search">
              <Search size={17}/>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, UHID..." />
            </label>
            <label className="pm-date-filter">
              <CalendarDays size={16}/>
              <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} aria-label="Filter by registration date"/>
            </label>
            <label className="pm-doctor-filter">
              <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)} aria-label="Filter by doctor">
                <option value="">All Doctors</option>
                {doctors.map((doctor) => <option key={doctor}>{doctor}</option>)}
              </select>
              <ChevronDown size={15}/>
            </label>
          </div>
        </div>

        <div className="pm-list-card pm-panel">
          <div className="pm-tabs" role="tablist" aria-label="Patient status">
            {tabs.map((tab) => (
              <button key={tab.key} type="button" role="tab" aria-selected={activeTab === tab.key}
                className={activeTab === tab.key ? "active" : ""} onClick={() => setActiveTab(tab.key)}>
                {tab.label}
                <span>{tab.key === "All Patients" ? counts.all : tab.key === "Upcoming" ? counts.upcoming : counts.completed}</span>
              </button>
            ))}
          </div>

          <div className="pm-patient-rows">
            {filteredPatients.map((patient) => (
              <article className={`pm-patient-row ${selectedId === patient.id ? "selected" : ""}`} key={patient.id}>
                <div className="pm-row-photo pm-row-avatar" aria-hidden="true"
                  style={{ background: getAvatarColors(patient).bg, color: getAvatarColors(patient).fg }}>
                  {getInitial(patient.name)}
                </div>
                <div className="pm-row-field pm-name-field"><span>Name</span><strong>{patient.name}</strong></div>
                <div className="pm-row-field"><span>Age</span><strong>{patient.age}</strong></div>
                <div className="pm-row-field"><span>Gender</span><strong>{patient.gender}</strong></div>
                <div className="pm-row-field"><span>Department</span><strong>{patient.department}</strong></div>
                <div className="pm-row-field pm-visit-field"><span>Patient visit</span><strong>{patient.visit}</strong></div>
                <div className="pm-row-field"><span>UHID</span><strong>{patient.uhid}</strong></div>
                <div className="pm-row-status-group">
                  <span className={`pm-row-status ${patient.status.toLowerCase()}`}>{patient.status}</span>
                  {getBillingStatus(patient) === "Pending" && (
                    <span className="pm-row-status pending-amount">
                      Pending · {formatMoney(getBillTotals(patient).pending)}
                    </span>
                  )}
                </div>
                <button type="button" className="pm-view-button" onClick={() => selectPatient(patient)}>
                  <Eye size={16}/> View Profile
                </button>
              </article>
            ))}
            {filteredPatients.length === 0 && (
              <div className="pm-empty">
                <Search size={25}/>
                <strong>No patients found</strong>
                <span>Change the search text or filters and try again.</span>
              </div>
            )}
          </div>
        </div>
      </section>
        </>
      )}
    </main>
  );
}