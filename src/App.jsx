
<<<<<<< HEAD
import React from "react";
=======
>>>>>>> origin/main
import Navbar from "./components/Navbar";
import AppRoutes from "./AppRoutes";

import "./App.css";

function App() {
  const handleRegistration = () => {
    console.log("Registration button clicked");
    // Registration page / modal logic later connect pannalam
  };

  const handleCreateBill = () => {
    console.log("Create Bill button clicked");
    // Billing page / modal logic later connect pannalam
  };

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
