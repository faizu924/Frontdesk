
import React, { useState } from "react";
import Navbar from "./components/Navbar";
import AppRoutes from "./AppRoutes";
import LoginPage from "./components/LoginPage";
import VerifyOtpPage from "./components/VerifyOtpPage";

import "./App.css";

const AUTH_SESSION_KEY = "blh_frontdesk_authenticated";

function App() {
  const [authStep, setAuthStep] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_SESSION_KEY) === "true" ? "authenticated" : "login";
    } catch {
      return "login";
    }
  });
  const [pendingUser, setPendingUser] = useState("");

  const handleRegistration = () => {
    console.log("Registration button clicked");
    // Registration page / modal logic later connect pannalam
  };

  const handleCreateBill = () => {
    console.log("Create Bill button clicked");
    // Billing page / modal logic later connect pannalam
  };

  if (authStep === "login") {
    return (
      <LoginPage
        onLoginSubmit={({ identifier }) => {
          setPendingUser(identifier);
          setAuthStep("otp");
        }}
        onGoToRegister={() => {
          setPendingUser("frontdesk@bloomlife.org");
          setAuthStep("otp");
        }}
      />
    );
  }

  if (authStep === "otp") {
    return (
      <VerifyOtpPage
        userLabel={pendingUser}
        onBack={() => setAuthStep("login")}
        onVerified={() => {
          try {
            sessionStorage.setItem(AUTH_SESSION_KEY, "true");
          } catch {
            // ignore storage errors
          }
          setAuthStep("authenticated");
        }}
      />
    );
  }

  return (
    <div className="app">
      {/* Common Navbar */}
      <Navbar />

      {/* Page Routing */}
      <main className="app-main-content">
        <AppRoutes
          handleRegistration={handleRegistration}
          handleCreateBill={handleCreateBill}
        />
      </main>
    </div>
  );
}

export default App;
