import React, { useRef, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import AuthBrandingPanel from "./AuthBrandingPanel";
import bloomLifeLogo from "../assets/logo.webp";
import {
  getLastUserIdentifier,
  getSavedAccounts,
  removeSavedAccount,
  setLastUserIdentifier,
} from "../utils/authStorage";
import "./AuthPages.css";

export default function LoginPage({ onLoginSubmit, onGoToRegister }) {
  const [identifier, setIdentifier] = useState(() => getLastUserIdentifier());
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState("");
  const [savedAccounts, setSavedAccounts] = useState(() => getSavedAccounts());
  const passwordInputRef = useRef(null);

  const canLogin = password.trim().length > 0;

  const handleSelectSavedAccount = (acc) => {
    const id = acc.email || acc.mobile || acc.fullName || "";
    setIdentifier(id);
    setPassword("");
    setTimeout(() => {
      passwordInputRef.current?.focus();
    }, 0);
  };

  const handleRemoveSavedAccount = (e, acc) => {
    e.stopPropagation();
    const updated = removeSavedAccount(acc);
    setSavedAccounts(updated);
    const removedId = (acc.email || acc.mobile || acc.fullName || "").toLowerCase();
    if (identifier.trim().toLowerCase() === removedId) {
      setIdentifier("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canLogin) return;
    const userLabel = identifier.trim() || "frontdesk@bloomlife.org";
    if (rememberMe) {
      setLastUserIdentifier(userLabel);
    }
    onLoginSubmit({ identifier: userLabel, rememberMe });
  };

  const handleSsoLogin = () => {
    const userLabel = identifier.trim() || "frontdesk@bloomlife.org";
    if (rememberMe) {
      setLastUserIdentifier(userLabel);
    }
    onLoginSubmit({ identifier: userLabel, rememberMe });
  };

  return (
    <div className="bl-auth-shell">
      <div className="bl-auth-grid">
        <AuthBrandingPanel showFourCards={false} />

        <div className="bl-auth-card">
          <div className="bl-auth-avatar">
            <img src={bloomLifeLogo} alt="BloomLife Hospital" />
          </div>

          <div className="bl-auth-card-head">
            <h2>Welcome Back!</h2>
            <p>
              Sign in to access your <span className="bl-text-teal">Bloom</span>{" "}
              <span className="bl-text-pink">Life</span> Frontdesk Portal
            </p>
          </div>

          {notice && <div className="bl-auth-notice">{notice}</div>}

          {savedAccounts.length > 0 && (
            <div className="bl-auth-saved">
              <div className="bl-auth-saved-title">
                <UserCheck size={14} />
                <span>Saved Accounts</span>
              </div>
              <div className="bl-auth-saved-list">
                {savedAccounts.slice(0, 3).map((acc) => (
                  <div key={acc.email || acc.fullName} className="bl-auth-saved-pill">
                    <button type="button" onClick={() => handleSelectSavedAccount(acc)}>
                      {acc.fullName || acc.email}
                      {acc.email ? ` (${acc.email})` : ""}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleRemoveSavedAccount(e, acc)}
                      aria-label={`Remove ${acc.fullName || acc.email}`}
                      title="Remove saved account"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bl-auth-form">
            <div className="bl-auth-field">
              <label>Username or Email</label>
              <div className="bl-auth-input-wrap">
                <Mail size={16} className="bl-auth-input-icon" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or username"
                />
              </div>
            </div>

            <div className="bl-auth-field">
              <label>Password</label>
              <div className="bl-auth-input-wrap">
                <Lock size={16} className="bl-auth-input-icon is-muted" />
                <input
                  ref={passwordInputRef}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="bl-auth-eye"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="bl-auth-forgot">
                <button
                  type="button"
                  onClick={() =>
                    setNotice("Use Login or Login with SSO to proceed to sample OTP verification.")
                  }
                  className="bl-auth-link-pink"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            <label className="bl-auth-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>

            <button type="submit" disabled={!canLogin} className="bl-auth-submit">
              <span>Login</span>
              <ArrowRight size={16} />
            </button>

            <div className="bl-auth-divider">OR</div>

            <button type="button" onClick={handleSsoLogin} className="bl-auth-sso">
              <ShieldCheck size={16} />
              <span>Login with SSO</span>
            </button>
          </form>

          <div className="bl-auth-bottom-note">
            Don&apos;t have an account?{" "}
            <button type="button" onClick={onGoToRegister} className="bl-auth-link-pink">
              Register / Contact Admin
            </button>
          </div>
        </div>
      </div>

      <footer className="bl-auth-footer">
        <div className="bl-auth-trust-row">
          <div className="bl-auth-trust-item">
            <div className="bl-auth-trust-icon">
              <ShieldCheck size={14} />
            </div>
            <div>
              <strong>Secure &amp; Private</strong>
              <div>We ensure data security</div>
            </div>
          </div>

          <div className="bl-auth-trust-item">
            <div className="bl-auth-trust-icon is-pink">
              <CalendarCheck size={14} />
            </div>
            <div>
              <strong>Easy Appointments</strong>
              <div>Book and manage easily</div>
            </div>
          </div>

          <div className="bl-auth-trust-item">
            <div className="bl-auth-trust-icon">
              <Headphones size={14} />
            </div>
            <div>
              <strong>24/7 Support</strong>
              <div>We are here to help</div>
            </div>
          </div>
        </div>

        <div>© 2026 Bloom Life Hospital. All rights reserved. | Privacy Policy | Terms &amp; Conditions</div>
      </footer>
    </div>
  );
}
