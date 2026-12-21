
import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import PatientManagement from "./pages/PatientManagement";
import Appointments from "./pages/Appointments";
import OPD from "./pages/OPD";
import IPD from "./pages/IPD";
import Billings from "./pages/Billings";
import Radiology from "./pages/Radiology";
import Laboratory from "./pages/Laboratory";
import Reports from "./pages/Reports";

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
        path="/patient-management"
        element={<PatientManagement />}
      />

      <Route
        path="/appointments"
        element={<Appointments />}
      />

      <Route path="/opd" element={<OPD />} />
      <Route path="/ipd" element={<IPD />} />
      <Route path="/billings" element={<Billings />} />
      <Route path="/radiology" element={<Radiology />} />
      <Route path="/laboratory" element={<Laboratory />} />
      <Route path="/reports" element={<Reports />} />

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
