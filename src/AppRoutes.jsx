
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import PatientManagement from "./pages/PatientManagement";
import Appointments from "./pages/Appointments";
import IPD from "./pages/IPD";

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
        path="/patient-management"
        element={<PatientManagement />}
      />

      <Route
        path="/appointments"
        element={<Appointments />}
      />

      <Route path="/opd" element={<div>OPD Module</div>} />
      <Route path="/ipd" element={<IPD />} />
      <Route path="/billings" element={<div>Billings Module</div>} />
      <Route path="/radiology" element={<div>Radiology Module</div>} />
      <Route path="/laboratory" element={<div>Laboratory Module</div>} />
      <Route path="/reports" element={<div>Reports Module</div>} />

      <Route
        path="*"
        element={<Navigate to="/dashboard" replace />}
      />
    </Routes>
  );
}
