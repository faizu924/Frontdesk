<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
=======
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import bloomLifeLogo from "../assets/logo.webp";
>>>>>>> origin/main

import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
<<<<<<< HEAD
=======
  CalendarCheck,
>>>>>>> origin/main
  UserRoundCheck,
  BedDouble,
  FileText,
  FlaskConical,
  Microscope,
  ChartNoAxesColumn,
  Bell,
  LogOut,
  Menu,
  X
} from "lucide-react";

import "./Navbar.css";

const navItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Patient Management", path: "/patient-management", icon: UserRound },
  { name: "Appointments", path: "/appointments", icon: CalendarDays },
<<<<<<< HEAD
=======
  { name: "Follow-ups", path: "/follow-ups", icon: CalendarCheck },
>>>>>>> origin/main
  { name: "OPD", path: "/opd", icon: UserRoundCheck },
  { name: "IPD", path: "/ipd", icon: BedDouble },
  { name: "Billings", path: "/billings", icon: FileText },
  { name: "Radiology", path: "/radiology", icon: FlaskConical },
  { name: "Laboratory", path: "/laboratory", icon: Microscope },
  { name: "Reports", path: "/reports", icon: ChartNoAxesColumn }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  // Bottom navigation: appears once the page is scrolled down, hides again at the top.
  const [showDock, setShowDock] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const SHOW_AFTER = 90; // px scrolled before the bottom bar appears
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setShowDock(y > SHOW_AFTER);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location.pathname]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/" || location.pathname === "/dashboard";
    }

    return location.pathname === path;
  };

  return (
    <>
    <header className="bl-header">

      {/* LOGO */}
      <div className="bl-brand">
        <img
<<<<<<< HEAD
          src="/src/assets/logo.webp"
=======
          src={bloomLifeLogo}
>>>>>>> origin/main
          alt="BloomLife Hospital"
          className="bl-logo"
        />
      </div>

      {/* DESKTOP NAVIGATION */}
      <nav className="bl-desktop-nav">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/dashboard"}
            className={() =>
              `bl-nav-link ${isActive(path) ? "active" : ""}`
            }
          >
            <Icon size={15} strokeWidth={1.8} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

      {/* RIGHT ACTIONS */}
      <div className="bl-actions">

        <button
          className="bl-profile"
          type="button"
          aria-label="User Profile"
        >
          <img
            src="https://i.pravatar.cc/100?img=12"
            alt="Profile"
          />
        </button>

        <button
          className="bl-icon-button bl-notification"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="bl-notification-dot" />
        </button>

        <button
          className="bl-icon-button"
          type="button"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>

      </div>

      {/* MOBILE MENU BUTTON */}
      <button
        className="bl-menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>

      {/* MOBILE NAVIGATION */}
      <div className={`bl-mobile-menu ${menuOpen ? "show" : ""}`}>

        <div className="bl-mobile-menu-heading">
          <span>Hospital Navigation</span>
          <small>Front Desk Dashboard</small>
        </div>

        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/dashboard"}
            className={() =>
              `bl-mobile-link ${isActive(path) ? "active" : ""}`
            }
            onClick={closeMenu}
          >
            <Icon size={18} />
            <span>{name}</span>
          </NavLink>
        ))}

        <div className="bl-mobile-divider" />

        <button
          className="bl-mobile-link"
          type="button"
          onClick={closeMenu}
        >
          <Bell size={18} />
          <span>Notifications</span>
        </button>

        <button
          className="bl-mobile-link logout"
          type="button"
          onClick={closeMenu}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>

      </div>

      {/* MOBILE BACKDROP */}
      {menuOpen && (
        <div
          className="bl-menu-overlay"
          onClick={closeMenu}
        />
      )}

    </header>

    {/* BOTTOM NAV: same nav card as the top header, shown only while scrolled down */}
    <div
      className={`bl-header bl-dock-nav ${showDock ? "show" : ""}`}
      aria-hidden={!showDock}
    >
      <nav className="bl-desktop-nav" aria-label="Quick navigation">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/dashboard"}
            tabIndex={showDock ? 0 : -1}
            className={() =>
              `bl-nav-link ${isActive(path) ? "active" : ""}`
            }
          >
            <Icon size={15} strokeWidth={1.8} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>

    </div>
    </>
  );
}