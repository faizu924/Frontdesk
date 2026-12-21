import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
<<<<<<< HEAD
import AdmissionForm from "../components/AdmissionForm";
=======
>>>>>>> origin/main
import {
  Search,
  ChevronDown,
  CalendarDays,
  Stethoscope,
  BedDouble,
  Users,
  FileText,
  UserPlus,
  ReceiptText,
  X,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Clock,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
<<<<<<< HEAD
  LayoutDashboard,
=======
>>>>>>> origin/main
  Hospital,
  Activity,
  Cross,
  HeartPulse,
<<<<<<< HEAD
  Smile,
  HandHeart,
  MonitorCheck,
=======
  HandHeart,
>>>>>>> origin/main
  Ear,
  Pill,
  Baby,
  Syringe,
  BriefcaseMedical,
  Save,
  CalendarClock,
  Phone,
  UserRound,
  MapPin,
  AlertTriangle,
  ClipboardList,
<<<<<<< HEAD
  HeartHandshake,
  ShieldPlus,
  Droplets,
  Droplet,
  RefreshCw,
  Brain,
  FlaskConical,
  Bone,
  BrainCircuit,
  Ribbon,
  Wind,
  Scan,
  Tablets,
  Apple,
  Ambulance,
  Dna,
  PersonStanding,
  Leaf,
  Headset,
} from "lucide-react";
import bloomLifeLogo from "/src/assets/logo.webp";
=======
} from "lucide-react";
import bloomLifeLogo from "../assets/logo.webp";
>>>>>>> origin/main
import "./Dashboard.css";
import "./selector-glass.css";

/* ---------------------------------------------------------------------------
   DragRail (inlined from the old project's components/DragRail.jsx so this
   page stays a single drop-in file)
   --------------------------------------------------------------------------- */
/**
 * Horizontal rail that slides by mouse-drag / touch-swipe / trackpad.
 * No arrow buttons and no visible scrollbar.
 * When `anchorKey` changes (e.g. the time slot changes) the rail glides so the
 * card with id `anchorId` sits at the left edge.
 */
