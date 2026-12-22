import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  HelpCircle,
  LogIn,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import AuthBrandingPanel from "./AuthBrandingPanel";
import bloomLifeLogo from "../assets/logo.webp";
import "./AuthPages.css";

export default function VerifyOtpPage({ userLabel, onBack, onVerified }) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [errorMsg, setErrorMsg] = useState("");
  const [resentMsg, setResentMsg] = useState("");
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      setErrorMsg("");
      return;
    }

    const chars = clean.slice(0, 6 - index).split("");
    const next = [...digits];
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    setDigits(next);
    setErrorMsg("");

    const nextIndex = Math.min(index + chars.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    setErrorMsg("");
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = (e) => {
    e.preventDefault();
    const otpCode = digits.join("");
    if (otpCode.length === 0) {
      setErrorMsg("Please enter any sample OTP number (e.g., 123456) to open the Frontdesk Portal.");
      return;
    }
    onVerified(otpCode);
  };

  const handleFillSampleOtp = () => {
    setDigits(["1", "2", "3", "4", "5", "6"]);
    setErrorMsg("");
    inputRefs.current[5]?.focus();
  };

  const handleResend = () => {
    setSecondsLeft(45);
    setResentMsg("A new sample OTP has been sent. Enter any number to continue.");
  };

  const formattedTime = `00:${String(secondsLeft).padStart(2, "0")}`;

  return (
    <div className="bl-auth-shell is-centered">
      <div className="bl-auth-grid">
        <AuthBrandingPanel showFourCards />

        <div className="bl-auth-card">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to login"
            className="bl-auth-back-btn"
          >
            <ArrowLeft size={16} />
          </button>

          <div className="bl-auth-avatar">
            <img src={bloomLifeLogo} alt="BloomLife Hospital" />
          </div>

          <div className="bl-auth-card-head">
            <h2>Verify OTP</h2>
            <p>
              We have sent a 6-digit OTP to your registered phone number
              {userLabel ? <span style={{ display: "block", fontWeight: 600, color: "#334155", marginTop: 4 }}>{userLabel}</span> : null}
            </p>
          </div>

          <div className="bl-otp-helper">
            <span>Sample mode: enter any OTP number to open the Frontdesk Portal.</span>
            <button type="button" onClick={handleFillSampleOtp}>
              Fill 123456
            </button>
          </div>

          <form onSubmit={handleVerify} className="bl-auth-form">
            <div className="bl-otp-grid" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  aria-label={`OTP digit ${index + 1}`}
                  className={`bl-otp-input ${digit ? "is-filled" : ""}`}
                />
              ))}
            </div>

            {errorMsg && <p className="bl-otp-error">{errorMsg}</p>}
            {resentMsg && <div className="bl-auth-notice">{resentMsg}</div>}

            <div className="bl-otp-security">
              <ShieldCheck size={18} />
              <span>For your security, please do not share this OTP with anyone.</span>
            </div>

            <button type="submit" className="bl-auth-submit">
              <span>Verify &amp; Login</span>
              <LogIn size={16} />
            </button>
          </form>

          <div className="bl-otp-resend">
            <button
              type="button"
              onClick={handleResend}
              disabled={secondsLeft > 0}
              className="bl-otp-resend-btn"
            >
              <RefreshCw size={14} />
              <span>{secondsLeft > 0 ? `Resend OTP in ${formattedTime}` : "Resend OTP Now"}</span>
            </button>
          </div>

          <div className="bl-otp-issues">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              <HelpCircle size={15} />
              Facing login issues?
            </span>
            <button type="button" onClick={handleFillSampleOtp}>
              <span>Contact Admin</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
