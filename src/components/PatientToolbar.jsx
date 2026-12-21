<<<<<<< HEAD
import React, { useState } from "react";
=======
import { useState } from "react";
>>>>>>> origin/main
import { Search, ChevronDown, UserPlus, ReceiptText } from "lucide-react";
import "./PatientToolbar.css";

export default function PatientToolbar({ onSearch, onRegistration, onCreateBill }) {
  const [search, setSearch] = useState("");
  const [uhid, setUhid] = useState("");
  const [category, setCategory] = useState("");

  const emitSearch = (next = {}) => {
    onSearch?.({
      search: next.search ?? search,
      uhid: next.uhid ?? uhid,
      category: next.category ?? category
    });
  };

  return (
    <section className="patient-toolbar">
      <div className="toolbar-search">
        <Search size={18} className="search-icon" />
        <input
          type="search"
          placeholder="Search patient..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            emitSearch({ search: e.target.value });
          }}
          aria-label="Search patient"
        />
      </div>

      <div className="toolbar-field">
        <label htmlFor="patient-uhid">UHID</label>
        <div className="select-wrapper">
          <select
            id="patient-uhid"
            value={uhid}
            onChange={(e) => {
              setUhid(e.target.value);
              emitSearch({ uhid: e.target.value });
            }}
          >
            <option value="">All UHID</option>
            <option value="123456-01">123456-01</option>
            <option value="123456-02">123456-02</option>
            <option value="123456-03">123456-03</option>
            <option value="123456-04">123456-04</option>
            <option value="123456-05">123456-05</option>
            <option value="123456-06">123456-06</option>
            <option value="123456-07">123456-07</option>
            <option value="123456-08">123456-08</option>
            <option value="123456-09">123456-09</option>
            <option value="123456-10">123456-10</option>
          </select>
          <ChevronDown size={14} />
        </div>
      </div>

      <div className="toolbar-field">
        <label htmlFor="patient-category">Category</label>
        <div className="select-wrapper">
          <select
            id="patient-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              emitSearch({ category: e.target.value });
            }}
          >
            <option value="">All Categories</option>
            <option value="Appointment">Appointments</option>
            <option value="OPD">OPD</option>
            <option value="IP Patient">IP Patient</option>
            <option value="Referral">Referral</option>
            <option value="Pending Bill">Pending bills</option>
          </select>
          <ChevronDown size={14} />
        </div>
      </div>

      <div className="toolbar-actions">
        <button type="button" className="toolbar-btn registration-btn" onClick={() => onRegistration?.()}>
          <UserPlus size={15} />
          <span>Registration</span>
        </button>
        <button type="button" className="toolbar-btn create-bill-btn" onClick={() => onCreateBill?.()}>
          <ReceiptText size={15} />
          <span>Create Bill</span>
        </button>
      </div>
    </section>
  );
}