export function DragRail({ anchorKey, anchorId, focusId, children }) {
  const railRef = useRef(null);
  const firstRun = useRef(true);
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0, lastX: 0, lastT: 0, vx: 0 });
  const raf = useRef(0);

  const updateEdges = () => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.classList.toggle("can-left", el.scrollLeft > 4);
    el.classList.toggle("can-right", el.scrollLeft < max - 4);
  };

  // Glide to the selected time slot's first patient
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const target = anchorId ? el.querySelector(`[data-pid="${anchorId}"]`) : null;
    const left = target ? Math.max(0, target.offsetLeft - 12) : 0;
    el.scrollTo({ left, behavior: firstRun.current ? "auto" : "smooth" });
    firstRun.current = false;
    const t = setTimeout(updateEdges, 50);
    // small "peek" so it is obvious the row can be slid
    let t2, t3;
    if (el.scrollWidth > el.clientWidth + 4) {
      t2 = setTimeout(() => el.scrollTo({ left: left + 110, behavior: "smooth" }), 900);
      t3 = setTimeout(() => el.scrollTo({ left, behavior: "smooth" }), 1700);
    }
    return () => { clearTimeout(t); clearTimeout(t2); clearTimeout(t3); };
  }, [anchorKey, anchorId]);

  // When a card is opened, make sure the card and its details (beside it) are in view
  useEffect(() => {
    const el = railRef.current;
    if (!el || !focusId) return;
    const target = el.querySelector(`[data-pid="${focusId}"]`);
    if (!target) return;
    const t = setTimeout(() => {
      const left = Math.max(0, target.offsetLeft - 12);
      const right = target.offsetLeft + target.offsetWidth - el.clientWidth + 24;
      const wanted = Math.min(left, Math.max(el.scrollLeft, right));
      el.scrollTo({ left: Math.max(0, wanted), behavior: "smooth" });
    }, 60);
    return () => clearTimeout(t);
  }, [focusId]);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => {
      window.removeEventListener("resize", updateEdges);
      cancelAnimationFrame(raf.current);
    };
  }, [children]);

  const onMouseDown = (event) => {
    if (event.button !== 0) return;
    // Don't start a rail drag from inside the opened details panel
    if (event.target.closest(".bl-patient-details")) return;
    const el = railRef.current;
    cancelAnimationFrame(raf.current);
    const d = drag.current;
    d.active = true;
    d.moved = false;
    d.startX = event.clientX;
    d.startLeft = el.scrollLeft;
    d.lastX = event.clientX;
    d.lastT = performance.now();
    d.vx = 0;

    const onMove = (e) => {
      if (!d.active) return;
      const dx = e.clientX - d.startX;
      if (!d.moved && Math.abs(dx) > 5) {
        d.moved = true;
        el.classList.add("is-dragging");
      }
      if (d.moved) {
        e.preventDefault();
        el.scrollLeft = d.startLeft - dx;
        const now = performance.now();
        const dt = Math.max(1, now - d.lastT);
        d.vx = ((e.clientX - d.lastX) / dt) * 16; // px per frame
        d.lastX = e.clientX;
        d.lastT = now;
      }
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      d.active = false;
      el.classList.remove("is-dragging");
      if (d.moved) {
        // short inertia so the slide feels natural
        let v = d.vx;
        const step = () => {
          if (Math.abs(v) < 0.4) return;
          el.scrollLeft -= v;
          v *= 0.94;
          raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
        // swallow the click that follows a drag
        setTimeout(() => { d.moved = false; }, 0);
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  // A drag must not open the patient card underneath
  const onClickCapture = (event) => {
    if (drag.current.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <div className="bl-rail-wrap">
      <div
        className="bl-patient-rail"
        ref={railRef}
        onMouseDown={onMouseDown}
        onClickCapture={onClickCapture}
        onScroll={updateEdges}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="bl-patient-track">{children}</div>
      </div>
    </div>
  );
}


// Custom department icons (inline SVG avoids unsupported lucide-react exports).
function ToothDepartmentIcon({ size = 48, strokeWidth = 1.75 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14.2 7.5C9.4 9.2 7.2 14.4 9.1 20.2c1.2 3.8 3.1 6.2 4.2 10.9 1.1 4.7 2.2 9.4 5 9.4 2.5 0 2.8-5.2 5.7-5.2s3.2 5.2 5.7 5.2c2.8 0 3.9-4.7 5-9.4 1.1-4.7 3-7.1 4.2-10.9 1.9-5.8-.3-11-5.1-12.7-3.5-1.2-6.4.8-9.8.8s-6.3-2-9.8-.8Z"
        stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.2 13.2c1.7 1.1 3.8 1.6 5.8 1.6s4.1-.5 5.8-1.6"
        stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round"/>
    </svg>
  );
}

function GlucoseMeterDepartmentIcon({ size = 48, strokeWidth = 1.75 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="12" y="4.5" width="24" height="34" rx="6"
        stroke="currentColor" strokeWidth={strokeWidth}/>
      <rect x="17" y="10" width="14" height="12" rx="2"
        stroke="currentColor" strokeWidth={strokeWidth}/>
      <path d="M21 16h6M24 13v6M20 27h8M24 38.5V44"
        stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round"/>
      <path d="M20 44h8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round"/>
    </svg>
  );
}

function PregnantWomanDepartmentIcon({ size = 48 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M 88 1 L 74 4 L 51 13 L 36 23 L 21 38 L 11 53 L 3 73 L 0 87 L 0 109 L 4 127 L 11 144 L 23 162 L 35 174 L 53 186 L 71 193 L 95 197 L 115 196 L 135 191 L 150 184 L 163 175 L 178 160 L 185 150 L 196 125 L 199 109 L 199 88 L 192 61 L 188 53 L 184 51 L 182 53 L 178 70 L 173 76 L 168 78 L 143 79 L 140 81 L 138 85 L 137 93 L 132 103 L 122 112 L 105 119 L 106 123 L 112 124 L 122 123 L 129 120 L 136 121 L 145 135 L 149 139 L 159 140 L 159 142 L 156 145 L 148 146 L 134 136 L 127 136 L 122 140 L 118 152 L 112 158 L 103 162 L 96 163 L 81 160 L 70 153 L 62 143 L 58 129 L 59 113 L 65 97 L 65 90 L 61 82 L 54 74 L 52 68 L 52 59 L 54 52 L 63 40 L 73 34 L 87 32 L 102 37 L 113 47 L 116 54 L 116 64 L 112 72 L 112 84 L 108 88 L 98 91 L 92 96 L 93 99 L 101 105 L 104 105 L 107 102 L 107 100 L 110 99 L 112 101 L 113 111 L 120 110 L 124 107 L 129 99 L 131 90 L 135 81 L 143 73 L 150 70 L 162 68 L 169 61 L 169 54 L 163 29 L 160 22 L 156 18 L 142 10 L 126 4 L 111 1 Z M 82 7 L 112 6 L 134 12 L 150 20 L 157 27 L 163 49 L 164 60 L 161 63 L 144 67 L 135 73 L 129 81 L 123 100 L 118 105 L 116 98 L 109 93 L 114 90 L 117 85 L 117 73 L 121 64 L 121 54 L 116 43 L 108 35 L 92 28 L 83 27 L 76 28 L 66 32 L 54 42 L 49 51 L 47 59 L 47 67 L 49 75 L 60 91 L 60 96 L 54 113 L 53 129 L 55 139 L 58 146 L 68 158 L 83 166 L 103 167 L 110 165 L 119 159 L 128 141 L 135 142 L 140 147 L 147 151 L 154 151 L 159 149 L 163 145 L 165 139 L 164 137 L 158 134 L 152 135 L 140 118 L 137 116 L 128 114 L 138 103 L 142 93 L 143 86 L 145 84 L 168 83 L 176 80 L 181 75 L 186 61 L 193 81 L 194 110 L 192 121 L 188 133 L 177 153 L 160 171 L 152 177 L 137 185 L 116 191 L 93 192 L 79 190 L 63 185 L 46 176 L 28 160 L 19 148 L 11 132 L 5 109 L 6 81 L 13 60 L 22 45 L 39 27 L 49 20 L 65 12 Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd" />
    </svg>
  );
}
const categoryConfig = [
  { key: "appointments", label: "Appointments", type: "Appointment", count: 28, Icon: CalendarDays, tone: "appointments" },
  { key: "opd", label: "OPD", type: "OPD", count: 14, Icon: Stethoscope, tone: "opd" },
  { key: "ip", label: "IP Patient", type: "IP Patient", count: 10, Icon: BedDouble, tone: "ip" },
  { key: "referral", label: "Referral", type: "Referral", count: 12, Icon: Users, tone: "referral" },
  { key: "pending", label: "Pending bills", type: "Pending Bill", count: 10, Icon: FileText, tone: "pending" },
];

const patientNames = [
  "Ananya", "Priya", "Kavya", "Divya", "Harini", "Nandhini", "Aishwarya",
  "Meera", "Keerthana", "Janani", "Malathi", "Shalini", "Charumathi",
  "Sowmya", "Deepika", "Sneha", "Pavithra", "Anitha", "Madhumitha",
  "Sanjana", "Gayathri", "Kavitha", "Aparna", "Sangeetha", "Vaishnavi",
  "Asha", "Rithika", "Lavanya", "Swetha", "Monisha", "Nivetha",
  "Akshaya", "Keerthi", "Bhavya", "Yazhini", "Sahana", "Nithya",
  "Tharani", "Pooja", "Mithra", "Sujitha", "Abinaya", "Roshini",
  "Janaki", "Sathya", "Malar", "Vidhya", "Ramya"
];

const familyNames = [
  "John", "Kumar", "Raj", "Prakash", "Ramesh", "Arun", "Joseph",
  "Suresh", "Mohan", "David", "Vijay", "Anand", "Karthik", "Ravi",
  "Manoj", "Bala", "Senthil", "Ashok", "Hari", "Naveen",
];

<<<<<<< HEAD
const conditions = [
  "Prenatal Checkup", "Blood Sugar Checkup", "Fever Checkup", "Pregnancy Checkup",
  "Medical Checkup", "General Consultation", "Heart Checkup", "Regular Health Checkup",
  "Dental Consultation", "Emergency Checkup", "Vaccination", "Body Scan",
  "Follow-up Consultation", "ENT Consultation", "Skin Checkup", "Surgery Review",
];

// All 30 hospital departments / modules from the Hospital Management System mindmap.
export const departments = [
  "Gynaecology",
  "Reproductive Medicine",
  "Integrated Sexual Health",
  "General Medicine & Surgeries",
  "Anaesthesiology",
  "Urology & Surgeries",
  "Nephrology",
  "Dialysis",
  "Gastroenterology",
  "Psychiatry & Counselling",
  "Laboratory",
  "Orthopaedics & Surgeries",
  "Accident & Trauma",
  "Neurology & Surgeries",
  "Medical & Surgical Oncology",
  "Cardiology",
  "Pulmonology",
  "Critical Care Units",
  "Radiology",
  "Paediatrics & Surgeries",
  "ENT & Surgeries",
  "Pharmacy",
  "Nutrition & Dietary",
  "Ambulance Services",
  "IVF",
  "Dental",
  "Physiotherapy",
  "AYUSH Wellness",
  "HRM",
  "CRM",
];

// Patient visits by department.
const patientVisitsByDepartment = {
  "Gynaecology": ["Prenatal Checkup", "Pregnancy Checkup", "Gynaecology Consultation"],
  "Reproductive Medicine": ["Fertility Consultation", "Reproductive Follow-up"],
  "Integrated Sexual Health": ["Sexual Health Consultation", "Wellness Screening"],
  "General Medicine & Surgeries": [
=======
// The 12 departments supplied in the Patient Visits reference.
const departments = [
  "Accident and Trauma",
  "Cardiology",
  "Dental",
  "Dermatology",
  "Diabetology",
  "ENT and Surgeries",
  "General Medicine and Specialties",
  "Obstetrics and Gynecology",
  "Original Surgical Specialty",
  "Original Treating Department",
  "Paediatric and Surgeries",
  "Radiology / Diagnostic Imaging",
];


// Patient visits exactly as listed in the supplied department reference.
const patientVisitsByDepartment = {
  "Obstetrics and Gynecology": ["Prenatal Checkup", "Pregnancy Checkup"],
  "Diabetology": ["Blood Sugar Checkup"],
  "General Medicine and Specialties": [
>>>>>>> origin/main
    "Fever Checkup",
    "Medical Checkup",
    "General Consultation",
    "Regular Health Checkup",
  ],
<<<<<<< HEAD
  "Anaesthesiology": ["Pre-Anesthesia Evaluation", "Pain Management Review"],
  "Urology & Surgeries": ["Urology Consultation", "Surgery Review"],
  "Nephrology": ["Kidney Function Checkup", "Renal Consultation"],
  "Dialysis": ["Hemodialysis Session", "Dialysis Follow-up"],
  "Gastroenterology": ["Gastro Consultation", "Endoscopy Review"],
  "Psychiatry & Counselling": ["Counselling Session", "Psychiatric Evaluation"],
  "Laboratory": ["Blood Panel", "Diagnostic Lab Test"],
  "Orthopaedics & Surgeries": ["Orthopaedic Consultation", "Fracture Follow-up"],
  "Accident & Trauma": ["Emergency Checkup", "Trauma Care"],
  "Neurology & Surgeries": ["Neurology Consultation", "Neuro Follow-up"],
  "Medical & Surgical Oncology": ["Oncology Consultation", "Treatment Review"],
  "Cardiology": ["Heart Checkup", "ECG & Cardiac Review"],
  "Pulmonology": ["Respiratory Checkup", "Pulmonary Function Test"],
  "Critical Care Units": ["ICU Monitoring", "Critical Care Review"],
  "Radiology": ["X-ray Scan", "Ultrasound / CT / MRI"],
  "Paediatrics & Surgeries": ["Vaccination", "Paediatric Checkup"],
  "ENT & Surgeries": ["ENT Consultation", "ENT Procedure Review"],
  "Pharmacy": ["Prescription Dispensing", "Medication Counselling"],
  "Nutrition & Dietary": ["Diet Plan Consultation", "Nutritional Assessment"],
  "Ambulance Services": ["Emergency Dispatch", "Patient Transport"],
  "IVF": ["IVF Consultation", "Cycle Monitoring"],
  "Dental": ["Dental Consultation", "Oral Care Checkup"],
  "Physiotherapy": ["Physiotherapy Session", "Rehabilitation Review"],
  "AYUSH Wellness": ["AYUSH Consultation", "Holistic Wellness Session"],
  "HRM": ["Staff Scheduling", "HR Administration"],
  "CRM": ["Patient Feedback", "Care Coordination"],
};

// The Department filter contains all 30 departments.
const departmentFilterOptions = [...departments];

// Demo doctor mapping by department
export const doctorsByDepartment = {
  "Gynaecology": ["Dr. Meenakshi", "Dr. Vasanth"],
  "Reproductive Medicine": ["Dr. Padma", "Dr. Revathi"],
  "Integrated Sexual Health": ["Dr. Shalini", "Dr. Deepika"],
  "General Medicine & Surgeries": ["Dr. Anand", "Dr. Kavya"],
  "Anaesthesiology": ["Dr. Ramesh", "Dr. Karthik"],
  "Urology & Surgeries": ["Dr. Suresh", "Dr. Manoj"],
  "Nephrology": ["Dr. Arvind", "Dr. Nirmala"],
  "Dialysis": ["Dr. Vijay", "Dr. Harini"],
  "Gastroenterology": ["Dr. Mohan", "Dr. Sowmya"],
  "Psychiatry & Counselling": ["Dr. Anitha", "Dr. Joseph"],
  "Laboratory": ["Dr. Divya", "Dr. Prakash"],
  "Orthopaedics & Surgeries": ["Dr. Senthil", "Dr. Ashok"],
  "Accident & Trauma": ["Dr. Aravind", "Dr. Sanjay"],
  "Neurology & Surgeries": ["Dr. Bala", "Dr. Keerthana"],
  "Medical & Surgical Oncology": ["Dr. Lakshmi", "Dr. Ravi"],
  "Cardiology": ["Dr. Kumar", "Dr. Ravi"],
  "Pulmonology": ["Dr. Naveen", "Dr. Pavithra"],
  "Critical Care Units": ["Dr. Hari", "Dr. Janani"],
  "Radiology": ["Dr. Nirmala", "Dr. Shalini"],
  "Paediatrics & Surgeries": ["Dr. Priyanka", "Dr. Senthil"],
  "ENT & Surgeries": ["Dr. Karthik", "Dr. Lakshmi"],
  "Pharmacy": ["Dr. Malathi", "Dr. Arun"],
  "Nutrition & Dietary": ["Dr. Gayathri", "Dr. Sneha"],
  "Ambulance Services": ["Dr. Sanjay", "Dr. David"],
  "IVF": ["Dr. Meenakshi", "Dr. Aparna"],
  "Dental": ["Dr. Priya", "Dr. Swetha"],
  "Physiotherapy": ["Dr. Kavitha", "Dr. Roshini"],
  "AYUSH Wellness": ["Dr. Meera", "Dr. Sathya"],
  "HRM": ["Dr. Vidhya", "Dr. Ramya"],
  "CRM": ["Dr. Pooja", "Dr. Nandhini"],
};

const specializationByDepartment = {
  "Gynaecology": "Gynecologist",
  "Reproductive Medicine": "Reproductive Specialist",
  "Integrated Sexual Health": "Sexual Health Specialist",
  "General Medicine & Surgeries": "General Physician & Surgeon",
  "Anaesthesiology": "Anaesthesiologist",
  "Urology & Surgeries": "Urologist",
  "Nephrology": "Nephrologist",
  "Dialysis": "Dialysis Specialist",
  "Gastroenterology": "Gastroenterologist",
  "Psychiatry & Counselling": "Psychiatrist",
  "Laboratory": "Pathologist",
  "Orthopaedics & Surgeries": "Orthopaedic Surgeon",
  "Accident & Trauma": "Trauma Specialist",
  "Neurology & Surgeries": "Neurologist",
  "Medical & Surgical Oncology": "Oncologist",
  "Cardiology": "Cardiologist",
  "Pulmonology": "Pulmonologist",
  "Critical Care Units": "Intensivist",
  "Radiology": "Radiologist",
  "Paediatrics & Surgeries": "Paediatrician",
  "ENT & Surgeries": "ENT Specialist",
  "Pharmacy": "Clinical Pharmacist",
  "Nutrition & Dietary": "Clinical Nutritionist",
  "Ambulance Services": "Emergency Response Officer",
  "IVF": "IVF Specialist",
  "Dental": "Dental Surgeon",
  "Physiotherapy": "Physiotherapist",
  "AYUSH Wellness": "AYUSH Practitioner",
  "HRM": "HR Coordinator",
  "CRM": "Patient Relations Lead",
=======
  "Cardiology": ["Heart Checkup"],
  "Dental": ["Dental Consultation"],
  "Accident and Trauma": ["Emergency Checkup"],
  "Paediatric and Surgeries": ["Vaccination"],
  "Radiology / Diagnostic Imaging": ["Body Scan"],
  "Original Treating Department": ["Follow-up Consultation"],
  "ENT and Surgeries": ["ENT Consultation"],
  "Dermatology": ["Skin Checkup"],
  "Original Surgical Specialty": ["Surgery Review"],
};

// The Department filter contains only these same 12 departments.
const departmentFilterOptions = [...departments];

// Demo doctor mapping by department
const doctorsByDepartment = {
  "Obstetrics and Gynecology": ["Dr. Meenakshi", "Dr. Vasanth"],
  "Diabetology": ["Dr. John", "Dr. Divya"],
  "General Medicine and Specialties": ["Dr. Anand", "Dr. Kavya"],
  "Cardiology": ["Dr. Kumar", "Dr. Ravi"],
  "Dental": ["Dr. Priya", "Dr. Swetha"],
  "Accident and Trauma": ["Dr. Aravind", "Dr. Sanjay"],
  "Paediatric and Surgeries": ["Dr. Priyanka", "Dr. Senthil"],
  "Radiology / Diagnostic Imaging": ["Dr. Nirmala", "Dr. Shalini"],
  "Original Treating Department": ["Dr. Meera", "Dr. Kavitha"],
  "ENT and Surgeries": ["Dr. Karthik", "Dr. Lakshmi"],
  "Dermatology": ["Dr. Swetha", "Dr. Anitha"],
  "Original Surgical Specialty": ["Dr. Lakshmi", "Dr. Revathi"],
>>>>>>> origin/main
};

const doctors = [...new Set(Object.values(doctorsByDepartment).flat())];

<<<<<<< HEAD
const departmentVisuals = [
  { name: "Gynaecology", subtitle: "OBG", Icon: PregnantWomanDepartmentIcon },
  { name: "Reproductive Medicine", subtitle: "OBG", Icon: HeartHandshake },
  { name: "Integrated Sexual Health", subtitle: "OBG", Icon: ShieldPlus },
  { name: "General Medicine & Surgeries", Icon: Pill },
  { name: "Anaesthesiology", Icon: Syringe },
  { name: "Urology & Surgeries", Icon: Droplets },
  { name: "Nephrology", Icon: Droplet },
  { name: "Dialysis", Icon: RefreshCw },
  { name: "Gastroenterology", Icon: Stethoscope },
  { name: "Psychiatry & Counselling", Icon: Brain },
  { name: "Laboratory", Icon: FlaskConical },
  { name: "Orthopaedics & Surgeries", Icon: Bone },
  { name: "Accident & Trauma", subtitle: "Emergency & trauma care", Icon: Cross },
  { name: "Neurology & Surgeries", Icon: BrainCircuit },
  { name: "Medical & Surgical Oncology", Icon: Ribbon },
  { name: "Cardiology", Icon: HeartPulse },
  { name: "Pulmonology", Icon: Wind },
  { name: "Critical Care Units", subtitle: "ICU · HDU · CCU · NICU · PICU", Icon: MonitorCheck },
  { name: "Radiology", subtitle: "X-ray · Ultrasound · CT · MRI", Icon: Scan },
  { name: "Paediatrics & Surgeries", Icon: Baby },
  { name: "ENT & Surgeries", Icon: Ear },
  { name: "Pharmacy", Icon: Tablets },
  { name: "Nutrition & Dietary", Icon: Apple },
  { name: "Ambulance Services", Icon: Ambulance },
  { name: "IVF", subtitle: "In Vitro Fertilization", Icon: Dna },
  { name: "Dental", subtitle: "Dental & Oral Care", Icon: ToothDepartmentIcon },
  { name: "Physiotherapy", subtitle: "Physiotherapy & Rehabilitation", Icon: PersonStanding },
  { name: "AYUSH Wellness", Icon: Leaf },
  { name: "HRM", subtitle: "Human Resource Management", Icon: Users },
  { name: "CRM", subtitle: "Customer Relationship Management", Icon: Headset },
=======
const publicAsset = (path) => `${import.meta.env.BASE_URL}${path}`;

const departmentVisuals = [
  { name: "Accident and Trauma", image: publicAsset("images/departments/accident-trauma.webp"), Icon: Cross },
  { name: "Cardiology", image: publicAsset("images/departments/cardiology.webp"), Icon: HeartPulse },
  { name: "Dental", image: publicAsset("images/departments/dental.webp"), Icon: ToothDepartmentIcon },
  { name: "Dermatology", image: publicAsset("images/departments/dermatology.webp"), Icon: HandHeart },
  { name: "Diabetology", image: publicAsset("images/departments/diabetology.webp"), Icon: GlucoseMeterDepartmentIcon },
  { name: "ENT and Surgeries", image: publicAsset("images/departments/ent-surgeries.webp"), Icon: Ear },
  { name: "General Medicine and Specialties", image: publicAsset("images/departments/general-medicine.webp"), Icon: Pill },
  { name: "Obstetrics and Gynecology", image: publicAsset("images/departments/obstetrics-gynecology.webp"), Icon: PregnantWomanDepartmentIcon },
  { name: "Original Surgical Specialty", image: publicAsset("images/departments/surgical-specialty.webp"), Icon: Syringe },
  { name: "Original Treating Department", image: publicAsset("images/departments/general-Traeat.webp"), Icon: BriefcaseMedical },
  { name: "Paediatric and Surgeries", image: publicAsset("images/departments/paediatric-surgeries.webp"), Icon: Baby },
  { name: "Radiology / Diagnostic Imaging", image: publicAsset("images/departments/radiology-diagnostic.webp"), Icon: Activity },
>>>>>>> origin/main
];

// Patient card images are kept separate from the front-page department images.
// Add one WEBP file per department in public/images/patient-avatars/.
// The filename must match the department name, e.g. Cardiology.webp.
const patientAvatarFileNameByDepartment = {
<<<<<<< HEAD
  "Gynaecology": "Obstetrics and Gynecology.webp",
  "Reproductive Medicine": "Obstetrics and Gynecology.webp",
  "Integrated Sexual Health": "Obstetrics and Gynecology.webp",
  "General Medicine & Surgeries": "General Medicine and Specialties.webp",
  "Accident & Trauma": "Accident and Trauma.webp",
  Cardiology: "Cardiology.webp",
  Radiology: "Radiology - Diagnostic Imaging.webp",
  "Paediatrics & Surgeries": "Paediatric and Surgeries.webp",
  "ENT & Surgeries": "ENT and Surgeries.webp",
  Dental: "Dental.webp",
=======
  "Accident and Trauma": "Accident and Trauma.webp",
  Cardiology: "Cardiology.webp",
  Dental: "Dental.webp",
  Dermatology: "Dermatology.webp",
  Diabetology: "Diabetology.webp",
  "ENT and Surgeries": "ENT and Surgeries.webp",
  "General Medicine and Specialties": "General Medicine and Specialties.webp",
  "Obstetrics and Gynecology": "Obstetrics and Gynecology.webp",
  "Original Surgical Specialty": "Original Surgical Specialty.webp",
  "Original Treating Department": "Original Treating Department.webp",
  "Paediatric and Surgeries": "Paediatric and Surgeries.webp",
  "Radiology / Diagnostic Imaging": "Radiology - Diagnostic Imaging.webp",
>>>>>>> origin/main
};

const patientAvatarByDepartment = Object.fromEntries(
  Object.entries(patientAvatarFileNameByDepartment).map(([department, fileName]) => [
    department,
<<<<<<< HEAD
    `/images/patient-avatars/${encodeURIComponent(fileName).replace(/%20/g, " ")}`,
=======
    publicAsset(`images/patient-avatars/${encodeURIComponent(fileName)}`),
>>>>>>> origin/main
  ])
);

const getPatientAvatarImage = (department) =>
  patientAvatarByDepartment[department] || null;

// Remember which dashboard view was open so "Back" from other pages returns to it.
const DASHBOARD_VIEW_KEY = "bloomlife-dashboard-view";
function readSavedDashboardView() {
  try {
    return JSON.parse(window.sessionStorage.getItem(DASHBOARD_VIEW_KEY) || "null");
  } catch {
    return null;
  }
}
function saveDashboardView(view) {
  try {
    window.sessionStorage.setItem(DASHBOARD_VIEW_KEY, JSON.stringify(view));
  } catch {
    /* storage unavailable: dashboard simply opens on the selector next time */
  }
}
function clearDashboardView() {
  try {
    window.sessionStorage.removeItem(DASHBOARD_VIEW_KEY);
  } catch {
    /* ignore */
  }
}

<<<<<<< HEAD
// Category-specific icons shown on patient cards (one unique icon per department).
const patientCardIconByDepartment = {
  "Gynaecology": "obstetrics-gynecology.svg",
  "General Medicine & Surgeries": "general-medicine.svg",
  "Accident & Trauma": "accident-trauma.svg",
  Cardiology: "cardiology.svg",
  Radiology: "radiology.svg",
  "Paediatrics & Surgeries": "paediatric.svg",
  "ENT & Surgeries": "ent-surgeries.svg",
  Dental: "dental.svg",
};

const getPatientCardIcon = (department) =>
  patientCardIconByDepartment[department]
    ? `/images/patient-card-icons/${patientCardIconByDepartment[department]}`
    : "/images/patient-logo.png";



// Appointment times are intentionally distributed unevenly across the day.
// Morning is peak time; later slots have fewer appointments.
const times = [
  "09:00 AM", "09:15 AM", "09:30 AM", "09:45 AM",
  "10:00 AM", "10:15 AM", "10:30 AM", "10:45 AM",
  "11:00 AM", "11:15 AM", "11:30 AM", "11:45 AM",
  "12:00 PM", "12:15 PM", "12:30 PM", "12:45 PM",
  "01:00 PM", "01:15 PM", "01:30 PM", "01:45 PM",
  "02:00 PM", "02:15 PM", "02:30 PM", "02:45 PM",
  "03:00 PM", "03:15 PM", "03:30 PM", "03:45 PM",
  "04:00 PM", "04:15 PM", "04:30 PM", "04:45 PM",
];

=======
>>>>>>> origin/main
// Variable-length time windows: peak slots are shorter, quieter periods are longer.
export const timeSlotDefinitions = [
  { id: "09-10", start: 9 * 60, end: 10 * 60, label: "Time: 09:00 AM – 10:00 AM" },
  { id: "10-11", start: 10 * 60, end: 11 * 60, label: "Time: 10:00 AM – 11:00 AM" },
  { id: "11-12", start: 11 * 60, end: 12 * 60, label: "Time: 11:00 AM – 12:00 PM" },
  { id: "12-13", start: 12 * 60, end: 13 * 60, label: "Time: 12:00 PM – 01:00 PM" },
  { id: "13-14", start: 13 * 60, end: 14 * 60, label: "Time: 01:00 PM – 02:00 PM" },
  { id: "14-15", start: 14 * 60, end: 15 * 60, label: "Time: 02:00 PM – 03:00 PM" },
  { id: "15-16", start: 15 * 60, end: 16 * 60, label: "Time: 03:00 PM – 04:00 PM" },
  { id: "16-17", start: 16 * 60, end: 17 * 60, label: "Time: 04:00 PM – 05:00 PM" },
];

// Each doctor has 5 cards in every one-hour section: appointments are spaced
// 15 minutes apart (:00, :15, :30, :45) plus the closing slot at the end of the
// hour (e.g. 04:00, 04:15, 04:30, 04:45 and 05:00 PM in the 04:00 – 05:00 PM section).
const PATIENTS_PER_DOCTOR_PER_SLOT = 5;
const MINUTES_PER_APPOINTMENT = 15;

const createPatients = (category, categoryIndex) => {
  const allDepartmentNames = [...departments];
  const allDoctorPairs = allDepartmentNames.flatMap((department) =>
    (doctorsByDepartment[department] || []).map((doctor) => ({ department, doctor }))
  );

  // Appointment start times use quarter-hour intervals only.
  const quarterHourTimes = [
    9 * 60, 9 * 60 + 15, 9 * 60 + 30, 9 * 60 + 45,
    10 * 60, 10 * 60 + 15, 10 * 60 + 30, 10 * 60 + 45,
    11 * 60, 11 * 60 + 15, 11 * 60 + 30, 11 * 60 + 45,
    12 * 60, 12 * 60 + 15, 12 * 60 + 30, 12 * 60 + 45,
    13 * 60, 13 * 60 + 15, 13 * 60 + 30, 13 * 60 + 45,
    14 * 60, 14 * 60 + 15, 14 * 60 + 30, 14 * 60 + 45,
    15 * 60, 15 * 60 + 15, 15 * 60 + 30, 15 * 60 + 45,
    16 * 60, 16 * 60 + 15, 16 * 60 + 30, 16 * 60 + 45,
  ];

  let records = [];

  if (category.key === "appointments") {
    // Every doctor gets 4 patients in EVERY one-hour time section (15 minutes each).
    // 15 departments × 2 doctors × 8 hourly sections.
    let globalIndex = 0;

    const hourlySections = timeSlotDefinitions.map((slot) => ({
      start: slot.start,
      slotId: slot.id,
    }));

    hourlySections.forEach(({ start, slotId }) => {
      allDoctorPairs.forEach(({ department, doctor }) => {
        const patientsForDoctor = PATIENTS_PER_DOCTOR_PER_SLOT;

        for (let patientNumber = 0; patientNumber < patientsForDoctor; patientNumber += 1) {
          const appointmentMinutes =
            start + patientNumber * MINUTES_PER_APPOINTMENT;

          records.push({
            department,
            doctor,
            patientIndex: globalIndex,
            index: globalIndex,
            appointmentMinutes,
            slotId,
          });

          globalIndex += 1;
        }
      });
    });
  } else {
<<<<<<< HEAD
    let selectedDoctorPairs = [];
    let patientsPerDoctor = 3;

    if (category.key === "opd") selectedDoctorPairs = allDoctorPairs.slice(0, 4);
    else if (category.key === "ip") selectedDoctorPairs = allDoctorPairs.slice(4, 6);
    else if (category.key === "referral") selectedDoctorPairs = allDoctorPairs.slice(6, 11);
    else selectedDoctorPairs = allDoctorPairs.slice(11, 16);
=======
    const selectedDoctorPairs =
      category.key === "opd" ? allDoctorPairs.slice(0, 4) :
      category.key === "ip" ? allDoctorPairs.slice(4, 6) :
      category.key === "referral" ? allDoctorPairs.slice(6, 11) :
      allDoctorPairs.slice(11, 16);
    const patientsPerDoctor = 3;
>>>>>>> origin/main

    let recordIndex = 0;
    records = selectedDoctorPairs.flatMap(({ department, doctor }, doctorIndex) =>
      Array.from({ length: patientsPerDoctor }, (_, patientIndex) => ({
        department,
        doctor,
        patientIndex,
        index: recordIndex++,
        appointmentMinutes: quarterHourTimes[
          (doctorIndex * 3 + patientIndex * 5) % quarterHourTimes.length
        ],
      }))
    );
  }

<<<<<<< HEAD
  return records.map(({ department, doctor, patientIndex, index, appointmentMinutes, slotId }) => {
=======
  return records.map(({ department, doctor, index, appointmentMinutes, slotId }) => {
>>>>>>> origin/main
    const id = categoryIndex * 10000 + index + 1;
    const nameIndex = (index + categoryIndex * 9) % patientNames.length;
    const name = patientNames[nameIndex];
    const gender = "Female";
    const isPending = category.key === "pending" || (index + categoryIndex) % 4 === 0;
    const avatarImage = getPatientAvatarImage(department);

    return {
      id,
      name,
      maritalStatus: index % 2 === 0 ? "Married" : "Single",
      spouseOrFatherName: familyNames[(index + categoryIndex * 5) % familyNames.length],
      avatarKind: "photo",
      image: avatarImage,
      uhid: `123456-${String(id).padStart(6, "0")}`,
      age: 22 + ((index * 3 + categoryIndex) % 24),
      gender,
      category: category.type,
      condition: (() => {
        const visits = patientVisitsByDepartment[department];
        if (visits?.length) return visits[(index + categoryIndex) % visits.length];
        // The remaining specialty cards stay populated with a neutral consultation
        // label until their department-specific visit catalogue is supplied.
        return "General Consultation";
      })(),
      department,
      doctor,
      time: formatMinutesAsTime(appointmentMinutes),
      // The 5th card of a section sits on the next hour's boundary (e.g. 05:00 PM),
      // so the section it belongs to is stored explicitly.
      slotId,
      appointmentDate: new Date().toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" }),
      rescheduleTime: formatMinutesAsTime(
        quarterHourTimes[(index + 1) % quarterHourTimes.length]
      ),
      phone: `98765${String(10000 + id).slice(-5)}`,
      payment: isPending ? "Pending" : "Paid",
      amount: isPending ? 1200 + ((index * 350 + categoryIndex * 200) % 4800) : 0,
      status: category.key === "pending" ? "Payment Pending" : "Scheduled",
      priority: category.key === "appointments" && index === 0 ? "Emergency" : "Normal",
    };
  });
};
const patientGroups = categoryConfig.map((category, index) => {
  const patients = createPatients(category, index);
  return {
    ...category,
    count: patients.length,
    patients,
  };
});

/* =========================================
   PROFESSIONAL CUSTOM DROPDOWN
   UHID / DEPARTMENT / DOCTOR
========================================= */
function CustomDropdown({ id, label, value, placeholder, options, onChange }) {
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
            {value || placeholder}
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
              onClick={() => { onChange(""); setIsOpen(false); }}
            >
              <span>{placeholder}</span>
              {!value && <CheckCircle2 size={14} />}
            </button>

            {options.map((option) => {
              const optionValue = typeof option === "string" ? option : option.value;
              const optionLabel = typeof option === "string" ? option : option.label;
              const selected = value === optionValue;
              return (
                <button
                  type="button"
                  key={optionValue}
                  role="option"
                  aria-selected={selected}
                  className={`bl-dropdown-option ${selected ? "selected" : ""}`}
                  onClick={() => { onChange(optionValue); setIsOpen(false); }}
                >
                  <span>{optionLabel}</span>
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

<<<<<<< HEAD
const getHourFromTime = (time) => {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;

  let hour = Number(match[1]);
  const period = match[3].toUpperCase();
  if (period === "AM" && hour === 12) hour = 0;
  if (period === "PM" && hour !== 12) hour += 12;
  return hour;
};

const formatHour = (hour) => {
  const normalized = hour % 24;
  const period = normalized >= 12 ? "PM" : "AM";
  const displayHour = normalized % 12 || 12;
  return `${String(displayHour).padStart(2, "0")}:00 ${period}`;
};

=======
>>>>>>> origin/main
export function getMinutesFromTime(time) {
  const match = String(time || "").match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return -1;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === "AM" && hour === 12) hour = 0;
  if (period === "PM" && hour !== 12) hour += 12;

  return hour * 60 + minute;
}

// ---------------------------------------------------------------------------
// Live appointment status (Upcoming / Ongoing / Completed)
// Status is calculated from the live clock, the appointment date, the start time
// and the appointment duration. Nothing here is stored or hard-coded.
// ---------------------------------------------------------------------------
// An appointment lasts until the same doctor's next appointment starts, but never
// longer than this (also used when the doctor has no later appointment that day).
const APPOINTMENT_MAX_DURATION_MINUTES = 15;

// Midnight (local time) of the appointment date, e.g. "November 30, 2026".
const getAppointmentDayStart = (appointmentDate) => {
  const parsed = new Date(appointmentDate);
  const day = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  day.setHours(0, 0, 0, 0);
  return day.getTime();
};

export const getPatientDisplayName = (patient) => {
  if (patient.gender === "Male") return `Mr. ${patient.name}`;
  if (patient.maritalStatus === "Married") return `Mrs. ${patient.name}`;
  return `Ms. ${patient.name}`;
};

const getFamilyRelationLabel = (patient) =>
  patient.maritalStatus === "Married" ? "Husband" : "Father";

function formatMinutesAsTime(totalMinutes) {
  const safeMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(safeMinutes / 60);
  const minute = safeMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;

  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${period}`;
}


const toDateInputValue = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatAppointmentDate = (dateValue) => {
  const date = new Date(`${dateValue}T12:00:00`);
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric",
  });
};

const toMinutes = (timeValue) => {
  const match = String(timeValue || "").match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === "AM" && hour === 12) hour = 0;
  if (period === "PM" && hour !== 12) hour += 12;
  return hour * 60 + minute;
};

const QUARTER_HOUR_OPTIONS = Array.from({ length: 32 }, (_, index) => {
  const totalMinutes = 9 * 60 + index * 15;
  return formatMinutesAsTime(totalMinutes);
});

const createRegisteredPatientId = () =>
  `REG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// ---------------------------------------------------------------------------
// Shared appointment state + timing logic
// The Dashboard and the Appointments page both read from here, so a status that
// changes on one page (Ongoing / Completed / Absent / Check In / Not Coming) is
// immediately the same on the other. Nothing below is duplicated per page.
// ---------------------------------------------------------------------------
// Only these categories follow the live clock (same rule the Dashboard always used).
export const LIVE_STATUS_GROUP_KEYS = ["appointments", "opd"];

// `patientStatuses` map (patientId -> status) and the registered-patient roster.
let sharedPatientStatuses = {};
// Reschedule keeps the original appointment records and layers the new time / date /
// slot on top by patient id (same approach the emergency-registration shift uses).
let sharedRoster = {
  registeredPatients: [],
  appointmentTimeOverrides: {},
  appointmentDateOverrides: {},
  appointmentSlotOverrides: {},
  appointmentPlacementOverrides: {}, // id -> { department, doctor } when moved to another doctor
};
const sharedListeners = new Set();
const notifyShared = () => sharedListeners.forEach((listener) => listener());
const subscribeShared = (listener) => {
  sharedListeners.add(listener);
  return () => sharedListeners.delete(listener);
};

export const setSharedPatientStatus = (patientId, status) => {
  sharedPatientStatuses = { ...sharedPatientStatuses, [patientId]: status };
  notifyShared();
};

const addSharedRegistration = (updatedTimes, newPatient) => {
  sharedRoster = {
    ...sharedRoster,
    registeredPatients: [...sharedRoster.registeredPatients, newPatient],
    appointmentTimeOverrides: { ...sharedRoster.appointmentTimeOverrides, ...updatedTimes },
  };
  notifyShared();
};

// Move existing appointments to a new date / time / time-slot.
// `moves` = [{ id, time, appointmentDate, slotId, department, doctor }]. Used by the Reschedule tab; the
// Dashboard and the Appointments page both read the result through getGroupPatients.
export const rescheduleSharedAppointments = (moves) => {
  const time = { ...sharedRoster.appointmentTimeOverrides };
  const date = { ...sharedRoster.appointmentDateOverrides };
  const slot = { ...sharedRoster.appointmentSlotOverrides };
  const placement = { ...sharedRoster.appointmentPlacementOverrides };
  moves.forEach((move) => {
    time[move.id] = move.time;
    date[move.id] = move.appointmentDate;
    slot[move.id] = move.slotId;
    if (move.department && move.doctor) {
      placement[move.id] = { department: move.department, doctor: move.doctor };
    }
  });
  sharedRoster = {
    ...sharedRoster,
    appointmentTimeOverrides: time,
    appointmentDateOverrides: date,
    appointmentSlotOverrides: slot,
    appointmentPlacementOverrides: placement,
  };
  notifyShared();
};

const applyAppointmentOverrides = (
  patient,
  timeOverrides,
  dateOverrides = {},
  slotOverrides = {},
  placementOverrides = {}
) => ({
  ...patient,
  ...(placementOverrides[patient.id] || {}),
  time: timeOverrides[patient.id] || patient.time,
  appointmentDate: dateOverrides[patient.id] || patient.appointmentDate,
  ...(slotOverrides[patient.id] ? { slotId: slotOverrides[patient.id] } : {}),
});

export const usePatientStatuses = () =>
  useSyncExternalStore(subscribeShared, () => sharedPatientStatuses);
export const useSharedRoster = () =>
  useSyncExternalStore(subscribeShared, () => sharedRoster);

// Patients of one Dashboard category (base data + registered additions + time overrides).
export const getGroupPatients = (
  groupKey,
  registeredPatients,
  appointmentTimeOverrides,
  appointmentDateOverrides = {},
  appointmentSlotOverrides = {},
  appointmentPlacementOverrides = {}
) => {
  const baseGroup = patientGroups.find((group) => group.key === groupKey) || patientGroups[0];
  const withOverrides = (patient) =>
    applyAppointmentOverrides(
      patient,
      appointmentTimeOverrides,
      appointmentDateOverrides,
      appointmentSlotOverrides,
      appointmentPlacementOverrides
    );
  return [
    ...baseGroup.patients.map(withOverrides),
    ...registeredPatients
      .filter((patient) => (patient.groupKeys || [patient.groupKey]).includes(groupKey))
      .map(withOverrides),
  ];
};

// Start / end moment of every appointment.
// Duration = time until the same doctor's next appointment (max 15 min),
// or the patient's own durationMinutes when one is provided.
export const buildAppointmentWindows = (patients) => {
  const windows = new Map();
  const byDoctorDay = new Map();

  patients.forEach((patient) => {
    const startMinutes = getMinutesFromTime(patient.time);
    if (startMinutes < 0) return;
    const dayStart = getAppointmentDayStart(patient.appointmentDate);
    const doctorKey = `${patient.department}|${patient.doctor}|${dayStart}`;
    if (!byDoctorDay.has(doctorKey)) byDoctorDay.set(doctorKey, []);
    byDoctorDay.get(doctorKey).push({ id: patient.id, startMinutes, dayStart, patient });
  });

  byDoctorDay.forEach((list, doctorKey) => {
    list.sort((a, b) => a.startMinutes - b.startMinutes);
    list.forEach((item, index) => {
      let duration = APPOINTMENT_MAX_DURATION_MINUTES;
      for (let next = index + 1; next < list.length; next += 1) {
        if (list[next].startMinutes > item.startMinutes) {
          duration = Math.min(duration, list[next].startMinutes - item.startMinutes);
          break;
        }
      }
      if (Number(item.patient.durationMinutes) > 0) duration = Number(item.patient.durationMinutes);

      const start = item.dayStart + item.startMinutes * 60000;
      windows.set(item.id, { start, end: start + duration * 60000, doctorKey });
    });
  });

  return windows;
};

export const getLiveStatusFromWindow = (window, nowMs) => {
  if (!window) return "Upcoming";
  if (nowMs >= window.end) return "Completed";
  if (nowMs >= window.start) return "Ongoing";
  return "Upcoming";
};

// The single "Next" appointment for each doctor = their earliest upcoming one.
export const getNextAppointmentIds = (windows, statuses, nowMs) => {
  const earliest = new Map();
  windows.forEach((window, id) => {
    const manual = statuses[id];
    if (manual === "Completed" || manual === "Absent" || manual === "Not Coming") return;
    if (window.start <= nowMs) return;
    const current = earliest.get(window.doctorKey);
    if (!current || window.start < current.start) earliest.set(window.doctorKey, { id, start: window.start });
  });
  return new Set([...earliest.values()].map((entry) => entry.id));
};

// One place that decides Ongoing / Next / Completed / Absent for a card.
// `liveStatus` is null for categories that do not follow the live clock.
export const resolveAppointmentState = (status, liveStatus, isNextCandidate) => {
  const isManualAbsent = status === "Absent" || status === "Not Coming";
  const isManualCompleted = status === "Completed";
  const isDone = isManualCompleted || (!isManualAbsent && liveStatus === "Completed");
  const isOngoing =
    !isManualAbsent && !isDone && (status === "Ongoing" || liveStatus === "Ongoing");
  const isNext =
    liveStatus !== null && !isManualAbsent && !isDone && !isOngoing && isNextCandidate;
  return { isManualAbsent, isDone, isOngoing, isNext };
};

// Everything the Appointments page needs: every patient of the given Dashboard
// categories with the same live state the Dashboard cards use.
export const getAppointmentBoard = (groupKeys, nowMs, statuses, roster) => {
  const seen = new Set();
  const entries = [];

  groupKeys.forEach((groupKey) => {
    const patients = getGroupPatients(
      groupKey,
      roster.registeredPatients,
      roster.appointmentTimeOverrides,
      roster.appointmentDateOverrides,
      roster.appointmentSlotOverrides,
      roster.appointmentPlacementOverrides
    );
    const isLive = LIVE_STATUS_GROUP_KEYS.includes(groupKey);
    const windows = isLive ? buildAppointmentWindows(patients) : new Map();
    const nextIds = isLive ? getNextAppointmentIds(windows, statuses, nowMs) : new Set();

    patients.forEach((patient) => {
      if (seen.has(patient.id)) return; // a registered patient can sit in two categories
      seen.add(patient.id);
      const status = statuses[patient.id] || patient.status;
      const liveStatus = isLive ? getLiveStatusFromWindow(windows.get(patient.id), nowMs) : null;
      entries.push({
        patient,
        groupKey,
        status,
        ...resolveAppointmentState(status, liveStatus, nextIds.has(patient.id)),
      });
    });
  });

  return entries;
};

// The patient card used by the Dashboard AND the Appointments page.
// Markup and class names are exactly the Dashboard's `bl-patient-card`, so both
// pages get identical size, fonts, colours and spacing from Dashboard.css.
// `labelText` / `labelClass` choose the status pill shown at the bottom of the card.
export const AppointmentCard = React.memo(function AppointmentCard({
  patient,
  isSelected = false,
  isOngoing = false,
  isNext = false,
  isDone = false,
  isAbsent = false,
  labelText = "",
  labelClass = "",
  onSelect,
}) {
  return (
    <button
      type="button"
      className={`bl-patient-card ${
        isSelected ? "is-selected" : ""
      } ${isOngoing ? "is-ongoing" : ""} ${
        isNext ? "is-next" : ""
      } ${isDone ? "is-completed" : ""} ${
        isAbsent ? "is-absent" : ""
      }`}
      onClick={() => onSelect(patient.id)}
      aria-expanded={isSelected}
    >
      {patient.priority === "Emergency" && (
        <span className="bl-priority-badge">High</span>
      )}

      <span className="bl-patient-time">
        {patient.time}
      </span>

      <span className={`bl-patient-photo avatar-${patient.avatarKind}`}>
        {patient.avatarKind === "initial" ? (
          <span
            className="bl-patient-initial"
            aria-label={`${patient.name} initials`}
          >
            {patient.name.trim().charAt(0).toUpperCase()}
          </span>
        ) : (
          <img
<<<<<<< HEAD
            src={getPatientCardIcon(patient.department)}
=======
            src={patient.image}
>>>>>>> origin/main
            alt={`${patient.department} patient card`}
            loading="lazy"
            onError={(event) => {
              const image = event.currentTarget;
              image.onerror = null;
              const initials = document.createElement("span");
              initials.className = "bl-patient-initial";
              initials.setAttribute("aria-label", `${patient.name} initials`);
              initials.textContent = patient.name.trim().charAt(0).toUpperCase();
              image.replaceWith(initials);
            }}
          />
        )}
      </span>

      <span className="bl-patient-copy">
        <strong className={`bl-patient-name${getPatientDisplayName(patient).length >= 15 ? " is-long-name" : ""}`}>
          {getPatientDisplayName(patient)} {patient.spouseOrFatherName}
        </strong>

        <span className="bl-patient-uhid">
          {patient.uhid}
        </span>
      </span>

      {labelText && <span className={labelClass}>{labelText}</span>}
    </button>
  );
});

function AnimatedCount({ value, duration = 1300 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const target = Math.max(0, Number(value) || 0);
<<<<<<< HEAD
    setDisplayValue(0);

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(target);
      return undefined;
    }

    let frameId;
=======
    let resetFrameId;
    let frameId;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      frameId = window.requestAnimationFrame(() => setDisplayValue(target));
      return () => window.cancelAnimationFrame(frameId);
    }

>>>>>>> origin/main
    let startTime = null;
    const animate = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayValue(Math.round(target * eased));
      if (progress < 1) frameId = window.requestAnimationFrame(animate);
    };

<<<<<<< HEAD
    frameId = window.requestAnimationFrame(animate);
    return () => {
=======
    resetFrameId = window.requestAnimationFrame(() => {
      setDisplayValue(0);
      frameId = window.requestAnimationFrame(animate);
    });
    return () => {
      window.cancelAnimationFrame(resetFrameId);
>>>>>>> origin/main
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [value, duration]);

  return <b className="bl-animated-count" aria-label={Number(value || 0).toLocaleString("en-IN")}>
    {displayValue.toLocaleString("en-IN")}
  </b>;
}

function Dashboard({ onRegistration, onCreateBill }) {
  const [search, setSearch] = useState("");
  const [uhid, setUhid] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(() => readSavedDashboardView()?.categoryFilter || "");
  const [doctorFilter, setDoctorFilter] = useState("");
<<<<<<< HEAD
  const [now, setNow] = useState(() => new Date());
=======
  const [nowMs, setNowMs] = useState(() => Date.now());
  const now = new Date(nowMs);
>>>>>>> origin/main
  // If the person comes back (e.g. from Patient Management), reopen the view they left.
  const [entryScreen, setEntryScreen] = useState(() => (readSavedDashboardView() ? "dashboard" : "loading"));
  // Shared with the Appointments page (see "Shared appointment state" above).
  const {
    registeredPatients,
    appointmentTimeOverrides,
    appointmentDateOverrides,
    appointmentSlotOverrides,
    appointmentPlacementOverrides,
  } = useSharedRoster();
  const [registrationForm, setRegistrationForm] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    dateOfBirth: "",
    bloodGroup: "",
    maritalStatus: "",
    phone: "",
    alternatePhone: "",
    email: "",
    nationality: "Indian",
    occupation: "",
    education: "",
    employer: "",
    permanentAddress: "",
    communicationAddress: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    patientIdType: "",
    patientIdNumber: "",
    issueDate: "",
    expiryDate: "",
    preferredLanguage: "English",
    communicationPreference: "Phone",
    referralSource: "",
    notes: "",
    emergencyContactName: "",
    emergencyRelationship: "",
    emergencyPhone: "",
    emergencyAlternatePhone: "",
    emergencyAddress: "",
    department: "",
    doctor: "",
    patientType: "OPD",
    appointmentDate: toDateInputValue(),
    appointmentTime: "09:00 AM",
    appointmentReason: "",
    priority: "Normal",
    familyRelationship: "",
    familyFirstName: "",
    familyLastName: "",
    familyGender: "",
    familyBloodGroup: "",
    consent: false,
  });
  const [registrationError, setRegistrationError] = useState("");
  const [registrationNotice, setRegistrationNotice] = useState("");

  const [activeTab, setActiveTab] = useState(() => readSavedDashboardView()?.activeTab || "appointments");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const patientStatuses = usePatientStatuses();
  const [activeTimeIndex, setActiveTimeIndex] = useState(null);

  // BloomLife branded loading screen, followed by the department/category selector.
  useEffect(() => {
    const splashTimer = window.setTimeout(
      () => setEntryScreen((screen) => (screen === "loading" ? "selector" : screen)),
      2200
    );
    return () => window.clearTimeout(splashTimer);
  }, []);

  // Live date and time
  useEffect(() => {
<<<<<<< HEAD
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
=======
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
>>>>>>> origin/main

    return () => window.clearInterval(timer);
  }, []);

  // Show only doctors belonging to the selected department
  const availableDoctors = useMemo(() => {
    if (!categoryFilter) return doctors;

    return doctorsByDepartment[categoryFilter] || [];
  }, [categoryFilter]);

  const currentGroup = useMemo(() => {
    const baseGroup =
      patientGroups.find((group) => group.key === activeTab) || patientGroups[0];
    const mergedPatients = getGroupPatients(
      baseGroup.key,
      registeredPatients,
      appointmentTimeOverrides,
      appointmentDateOverrides,
      appointmentSlotOverrides,
      appointmentPlacementOverrides
    );
    return { ...baseGroup, patients: mergedPatients, count: mergedPatients.length };
  }, [activeTab, registeredPatients, appointmentTimeOverrides, appointmentDateOverrides, appointmentSlotOverrides, appointmentPlacementOverrides]);

  const allPatients = useMemo(
    () => patientGroups
      .flatMap((group) => group.patients)
      .concat(registeredPatients)
      .map((patient) =>
        applyAppointmentOverrides(
          patient,
          appointmentTimeOverrides,
          appointmentDateOverrides,
          appointmentSlotOverrides,
          appointmentPlacementOverrides
        )
      ),
    [registeredPatients, appointmentTimeOverrides, appointmentDateOverrides, appointmentSlotOverrides, appointmentPlacementOverrides]
  );

  // Patient card filtering
  const visiblePatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    return currentGroup.patients.filter((patient) => {
      const matchesSearch =
        !query ||
        patient.name.toLowerCase().includes(query) ||
        patient.uhid.toLowerCase().includes(query) ||
        patient.condition.toLowerCase().includes(query) ||
        patient.doctor.toLowerCase().includes(query);

      return (
        matchesSearch &&
        (!uhid || patient.uhid.toLowerCase().includes(uhid.trim().toLowerCase())) &&
        (!categoryFilter || patient.department === categoryFilter) &&
        (!doctorFilter || patient.doctor === doctorFilter)
      );
    });
  }, [currentGroup, search, uhid, categoryFilter, doctorFilter]);

  // Group patients into variable-duration appointment slots (not fixed one-hour blocks).
  // Every slot from 09:00 AM to 05:00 PM remains available through the arrows,
  // including quieter slots that may contain only a few patients or none.
  const groupedPatients = useMemo(() => {
    return timeSlotDefinitions.map((slot) => ({
      ...slot,
      patients: visiblePatients
        .filter((patient) => {
          if (patient.slotId) return patient.slotId === slot.id;
          const patientMinutes = getMinutesFromTime(patient.time);
          return patientMinutes >= slot.start && patientMinutes < slot.end;
        })
        .sort((a, b) => getMinutesFromTime(a.time) - getMinutesFromTime(b.time)),
    }));
  }, [visiblePatients]);

  // Automatically select the slot containing the live clock.
  const liveTimeIndex = useMemo(() => {
<<<<<<< HEAD
=======
    const now = new Date(nowMs);
>>>>>>> origin/main
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const exactIndex = groupedPatients.findIndex(
      (slot) => currentMinutes >= slot.start && currentMinutes < slot.end
    );
    if (exactIndex >= 0) return exactIndex;
    if (currentMinutes < timeSlotDefinitions[0].start) return 0;
    return groupedPatients.length - 1;
<<<<<<< HEAD
  }, [groupedPatients, now]);
=======
  }, [groupedPatients, nowMs]);
>>>>>>> origin/main

  const displayedTimeIndex = Math.min(
    activeTimeIndex === null ? liveTimeIndex : activeTimeIndex,
    Math.max(groupedPatients.length - 1, 0)
  );

  const displayedTimeGroup = groupedPatients[displayedTimeIndex] || null;

  // Within every selected time slot, split patients by department, then doctor.
  const departmentGroups = useMemo(() => {
    if (!displayedTimeGroup) return [];

    const grouped = new Map();
    displayedTimeGroup.patients.forEach((patient) => {
      if (!grouped.has(patient.department)) grouped.set(patient.department, new Map());
      const doctorMap = grouped.get(patient.department);
      if (!doctorMap.has(patient.doctor)) doctorMap.set(patient.doctor, []);
      doctorMap.get(patient.doctor).push(patient);
    });

    return [...grouped.entries()]
      .map(([department, doctorMap]) => {
        const doctorGroups = [...doctorMap.entries()]
          .map(([doctor, patients]) => ({
            doctor,
            patients: patients.sort(
              (a, b) => getMinutesFromTime(a.time) - getMinutesFromTime(b.time)
            ),
          }))
          .sort((a, b) => a.doctor.localeCompare(b.doctor));
        return {
          department,
          patients: doctorGroups.flatMap((group) => group.patients),
          doctorGroups,
        };
      })
      .sort((a, b) => a.department.localeCompare(b.department));
  }, [displayedTimeGroup]);

  const isLiveStatusCategory =
    activeTab === "appointments" || activeTab === "opd";

  // Start / end moment of every appointment in the active tab (shared logic).
  const appointmentWindows = useMemo(
    () => buildAppointmentWindows(currentGroup.patients),
    [currentGroup]
  );

  // Re-evaluated every second together with the live clock (`now`).
<<<<<<< HEAD
  const nowMs = now.getTime();

=======
>>>>>>> origin/main
  const getLiveAppointmentStatus = (patientId) =>
    getLiveStatusFromWindow(appointmentWindows.get(patientId), nowMs);

  // The single "Next" appointment for each doctor = their earliest upcoming one.
  const nextAppointmentIds = useMemo(
    () => getNextAppointmentIds(appointmentWindows, patientStatuses, nowMs),
    [appointmentWindows, patientStatuses, nowMs]
  );

  const showPreviousTime = () => {
    setActiveTimeIndex((current) => {
      const index = current === null ? liveTimeIndex : current;
      return Math.max(0, index - 1);
    });
  };

  const showNextTime = () => {
    setActiveTimeIndex((current) => {
      const index = current === null ? liveTimeIndex : current;
      return Math.min(groupedPatients.length - 1, index + 1);
    });
  };

  const activeTabIndex = categoryConfig.findIndex(
    (item) => item.key === activeTab
  );

  const handleTabChange = (key) => {
    setActiveTab(key);
    setActiveTimeIndex(null);
    setSelectedPatientId(null);
    setUhid("");
    setCategoryFilter("");
    setDoctorFilter("");
    setActiveTimeIndex(null);
  };

  const updateStatus = (patientId, status) => {
    setSharedPatientStatus(patientId, status);
  };

  const openDashboardForCategory = (key) => {
    setActiveTab(key);
    setCategoryFilter("");
    setDoctorFilter("");
    setUhid("");
    setSearch("");
    setSelectedPatientId(null);
    setActiveTimeIndex(null);
    saveDashboardView({ activeTab: key, categoryFilter: "" });
    setEntryScreen("dashboard");
  };

  const openDashboardForDepartment = (department) => {
    setActiveTab("appointments");
    setCategoryFilter(department);
    setDoctorFilter("");
    setUhid("");
    setSearch("");
    setSelectedPatientId(null);
    setActiveTimeIndex(null);
    saveDashboardView({ activeTab: "appointments", categoryFilter: department });
    setEntryScreen("dashboard");
  };

  const openRegistration = () => {
    setRegistrationError("");
    setRegistrationNotice("");
    setRegistrationForm((previous) => ({
      ...previous,
      department: categoryFilter || previous.department || departments[0],
      doctor: categoryFilter
        ? (doctorsByDepartment[categoryFilter] || [])[0] || ""
        : previous.doctor,
      appointmentDate: toDateInputValue(),
    }));
    setEntryScreen("registration");
  };

  const updateRegistrationField = (field, value) => {
    setRegistrationForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "department"
        ? { doctor: (doctorsByDepartment[value] || [])[0] || "" }
        : {}),
    }));
    setRegistrationError("");
  };

  const submitRegistration = (event) => {
    event.preventDefault();
    const form = registrationForm;
    const required = [
      ["firstName", "First name"],
      ["lastName", "Last name"],
      ["gender", "Gender"],
      ["phone", "Phone number"],
      ["department", "Department"],
      ["doctor", "Doctor"],
      ["appointmentDate", "Appointment date"],
      ["appointmentTime", "Appointment time"],
      ["appointmentReason", "Reason for visit"],
      ["emergencyContactName", "Emergency contact name"],
      ["emergencyRelationship", "Emergency relationship"],
      ["emergencyPhone", "Emergency contact phone"],
    ];
    const missing = required.find(([field]) => !String(form[field] || "").trim());
    if (missing) {
      setRegistrationError(`${missing[1]} is required.`);
      return;
    }
    if (!form.consent) {
      setRegistrationError("Please confirm the patient information and consent before saving.");
      return;
    }

    const appointmentDate = formatAppointmentDate(form.appointmentDate);
    const requestedMinutes = toMinutes(form.appointmentTime);
    const requestedDateIsToday = form.appointmentDate === toDateInputValue();
    const isEmergency = form.priority === "Emergency";

    // Re-schedule only this doctor's appointments in the selected department
    // and on the selected date. Every later appointment moves by 15 minutes.
    const sameDoctorSameDay = allPatients.filter((patient) =>
      patient.department === form.department &&
      patient.doctor === form.doctor &&
      patient.appointmentDate === appointmentDate
    );

    // Build a true insertion cascade. Existing patients at the selected time
    // and every later quarter-hour are moved forward by one 15-minute step.
    // Process in descending order so a later booking never overwrites an earlier one.
    const affectedPatients = sameDoctorSameDay
      .filter((patient) => toMinutes(patient.time) >= requestedMinutes)
      .sort((a, b) => toMinutes(b.time) - toMinutes(a.time));

    const wouldExceedClinicHours = affectedPatients.some(
      (patient) => toMinutes(patient.time) + 15 > 17 * 60
    );

    if (wouldExceedClinicHours) {
      setRegistrationError(
        "This doctor's schedule is full up to 05:00 PM. Please choose another time or doctor."
      );
      return;
    }

    const updatedTimes = {};
    affectedPatients.forEach((patient) => {
      updatedTimes[patient.id] = formatMinutesAsTime(toMinutes(patient.time) + 15);
    });

    const newId = createRegisteredPatientId();
    const isMale = false;
    const patientName = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    const newPatient = {
      id: newId,
      name: patientName,
      maritalStatus: form.maritalStatus || "Single",
      spouseOrFatherName: form.familyFirstName
        ? `${form.familyFirstName} ${form.familyLastName}`.trim()
        : "Not provided",
      avatarKind: "photo",
      image: getPatientAvatarImage(form.department),
      uhid: `BLH-${String(Date.now()).slice(-8)}`,
      age: form.dateOfBirth
        ? Math.max(0, Math.floor((new Date().getTime() - new Date(form.dateOfBirth).getTime()) / 31557600000))
        : "",
      gender: form.gender,
      category: form.patientType === "IP" ? "IP Patient" : "Appointment",
      groupKey: "appointments",
      groupKeys: ["appointments", form.patientType === "IP" ? "ip" : "opd"],
      condition: form.appointmentReason,
      department: form.department,
      doctor: form.doctor,
      time: form.appointmentTime,
      appointmentDate,
      rescheduleTime: form.appointmentTime,
      phone: form.phone,
      email: form.email,
      payment: "Pending",
      amount: 0,
      status: "Scheduled",
      priority: isEmergency ? "Emergency" : "Normal",
      patientType: form.patientType,
      address: form.permanentAddress,
      city: form.city,
      bloodGroup: form.bloodGroup,
      notes: form.notes,
      emergencyContactName: form.emergencyContactName,
      emergencyRelationship: form.emergencyRelationship,
      emergencyPhone: form.emergencyPhone,
      registeredAt: new Date().toISOString(),
      isMale,
    };

    addSharedRegistration(updatedTimes, newPatient);
    setActiveTab(newPatient.groupKey);
    setCategoryFilter(form.department);
    setDoctorFilter(form.doctor);
    setUhid("");
    setSearch("");
    setSelectedPatientId(newId);
    setActiveTimeIndex(null);
    setEntryScreen("dashboard");
    setRegistrationNotice(
      requestedDateIsToday && isEmergency
        ? "Emergency appointment booked. Later appointments for this doctor have been shifted by 15 minutes."
        : "Patient registered and appointment booked successfully."
    );
    if (typeof onRegistration === "function") {
      onRegistration(newPatient);
    }
  };

  const returnToSelector = () => {
    clearDashboardView();
    setEntryScreen("selector");
    setCategoryFilter("");
    setDoctorFilter("");
    setUhid("");
    setSearch("");
    setSelectedPatientId(null);
    setActiveTimeIndex(null);
  };

  if (entryScreen === "loading") {
    return (
      <div className="bl-entry-splash" role="status" aria-label="Loading BloomLife Hospital">
        <div className="bl-splash-glow" />
        <img src={bloomLifeLogo} alt="BloomLife Hospital" className="bl-splash-logo" />
        <div className="bl-splash-loader"><span /></div>
        <p>BloomLife Hospital</p>
        <small>Care • Compassion • Excellence</small>
      </div>
    );
  }

  if (entryScreen === "selector") {
    const selectorCategories = [
      { key: "appointments", title: "All Appointments", icon: <CalendarDays size={30} strokeWidth={1.9} />, tone: "all" },
      { key: "ip", title: "IP Patients", icon: <BedDouble size={30} strokeWidth={1.9} />, tone: "ip" },
      { key: "opd", title: "OP Patients", icon: <Stethoscope size={30} strokeWidth={1.9} />, tone: "opd" },
    ];
    const appointmentGroup = patientGroups.find((entry) => entry.key === "appointments");
    const ipGroup = patientGroups.find((entry) => entry.key === "ip");
    const opdGroup = patientGroups.find((entry) => entry.key === "opd");
    const appointmentCount = (appointmentGroup?.count ?? 0) + registeredPatients.filter((p) => (p.groupKeys || [p.groupKey]).includes("appointments")).length;
    const ipCount = (ipGroup?.count ?? 0) + registeredPatients.filter((p) => (p.groupKeys || [p.groupKey]).includes("ip")).length;
    const opdCount = (opdGroup?.count ?? 0) + registeredPatients.filter((p) => (p.groupKeys || [p.groupKey]).includes("opd")).length;

    return (
      <main className="bl-selector-page">
        <div className="bl-sky" aria-hidden="true">
          {/* realistic cloud texture filters */}
          <svg className="bl-sky-svg" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="bl-cloud-far" x="-50%" y="-50%" width="200%" height="200%">
                <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="4" seed="3" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="140" />
              </filter>
              <filter id="bl-cloud-mid" x="-50%" y="-50%" width="200%" height="200%">
                <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="4" seed="8" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="170" />
              </filter>
              <filter id="bl-cloud-near" x="-50%" y="-50%" width="200%" height="200%">
                <feTurbulence type="fractalNoise" baseFrequency="0.010" numOctaves="5" seed="14" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="200" />
              </filter>
            </defs>
          </svg>

          <span className="bl-sun-glow" />
          <span className="bl-cloud bl-cloud-far" />
          <span className="bl-cloud bl-cloud-far two" />
          <span className="bl-cloud bl-cloud-mid" />
          <span className="bl-cloud bl-cloud-mid two" />
          <span className="bl-cloud bl-cloud-near" />
          <span className="bl-cloud bl-cloud-near two" />
        </div>
        <header className="bl-selector-header">
          <img src={bloomLifeLogo} alt="BloomLife Hospital" />
          <div className="bl-selector-welcome-copy">
            <span>Welcome to</span>
            <p>Hospital Management System</p>
          </div>
          <section className="bl-selector-category-grid" aria-label="Hospital overview">
            {selectorCategories.map((item) => {
              const dynamicCount = item.key === "appointments" ? appointmentCount : item.key === "ip" ? ipCount : opdCount;
              return (
                <button type="button" key={item.key} className={`bl-selector-category-card tone-${item.tone}`}
                  onClick={() => openDashboardForCategory(item.key)}>
                  <span className="bl-selector-category-icon">{item.icon}</span>
                  <span className="bl-selector-category-copy">
                    <strong>{item.title}</strong><AnimatedCount value={dynamicCount} />
                  </span>
                </button>
              );
            })}
          </section>
          <div className="bl-selector-header-mark"><UserRound size={23} strokeWidth={2} /><span>Front Desk</span></div>
        </header>

        <div className="bl-selector-section-title">
          <div><span className="bl-selector-section-accent"></span><h2>Hospital Departments</h2><span className="bl-selector-section-accent"></span></div>
          
        </div>

        <section className="bl-department-card-grid" aria-label="Hospital departments">
          {departmentVisuals.map((department) => {
            const DepartmentIcon = department.Icon || Hospital;
            return (
              <button type="button" className="bl-department-choice-card" key={department.name}
                onClick={() => openDashboardForDepartment(department.name)}>
                <span className="bl-department-choice-icon"><DepartmentIcon size={48} strokeWidth={1.75} /></span>
<<<<<<< HEAD
                <span className="bl-department-choice-text">
                  <strong>{department.name}</strong>
                  {department.subtitle && <span className="bl-department-choice-sub">{department.subtitle}</span>}
                </span>
=======
                <strong>{department.name}</strong>
>>>>>>> origin/main
              </button>
            );
          })}
        </section>
        <footer className="bl-selector-footer">© {new Date().getFullYear()} BloomLife Hospital · Front Desk Dashboard</footer>
      </main>
    );
  }

<<<<<<< HEAD
  if (entryScreen === "admission") {
    return <AdmissionForm onBack={() => setEntryScreen("dashboard")} />;
  }

=======
>>>>>>> origin/main
  if (entryScreen === "registration") {
    const doctorsForForm = doctorsByDepartment[registrationForm.department] || [];
    const field = (name, value, label, type = "text", required = false, extra = {}) => (
      <label className="bl-reg-field">
        <span>{label}{required && <b> *</b>}</span>
        <input
          type={type}
          value={value || ""}
          required={required}
          onChange={(event) => updateRegistrationField(name, event.target.value)}
          {...extra}
        />
      </label>
    );
    const selectField = (name, value, label, options, required = false) => (
      <label className="bl-reg-field">
        <span>{label}{required && <b> *</b>}</span>
        <select
          value={value || ""}
          required={required}
          onChange={(event) => updateRegistrationField(name, event.target.value)}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    );

    return (
      <main className="bl-registration-page">
        <form className="bl-registration-form" onSubmit={submitRegistration}>
          <header className="bl-registration-topbar">
            <div>
              <span className="bl-reg-eyebrow">BLOOMLIFE HOSPITAL · FRONT DESK</span>
              <h1>Patient Registration Form</h1>
              <p>Fill in patient information and book an appointment date & time</p>
            </div>
            <div className="bl-registration-top-actions">
              <button type="button" className="bl-reg-back" onClick={() => setEntryScreen("dashboard")}>
                <ArrowLeft size={15} /> Back to Dashboard
              </button>
              <button type="submit" className="bl-reg-save">
                <Save size={15} /> Save Patient
              </button>
            </div>
          </header>

          {registrationError && (
            <div className="bl-reg-alert is-error"><AlertTriangle size={16} />{registrationError}</div>
          )}
          {registrationNotice && (
            <div className="bl-reg-alert is-success"><CheckCircle2 size={16} />{registrationNotice}</div>
          )}

          <section className="bl-reg-section">
            <h2><UserRound size={17} /> Personal Information</h2>
            <div className="bl-reg-grid bl-reg-grid-seven">
              {field("firstName", registrationForm.firstName, "First Name", "text", true, { placeholder: "Enter first name" })}
              {field("lastName", registrationForm.lastName, "Last Name", "text", true, { placeholder: "Enter last name" })}
              {selectField("gender", registrationForm.gender, "Gender", ["Female"], true)}
              {field("dateOfBirth", registrationForm.dateOfBirth, "Date of Birth", "date")}
              {field("age", registrationForm.dateOfBirth ? Math.max(0, Math.floor((new Date().getTime() - new Date(registrationForm.dateOfBirth).getTime()) / 31557600000)) : "", "Age", "text", false, { readOnly: true, placeholder: "Auto calculated" })}
              {selectField("bloodGroup", registrationForm.bloodGroup, "Blood Group", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])}
              {selectField("maritalStatus", registrationForm.maritalStatus, "Marital Status", ["Single", "Married", "Divorced", "Widowed"])}
              {selectField("nationality", registrationForm.nationality, "Nationality", ["Indian", "Other"])}
              {field("phone", registrationForm.phone, "Phone Number", "tel", true, { placeholder: "Enter mobile number" })}
              {field("alternatePhone", registrationForm.alternatePhone, "Alternate Number", "tel", false, { placeholder: "Optional" })}
              {field("email", registrationForm.email, "Email Address", "email", false, { placeholder: "Enter email address" })}
              {field("occupation", registrationForm.occupation, "Occupation", "text", false, { placeholder: "Enter occupation" })}
              {selectField("education", registrationForm.education, "Education", ["School", "Higher Secondary", "Diploma", "Undergraduate", "Postgraduate", "Other"])}
              {field("employer", registrationForm.employer, "Employer / Organization", "text", false, { placeholder: "Enter employer name" })}
            </div>
          </section>

          <section className="bl-reg-section">
            <h2><MapPin size={17} /> Address Information</h2>
            <div className="bl-reg-grid bl-reg-grid-two">
              {field("permanentAddress", registrationForm.permanentAddress, "Permanent Address", "text", false, { placeholder: "House No., Building, Street" })}
              {field("communicationAddress", registrationForm.communicationAddress, "Address of Communication", "text", false, { placeholder: "Area, Landmark (Optional)" })}
              {field("city", registrationForm.city, "City / Town", "text", false, { placeholder: "Enter city" })}
              {field("state", registrationForm.state, "State", "text", false, { placeholder: "Enter state" })}
              {field("pincode", registrationForm.pincode, "Pincode", "text", false, { placeholder: "Enter pincode" })}
              {selectField("country", registrationForm.country, "Country", ["India", "Other"])}
            </div>
          </section>

          <div className="bl-reg-two-sections">
            <section className="bl-reg-section">
              <h2><ClipboardList size={17} /> Additional Information</h2>
              <div className="bl-reg-grid bl-reg-grid-two">
                {selectField("patientIdType", registrationForm.patientIdType, "Patient ID Type", ["Aadhaar", "Passport", "Voter ID", "Driving Licence", "Other"])}
                {field("patientIdNumber", registrationForm.patientIdNumber, "ID Number", "text", false, { placeholder: "Enter ID number" })}
                {field("issueDate", registrationForm.issueDate, "Issue Date", "date")}
                {field("expiryDate", registrationForm.expiryDate, "Expiry Date", "date")}
                {selectField("preferredLanguage", registrationForm.preferredLanguage, "Preferred Language", ["English", "Tamil", "Hindi", "Telugu", "Malayalam", "Kannada"])}
                {selectField("communicationPreference", registrationForm.communicationPreference, "Communication Preference", ["Phone", "SMS", "WhatsApp", "Email"])}
                {selectField("referralSource", registrationForm.referralSource, "How did you hear about us?", ["Walk-in", "Doctor Referral", "Website", "Social Media", "Insurance", "Other"])}
              </div>
              {field("notes", registrationForm.notes, "Notes (Optional)", "text", false, { placeholder: "Enter additional notes" })}
            </section>

            <section className="bl-reg-section">
              <h2><Phone size={17} /> Emergency Contact</h2>
              <div className="bl-reg-grid bl-reg-grid-two">
                {field("emergencyContactName", registrationForm.emergencyContactName, "Contact Person Name", "text", true, { placeholder: "Enter contact person name" })}
                {selectField("emergencyRelationship", registrationForm.emergencyRelationship, "Relationship", ["Father", "Mother", "Husband", "Wife", "Son", "Daughter", "Brother", "Sister", "Friend", "Other"], true)}
                {field("emergencyPhone", registrationForm.emergencyPhone, "Phone Number", "tel", true, { placeholder: "Enter contact number" })}
                {field("emergencyAlternatePhone", registrationForm.emergencyAlternatePhone, "Alternate Number", "tel", false, { placeholder: "Optional" })}
                {field("emergencyAddress", registrationForm.emergencyAddress, "Address", "text", false, { placeholder: "Enter address" })}
              </div>
            </section>
          </div>

          <section className="bl-reg-section bl-reg-schedule">
            <h2><CalendarClock size={18} /> Appointment Schedule</h2>
            <p className="bl-reg-section-help">Choose the department, doctor, patient type, date and 15-minute appointment time.</p>
            <div className="bl-reg-grid bl-reg-grid-four">
              {selectField("patientType", registrationForm.patientType, "Patient Type", ["OPD", "IP"], true)}
              {selectField("department", registrationForm.department, "Department", departments, true)}
              {selectField("doctor", registrationForm.doctor, "Doctor", doctorsForForm, true)}
              {field("appointmentDate", registrationForm.appointmentDate, "Appointment Date", "date", true, { min: toDateInputValue() })}
              <label className="bl-reg-field">
                <span>Appointment Time <b>*</b></span>
                <select
                  required
                  value={registrationForm.appointmentTime}
                  onChange={(event) => updateRegistrationField("appointmentTime", event.target.value)}
                >
                  {QUARTER_HOUR_OPTIONS.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
              </label>
              {selectField("priority", registrationForm.priority, "Priority", ["Normal", "Emergency"], true)}
              <label className="bl-reg-field bl-reg-span-two">
                <span>Reason for Visit <b>*</b></span>
                <input
                  required
                  value={registrationForm.appointmentReason}
                  placeholder="Enter patient issue / reason for visit"
                  onChange={(event) => updateRegistrationField("appointmentReason", event.target.value)}
                />
              </label>
            </div>
            {registrationForm.priority === "Emergency" && (
              <div className="bl-reg-emergency-note">
                <AlertTriangle size={16} />
                Emergency booking selected. The new patient takes this exact time. Existing appointments for this doctor at this time and later will each move forward by 15 minutes, in order, up to 05:00 PM.
              </div>
            )}
          </section>

          <section className="bl-reg-section">
            <h2><Users size={17} /> Add Family Member <span className="bl-reg-optional">(Optional)</span></h2>
            <div className="bl-reg-grid bl-reg-grid-five">
              {selectField("familyRelationship", registrationForm.familyRelationship, "Relationship", ["Father", "Mother", "Husband", "Wife", "Son", "Daughter", "Other"])}
              {field("familyFirstName", registrationForm.familyFirstName, "First Name", "text", false, { placeholder: "Enter first name" })}
              {field("familyLastName", registrationForm.familyLastName, "Last Name", "text", false, { placeholder: "Enter last name" })}
              {selectField("familyGender", registrationForm.familyGender, "Gender", ["Female", "Male", "Other"])}
              {selectField("familyBloodGroup", registrationForm.familyBloodGroup, "Blood Group", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])}
            </div>
          </section>

          <section className="bl-reg-consent">
            <label>
              <input
                type="checkbox"
                checked={registrationForm.consent}
                onChange={(event) => updateRegistrationField("consent", event.target.checked)}
              />
              I confirm that the above information is correct to the best of my knowledge and I consent to the hospital storing and processing these details.
            </label>
          </section>

          <footer className="bl-reg-footer">
            <button type="button" className="bl-reg-back" onClick={() => setEntryScreen("dashboard")}>Cancel</button>
            <button type="submit" className="bl-reg-save"><Save size={15} /> Save Patient & Book Appointment</button>
          </footer>
        </form>
      </main>
    );
  }

  const renderPatientDetails = (patient) => {
    const status = patientStatuses[patient.id] || patient.status;
    return (
      <section
                    className="bl-patient-details"
                    aria-label={`${patient.name} details`}
                  >
                    <header className="bl-details-header">
                      <div className="bl-details-heading">
                        <strong>{getPatientDisplayName(patient)} {patient.spouseOrFatherName}</strong>

                        <span>
                          {patient.time} / {patient.appointmentDate}
                        </span>
                      </div>

                      <div className="bl-details-controls">
                        <button
                          type="button"
                          className="bl-status-approve"
                          title="Mark ongoing"
                          aria-label="Mark ongoing"
                          onClick={() =>
                            updateStatus(patient.id, "Ongoing")
                          }
                        >
                          <CheckCircle2 size={17} />
                        </button>

                        <button
                          type="button"
                          className="bl-status-complete"
                          title="Mark completed"
                          aria-label="Mark completed"
                          onClick={() =>
                            updateStatus(patient.id, "Completed")
                          }
                        >
                          <CheckCircle2 size={17} />
                        </button>

                        <button
                          type="button"
                          className="bl-status-reject"
                          title="Mark absent"
                          aria-label="Mark absent"
                          onClick={() =>
                            updateStatus(patient.id, "Absent")
                          }
                        >
                          <XCircle size={17} />
                        </button>

                        <button
                          type="button"
                          className="bl-details-close"
                          title="Close details"
                          aria-label="Close details"
                          onClick={() => setSelectedPatientId(null)}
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

                        <b
                          className={
                            patient.payment === "Pending"
                              ? "is-pending"
                              : ""
                          }
                        >
                          <IndianRupee size={11} />

                          {patient.payment === "Pending"
                            ? patient.amount.toLocaleString("en-IN")
                            : "0"}
                        </b>
                      </div>
                    </div>

                    <footer className="bl-details-footer">
                      <span>
                        Status: <b>{status}</b>
                      </span>

                      <span>{patient.phone}</span>
                    </footer>
                  </section>
    );
  };

  return (
    <main className="bl-dashboard">
      <div className="bl-dashboard-back-row">
        <button type="button" className="bl-back-to-departments" onClick={returnToSelector}>
          <ArrowLeft size={15} /> All Departments
        </button>
        {categoryFilter && <span className="bl-current-department-label">{categoryFilter}</span>}
<<<<<<< HEAD
        <button
          type="button"
          className="bl-action bl-admission-form"
          onClick={() => setEntryScreen("admission")}
        >
          <ClipboardList size={15} />
          <span>Admission Form</span>
        </button>
=======
>>>>>>> origin/main
      </div>

      {/* Live date and time */}
      <div className="bl-live-clock" aria-live="off">
        <Clock size={14} aria-hidden="true" />

        <span>
          {now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>

        <strong>
          {now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          })}
        </strong>
      </div>

      {/* Search and filters */}
      <section className="bl-toolbar">

        <div className="bl-search">
          <Search size={18} aria-hidden="true" />

          <input
            type="search"
            placeholder="Search patient..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search patient"
          />
        </div>

        {/* UHID filter - free text search, not a dropdown */}
        <div className="bl-filter">
          <label htmlFor="dashboard-uhid">UHID</label>
          <div className="bl-search bl-uhid-search">
            <Search size={16} aria-hidden="true" />
            <input
              id="dashboard-uhid"
              type="text"
              inputMode="text"
              autoComplete="off"
              placeholder="Type UHID number..."
              value={uhid}
              onChange={(event) => setUhid(event.target.value)}
              aria-label="Type UHID number to filter patients"
            />
          </div>
        </div>

        {/* Department filter */}
        <CustomDropdown
          id="dashboard-department"
          label="Department"
          value={categoryFilter}
          placeholder="All Departments"
          options={departmentFilterOptions}
          onChange={(value) => {
            setCategoryFilter(value);
            setDoctorFilter("");
            setActiveTimeIndex(null);
            setSelectedPatientId(null);
          }}
        />

        {/* Doctor filter */}
        <CustomDropdown
          id="dashboard-doctor"
          label="Doctor"
          value={doctorFilter}
          placeholder="All Doctors"
          options={availableDoctors}
          onChange={(value) => {
            setDoctorFilter(value);
            setSelectedPatientId(null);
            setActiveTimeIndex(null);
          }}
        />

        {/* Existing action buttons */}
        <div className="bl-toolbar-actions">
          <button
            type="button"
            className="bl-action bl-register"
            onClick={openRegistration}
          >
            <UserPlus size={15} />
            <span>Registration</span>
          </button>

          <button
            type="button"
            className="bl-action bl-create-bill"
            onClick={() => onCreateBill?.()}
          >
            <ReceiptText size={15} />
            <span>Create Bill</span>
          </button>
        </div>
      </section>

      {/* Existing dashboard category tabs */}
      <section className="bl-category-tabs" aria-label="Patient categories">
        {patientGroups.map(({ key, label, count: baseCount, Icon, tone }) => {
          const count = baseCount + registeredPatients.filter((patient) => (patient.groupKeys || [patient.groupKey]).includes(key)).length;
          return (
          <button
            type="button"
            key={key}
            className={`bl-category-tab tone-${tone} ${
              activeTab === key ? "is-active" : ""
            }`}
            onClick={() => handleTabChange(key)}
            aria-pressed={activeTab === key}
          >
            <Icon size={16} />
            <span>{label}</span>
            <strong>{count}</strong>

            {key === "pending" && <em>₹12,450</em>}
          </button>
          );
        })}
      </section>

      {/* Patient cards */}
      <section
        className={`bl-patient-board tone-${currentGroup.tone}`}
        style={{ "--active-tab-index": activeTabIndex }}
      >
        {displayedTimeGroup && (
          <section className="bl-time-group bl-time-group-active" key={displayedTimeGroup.id}>
            <div className="bl-time-navigation">
              <button
                type="button"
                className="bl-time-arrow"
                onClick={showPreviousTime}
                disabled={displayedTimeIndex <= 0}
                aria-label="Show previous appointment time"
                title="Previous time"
              >
                <ChevronLeft size={19} />
              </button>

              <div className="bl-time-group-heading">
                <span className="bl-time-heading-line" />
                <h2>{displayedTimeGroup.label}</h2>
                <span className="bl-time-group-count">
                  {displayedTimeGroup.patients.length} patients
                </span>
                <span className="bl-time-heading-line" />
              </div>

              <button
                type="button"
                className="bl-time-arrow"
                onClick={showNextTime}
                disabled={displayedTimeIndex >= groupedPatients.length - 1}
                aria-label="Show next appointment time"
                title="Next time"
              >
                <ChevronRight size={19} />
              </button>
            </div>

            <div className="bl-time-position">
              Slot {displayedTimeIndex + 1} of {groupedPatients.length}
              {displayedTimeIndex === liveTimeIndex && (
                <span className="bl-live-slot-indicator">Live time</span>
              )}
            </div>

            {departmentGroups.map((departmentGroup) => (
              <section className="bl-department-section" key={departmentGroup.department}>
                <div className="bl-department-heading">
                  <h3>{departmentGroup.department}</h3>
                  <span className="bl-department-count">{departmentGroup.patients.length} patients</span>
                  <span className="bl-department-heading-line" />
                </div>
                {departmentGroup.doctorGroups.map((doctorGroup) => {
                  const railPatients = doctorGroup.patients;
                  const doctorInitial = doctorGroup.doctor.replace(/^Dr\.?\s*/i, "").charAt(0).toUpperCase();
                  return (
                  <div className="bl-doctor-group" key={`${departmentGroup.department}-${doctorGroup.doctor}`}>
                    <div className="bl-doctor-row">
                      <aside className="bl-doctor-card" aria-label={`${doctorGroup.doctor}, ${departmentGroup.department}`}>
                        <span className="bl-doctor-avatar">{doctorInitial}</span>
                        <strong className="bl-doctor-name">{doctorGroup.doctor}</strong>
                      </aside>
                      <DragRail anchorKey={`${activeTab}-${displayedTimeIndex}`} anchorId={doctorGroup.patients[0]?.id} focusId={selectedPatientId}>
          {railPatients.map((patient) => {
            const isSelected = selectedPatientId === patient.id;
            const status = patientStatuses[patient.id] || patient.status;
            // Upcoming / Ongoing / Completed follow the live clock.
            const liveStatus = isLiveStatusCategory ? getLiveAppointmentStatus(patient.id) : null;
            const { isManualAbsent, isDone, isOngoing, isNext } = resolveAppointmentState(
              status,
              liveStatus,
              nextAppointmentIds.has(patient.id)
            );

            return (
              <article
                className={`bl-patient-item ${isSelected ? "is-expanded" : ""}`}
                data-pid={patient.id}
                key={patient.id}
              >
                <AppointmentCard
                  patient={patient}
                  isSelected={isSelected}
                  isOngoing={isOngoing}
                  isNext={isNext}
                  isDone={isDone}
                  isAbsent={isManualAbsent}
                  labelText={isOngoing ? "Ongoing" : isNext ? "Next" : isDone ? "Completed" : isManualAbsent ? "Absent" : ""}
                  labelClass={isOngoing ? "bl-ongoing-label" : isNext ? "bl-next-label" : isDone ? "bl-completed-label" : "bl-absent-label"}
                  onSelect={(id) => setSelectedPatientId(isSelected ? null : id)}
                />

                {isSelected && renderPatientDetails(patient)}
              </article>
            );
          })}
                      </DragRail>
                    </div>
                  </div>
                  );
                })}
              </section>
            ))}
          </section>
        )}

        {visiblePatients.length === 0 && (
          <div className="bl-no-results">
            <Search size={25} />
            <strong>No patients found</strong>
            <span>Try another search term or filter.</span>
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;