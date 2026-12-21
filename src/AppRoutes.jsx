
import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import PatientManagement from "./pages/PatientManagement";
import Appointments from "./pages/Appointments";
<<<<<<< HEAD
import OPD from "./pages/OPD";
import IPD from "./pages/IPD";
import Billings from "./pages/Billings";
import Radiology from "./pages/Radiology";
import Laboratory from "./pages/Laboratory";
import Reports from "./pages/Reports";
=======
import IPD from "./pages/IPD";
>>>>>>> origin/main

export default function AppRoutes({
  handleRegistration,
  handleCreateBill
}) {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route
        path="/dashboard"
        element={
          <Dashboard
            key="dashboard"
            onRegistration={handleRegistration}
            onCreateBill={handleCreateBill}
          />
        }
      />

      <Route
<<<<<<< HEAD
=======
        path="/follow-ups"
        element={
          <Dashboard
            key="follow-ups"
            followUpView
            onRegistration={handleRegistration}
            onCreateBill={handleCreateBill}
          />
        }
      />

      <Route
>>>>>>> origin/main
        path="/patient-management"
        element={<PatientManagement />}
      />

      <Route
        path="/appointments"
        element={<Appointments />}
      />

<<<<<<< HEAD
      <Route path="/opd" element={<OPD />} />
      <Route path="/ipd" element={<IPD />} />
      <Route path="/billings" element={<Billings />} />
      <Route path="/radiology" element={<Radiology />} />
      <Route path="/laboratory" element={<Laboratory />} />
      <Route path="/reports" element={<Reports />} />
=======
      <Route path="/opd" element={<div>OPD Module</div>} />
      <Route path="/ipd" element={<IPD />} />
      <Route path="/billings" element={<div>Billings Module</div>} />
      <Route path="/radiology" element={<div>Radiology Module</div>} />
      <Route path="/laboratory" element={<div>Laboratory Module</div>} />
      <Route path="/reports" element={<div>Reports Module</div>} />
>>>>>>> origin/main

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
