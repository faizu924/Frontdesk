<<<<<<< HEAD

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
=======
import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
>>>>>>> origin/main

import App from "./App";
import "./components/Global.css";

<<<<<<< HEAD
ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
=======
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
>>>>>>> origin/main
);
