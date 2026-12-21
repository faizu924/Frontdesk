import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Languages,
  Mail,
  MapPin,
  PenLine,
  Phone,
  Printer,
  Save,
  Smartphone,
  UserRound,
} from "lucide-react";
import bloomLifeLogo from "/src/assets/logo.webp";
import "./AdmissionForm.css";

const INITIAL_FORM = {
  registrationDate: "",
  time: "",
  firstName: "",
  lastName: "",
  age: "",
  dateOfBirth: "",
  guardianName: "",
  gender: "",
  nationality: "",
  civilStatus: "",
  phone: "",
  mobPhone: "",
  email: "",
  permanentAddress: "",
  communicationAddress: "",
  billingType: "",
  emergencyName: "",
  emergencyRelationship: "",
  emergencyEmail: "",
  emergencyContactNo: "",
  referredBy: "",
  referredOther: "",
  patientSignature: "",
  authDate: "",
  uhid: "",
  consultantName: "",
  staffName: "",
  officeSignature: "",
};

const COPY = {
  en: {
    eyebrow: "BLOOMLIFE HOSPITAL · FRONT DESK",
    pageTitle: "Patient Admission Form",
    pageSubtitle: "Complete patient admission details in English or switch to Tamil",
    langButton: "தமிழ்",
    backButton: "Back to Dashboard",
    printButton: "Print",
    saveButton: "Save Form",
    savedNotice: "Admission form saved successfully.",
    sec1Title: "PATIENT DETAILS",
    regDate: "Registration Date :",
    time: "Time :",
    firstName: "First Name :",
    firstNamePh: "Enter first name",
    lastName: "Last Name :",
    lastNamePh: "Enter last name",
    age: "Age :",
    agePh: "Enter age",
    dob: "Date of Birth :",
    guardian: "Mother / Father / Spouse / Guardian Name :",
    guardianPh: "Enter name",
    sec2Title: "GENDER & NATIONALITY",
    gender: "Gender :",
    genderOptions: [
      { value: "Male", label: "Male" },
      { value: "Female", label: "Female" },
      { value: "Other", label: "Other" },
    ],
    nationality: "Nationality :",
    nationalityPh: "Enter nationality",
    passportNote: "If not an Indian passport holder, contact the front desk for additional support",
    sec3Title: "CIVIL STATUS & PHONE",
    civilStatus: "Civil Status :",
    civilOptions: [
      { value: "Single", label: "Single" },
      { value: "Married", label: "Married" },
    ],
    phone: "Phone :",
    phonePh: "Enter phone number",
    mobPhone: "Mob Phone :",
    mobPhonePh: "Enter mobile number",
    sec4Title: "CONTACT INFORMATION",
    email: "Email :",
    emailPh: "Enter email address",
    permAddress: "Permanent Address :",
    permAddressPh: "Enter permanent address",
    commAddress: "Address of communication :",
    commAddressPh: "Enter address of communication",
    sec5Title: "BILLING TYPE",
    billingOptions: [
      { value: "Insurance", label: "Insurance" },
      { value: "Corporate", label: "Corporate" },
      { value: "Self Pay", label: "Self Pay" },
      { value: "Donor-Recipient", label: "Donor-Recipient" },
    ],
    emergencyTitle: "Emergency Contact Person",
    eName: "Name :",
    eNamePh: "Enter name",
    eRel: "Relationship :",
    eRelPh: "Enter relationship",
    eEmail: "Email :",
    eEmailPh: "Enter email",
    eContact: "Contact No. :",
    eContactPh: "Enter mobile number",
    sec6Title: "REFERRED BY (How did you know of BloomLife)",
    referralOptions: [
      { value: "Word of Mouth", label: "Word of Mouth" },
      { value: "Referred by Friend / Family", label: "Referred by Friend / Family" },
      { value: "Referred by Doctor", label: "Referred by Doctor" },
      { value: "Social Media", label: "Social Media" },
      { value: "Website / Google Search", label: "Website / Google Search" },
      { value: "Other", label: "Other (Specify)" },
    ],
    otherPh: "Please specify",
    sec7Title: "AUTHORIZATION FOR INVESTIGATIONS, PROCEDURE, TREATMENT AND PAYMENT",
    authText:
      "I/we have signed the above on my / our own free will after fully understanding the contents and the explanations given to me / us by the hospital authorities (including the doctors).",
    patientSig: "Patient / Attender Signature",
    authDate: "Date :",
    officeUse: "FOR OFFICE USE ONLY",
    uhid: "UHID :",
    uhidPh: "Enter UHID",
    consultant: "Consultant Name :",
    consultantPh: "Enter name",
    staff: "Staff Name :",
    staffPh: "Enter name",
    officeSig: "Signature :",
  },
  ta: {
    eyebrow: "BLOOMLIFE HOSPITAL · முன் மேசை",
    pageTitle: "நோயாளர் சேர்க்கைப் படிவம்",
    pageSubtitle: "நோயாளியின் சேர்க்கை விவரங்களை தமிழில் நிரப்பவும்",
    langButton: "English",
    backButton: "முகப்புப் பக்கத்திற்குத் திரும்பு",
    printButton: "அச்சிடு",
    saveButton: "சேமிக்கவும்",
    savedNotice: "சேர்க்கை படிவம் வெற்றிகரமாக சேமிக்கப்பட்டது.",
    sec1Title: "நோயாளி விவரம்",
    regDate: "பதிவு தேதி :",
    time: "நேரம் :",
    firstName: "முதல் பெயர் :",
    firstNamePh: "முதல் பெயரை உள்ளிடவும்",
    lastName: "கடைசி பெயர் :",
    lastNamePh: "கடைசி பெயரை உள்ளிடவும்",
    age: "வயது :",
    agePh: "வயதை உள்ளிடவும்",
    dob: "பிறந்த தேதி :",
    guardian: "தாய் / தந்தை / கணவன் / மனைவி / பாதுகாவலர் பெயர் :",
    guardianPh: "பெயரை உள்ளிடவும்",
    sec2Title: "பாலினம் மற்றும் தேசியம்",
    gender: "பாலினம் :",
    genderOptions: [
      { value: "Male", label: "ஆண்" },
      { value: "Female", label: "பெண்" },
      { value: "Other", label: "மற்றவை" },
    ],
    nationality: "தேசியம் :",
    nationalityPh: "தேசியத்தை உள்ளிடவும்",
    passportNote: "இந்திய பாஸ்போர்ட் இல்லையெனில், கூடுதல் உதவிக்கு முன் மேசையை தொடர்பு கொள்ளவும்",
    sec3Title: "திருமண நிலை மற்றும் தொலைபேசி",
    civilStatus: "திருமண நிலை :",
    civilOptions: [
      { value: "Single", label: "திருமணமாகாதவர்" },
      { value: "Married", label: "திருமணமானவர்" },
    ],
    phone: "தொலைபேசி :",
    phonePh: "தொலைபேசி எண்ணை உள்ளிடவும்",
    mobPhone: "மொபைல் எண் :",
    mobPhonePh: "மொபைல் எண்ணை உள்ளிடவும்",
    sec4Title: "தொடர்பு விவரங்கள்",
    email: "மின்னஞ்சல் :",
    emailPh: "மின்னஞ்சலை உள்ளிடவும்",
    permAddress: "நிரந்தர முகவரி :",
    permAddressPh: "நிரந்தர முகவரியை உள்ளிடவும்",
    commAddress: "தொடர்பு முகவரி :",
    commAddressPh: "தொடர்பு முகவரியை உள்ளிடவும்",
    sec5Title: "கட்டணம் வகை",
    billingOptions: [
      { value: "Insurance", label: "காப்பீடு" },
      { value: "Corporate", label: "நிறுவனம்" },
      { value: "Self Pay", label: "சுய கட்டணம்" },
      { value: "Donor-Recipient", label: "தானம் பெறுவோர்" },
    ],
    emergencyTitle: "அவசர தொடர்பு நபர்",
    eName: "பெயர் :",
    eNamePh: "பெயரை உள்ளிடவும்",
    eRel: "உறவு :",
    eRelPh: "உறவை உள்ளிடவும்",
    eEmail: "மின்னஞ்சல் :",
    eEmailPh: "மின்னஞ்சலை உள்ளிடவும்",
    eContact: "தொடர்பு எண் :",
    eContactPh: "தொடர்பு எண்ணை உள்ளிடவும்",
    sec6Title: "அறிமுகம் செய்தவர் (உங்களை BloomLife பற்றி எப்படி தெரிந்தது?)",
    referralOptions: [
      { value: "Word of Mouth", label: "வார்த்தை மூலம்" },
      { value: "Referred by Friend / Family", label: "நண்பர் / குடும்பத்தினர் மூலம்" },
      { value: "Referred by Doctor", label: "மருத்துவர் மூலம்" },
      { value: "Social Media", label: "சமூக ஊடகம்" },
      { value: "Website / Google Search", label: "வலைதளம் / Google தேடல்" },
      { value: "Other", label: "மற்றவை (குறிப்பிடவும்)" },
    ],
    otherPh: "குறிப்பிடவும்",
    sec7Title: "விசாரணை, செயல்முறை, சிகிச்சை மற்றும் கட்டணத்திற்கான அதிகாரம்",
    authText:
      "மேலே உள்ள தகவல்களை நான் / நாங்கள் முழுமையாக புரிந்துகொண்டு, மருத்துவ அதிகாரிகள் (மருத்துவர் உட்பட) வழங்கிய விளக்கங்களின் அடிப்படையில், என் / எங்கள் சுய விருப்பப்படி கையொப்பமிடுகிறோம்.",
    patientSig: "நோயாளி / வருகையாளர் கையொப்பம்",
    authDate: "தேதி :",
    officeUse: "அலுவலக பயன்பாட்டிற்கு மட்டும்",
    uhid: "UHID எண் :",
    uhidPh: "எண்ணை உள்ளிடவும்",
    consultant: "மருத்துவரின் பெயர் :",
    consultantPh: "பெயரை உள்ளிடவும்",
    staff: "பணியாளர் பெயர் :",
    staffPh: "பெயரை உள்ளிடவும்",
    officeSig: "கையொப்பம் :",
  },
};

export default function AdmissionForm({ onBack }) {
  const [lang, setLang] = useState("en");
  const [form, setForm] = useState(INITIAL_FORM);
  const [savedNotice, setSavedNotice] = useState("");

  const t = COPY[lang];

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (savedNotice) setSavedNotice("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSavedNotice(t.savedNotice);
  };

  return (
    <main className="bl-admission-page" lang={lang}>
      <form className="bl-admission-sheet-form" onSubmit={handleSubmit}>
        <header className="bl-admission-topbar">
          <div className="bl-admission-topbar-left">
            <span className="bl-admission-eyebrow">{t.eyebrow}</span>
            <h1>{t.pageTitle}</h1>
            <p>{t.pageSubtitle}</p>
          </div>

          <div className="bl-admission-top-actions">
            <button
              type="button"
              className={`bl-adm-tamil-btn ${lang === "ta" ? "is-tamil-active" : ""}`}
              aria-label={lang === "en" ? "View admission form in Tamil" : "Switch admission form to English"}
              aria-pressed={lang === "ta"}
              onClick={() => {
                setLang((prev) => (prev === "en" ? "ta" : "en"));
                setSavedNotice("");
              }}
            >
              <Languages size={15} />
              <span>{t.langButton}</span>
            </button>

            <button type="button" className="bl-adm-back-btn" onClick={onBack}>
              <ArrowLeft size={15} />
              <span>{t.backButton}</span>
            </button>

            <button type="button" className="bl-adm-print-btn" onClick={() => window.print()}>
              <Printer size={15} />
              <span>{t.printButton}</span>
            </button>

            <button type="submit" className="bl-adm-save-btn">
              <Save size={15} />
              <span>{t.saveButton}</span>
            </button>
          </div>
        </header>

        {savedNotice && (
          <div className="bl-adm-alert is-success">
            <CheckCircle2 size={16} />
            <span>{savedNotice}</span>
          </div>
        )}

        <div className="bl-adm-sheet">
          <div className="bl-adm-sheet-header">
            <img src={bloomLifeLogo} alt="BloomLife Hospital" className="bl-adm-logo" />
            <h2>{lang === "ta" ? "நோயாளர் சேர்க்கைப் படிவம்" : "Patient Admission Form"}</h2>
          </div>

          <div className="bl-adm-top-grid">
            {/* Section 1: Patient Details */}
            <section className="bl-adm-box bl-adm-sec1">
              <div className="bl-adm-box-title">
                <span className="bl-adm-num">1</span>
                <h3>{t.sec1Title}</h3>
              </div>

              <div className="bl-adm-inline-two">
                <label className="bl-adm-field-inline">
                  <span>{t.regDate}</span>
                  <input
                    type="date"
                    value={form.registrationDate}
                    onChange={(e) => updateField("registrationDate", e.target.value)}
                  />
                </label>

                <label className="bl-adm-field-inline">
                  <span>{t.time}</span>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => updateField("time", e.target.value)}
                  />
                </label>
              </div>

              <div className="bl-adm-grid-two">
                <label className="bl-adm-field">
                  <span>{t.firstName}</span>
                  <input
                    type="text"
                    placeholder={t.firstNamePh}
                    value={form.firstName}
                    onChange={(e) => updateField("firstName", e.target.value)}
                  />
                </label>

                <label className="bl-adm-field">
                  <span>{t.lastName}</span>
                  <input
                    type="text"
                    placeholder={t.lastNamePh}
                    value={form.lastName}
                    onChange={(e) => updateField("lastName", e.target.value)}
                  />
                </label>

                <label className="bl-adm-field">
                  <span>{t.age}</span>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    placeholder={t.agePh}
                    value={form.age}
                    onChange={(e) => updateField("age", e.target.value)}
                  />
                </label>

                <label className="bl-adm-field">
                  <span>{t.dob}</span>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => updateField("dateOfBirth", e.target.value)}
                  />
                </label>
              </div>

              <label className="bl-adm-field">
                <span>{t.guardian}</span>
                <input
                  type="text"
                  placeholder={t.guardianPh}
                  value={form.guardianName}
                  onChange={(e) => updateField("guardianName", e.target.value)}
                />
              </label>
            </section>

            {/* Right column: Section 2 + Section 3 */}
            <div className="bl-adm-right-col">
              <section className="bl-adm-box">
                <div className="bl-adm-box-title">
                  <span className="bl-adm-num">2</span>
                  <h3>{t.sec2Title}</h3>
                </div>

                <div className="bl-adm-field">
                  <span>{t.gender}</span>
                  <div className="bl-adm-checks">
                    {t.genderOptions.map((opt) => (
                      <label key={opt.value} className="bl-adm-check">
                        <input
                          type="radio"
                          name="gender"
                          checked={form.gender === opt.value}
                          onChange={() => updateField("gender", opt.value)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="bl-adm-field">
                  <span>{t.nationality}</span>
                  <input
                    type="text"
                    placeholder={t.nationalityPh}
                    value={form.nationality}
                    onChange={(e) => updateField("nationality", e.target.value)}
                  />
                </label>

                <p className="bl-adm-note">{t.passportNote}</p>
              </section>

              <section className="bl-adm-box">
                <div className="bl-adm-box-title">
                  <span className="bl-adm-num">3</span>
                  <h3>{t.sec3Title}</h3>
                </div>

                <div className="bl-adm-civil-row">
                  <span className="bl-adm-label">{t.civilStatus}</span>
                  <div className="bl-adm-checks">
                    {t.civilOptions.map((opt) => (
                      <label key={opt.value} className="bl-adm-check">
                        <input
                          type="radio"
                          name="civilStatus"
                          checked={form.civilStatus === opt.value}
                          onChange={() => updateField("civilStatus", opt.value)}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="bl-adm-field">
                  <span>{t.phone}</span>
                  <div className="bl-adm-input-icon">
                    <Phone size={14} />
                    <input
                      type="tel"
                      placeholder={t.phonePh}
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                  </div>
                </label>

                <label className="bl-adm-field">
                  <span>{t.mobPhone}</span>
                  <div className="bl-adm-input-icon">
                    <Smartphone size={14} />
                    <input
                      type="tel"
                      placeholder={t.mobPhonePh}
                      value={form.mobPhone}
                      onChange={(e) => updateField("mobPhone", e.target.value)}
                    />
                  </div>
                </label>
              </section>
            </div>
          </div>

          {/* Section 4: Contact Information */}
          <section className="bl-adm-box">
            <div className="bl-adm-box-title">
              <span className="bl-adm-num">4</span>
              <h3>{t.sec4Title}</h3>
            </div>

            <div className="bl-adm-contact-rows">
              <label className="bl-adm-row-field">
                <span>{t.email}</span>
                <div className="bl-adm-input-icon">
                  <Mail size={14} />
                  <input
                    type="email"
                    placeholder={t.emailPh}
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                  />
                </div>
              </label>

              <label className="bl-adm-row-field">
                <span>{t.permAddress}</span>
                <div className="bl-adm-input-icon">
                  <MapPin size={14} />
                  <input
                    type="text"
                    placeholder={t.permAddressPh}
                    value={form.permanentAddress}
                    onChange={(e) => updateField("permanentAddress", e.target.value)}
                  />
                </div>
              </label>

              <label className="bl-adm-row-field">
                <span>{t.commAddress}</span>
                <div className="bl-adm-input-icon">
                  <MapPin size={14} />
                  <input
                    type="text"
                    placeholder={t.commAddressPh}
                    value={form.communicationAddress}
                    onChange={(e) => updateField("communicationAddress", e.target.value)}
                  />
                </div>
              </label>
            </div>
          </section>

          {/* Section 5: Billing Type & Emergency Contact */}
          <section className="bl-adm-box bl-adm-sec5">
            <div className="bl-adm-billing-col">
              <div className="bl-adm-box-title">
                <span className="bl-adm-num">5</span>
                <h3>{t.sec5Title}</h3>
              </div>

              <div className="bl-adm-billing-grid">
                {t.billingOptions.map((opt) => (
                  <label key={opt.value} className="bl-adm-check">
                    <input
                      type="radio"
                      name="billingType"
                      checked={form.billingType === opt.value}
                      onChange={() => updateField("billingType", opt.value)}
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bl-adm-emergency-col">
              <h4 className="bl-adm-subtitle">{t.emergencyTitle}</h4>
              <div className="bl-adm-emergency-grid">
                <label className="bl-adm-row-field is-compact">
                  <span>{t.eName}</span>
                  <div className="bl-adm-input-icon">
                    <UserRound size={14} />
                    <input
                      type="text"
                      placeholder={t.eNamePh}
                      value={form.emergencyName}
                      onChange={(e) => updateField("emergencyName", e.target.value)}
                    />
                  </div>
                </label>

                <label className="bl-adm-row-field is-compact">
                  <span>{t.eRel}</span>
                  <input
                    type="text"
                    placeholder={t.eRelPh}
                    value={form.emergencyRelationship}
                    onChange={(e) => updateField("emergencyRelationship", e.target.value)}
                  />
                </label>

                <label className="bl-adm-row-field is-compact">
                  <span>{t.eEmail}</span>
                  <div className="bl-adm-input-icon">
                    <Mail size={14} />
                    <input
                      type="email"
                      placeholder={t.eEmailPh}
                      value={form.emergencyEmail}
                      onChange={(e) => updateField("emergencyEmail", e.target.value)}
                    />
                  </div>
                </label>

                <label className="bl-adm-row-field is-compact">
                  <span>{t.eContact}</span>
                  <div className="bl-adm-input-icon">
                    <Phone size={14} />
                    <input
                      type="tel"
                      placeholder={t.eContactPh}
                      value={form.emergencyContactNo}
                      onChange={(e) => updateField("emergencyContactNo", e.target.value)}
                    />
                  </div>
                </label>
              </div>
            </div>
          </section>

          {/* Section 6: Referred By */}
          <section className="bl-adm-box">
            <div className="bl-adm-box-title">
              <span className="bl-adm-num">6</span>
              <h3>{t.sec6Title}</h3>
            </div>

            <div className="bl-adm-referral-row">
              {t.referralOptions.map((opt) => (
                <label key={opt.value} className="bl-adm-check">
                  <input
                    type="radio"
                    name="referredBy"
                    checked={form.referredBy === opt.value}
                    onChange={() => updateField("referredBy", opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
              <input
                type="text"
                className="bl-adm-other-input"
                placeholder={t.otherPh}
                value={form.referredOther}
                onChange={(e) => updateField("referredOther", e.target.value)}
                disabled={form.referredBy !== "Other"}
              />
            </div>
          </section>

          {/* Section 7: Authorization */}
          <section className="bl-adm-box bl-adm-sec7">
            <div className="bl-adm-auth-copy">
              <div className="bl-adm-box-title">
                <span className="bl-adm-num">7</span>
                <h3>{t.sec7Title}</h3>
              </div>
              <p>{t.authText}</p>
            </div>

            <div className="bl-adm-auth-sign">
              <label className="bl-adm-sig-box">
                <div className="bl-adm-sig-label">
                  <PenLine size={14} />
                  <span>{t.patientSig}</span>
                </div>
                <input
                  type="text"
                  value={form.patientSignature}
                  onChange={(e) => updateField("patientSignature", e.target.value)}
                />
              </label>

              <label className="bl-adm-field-inline">
                <span>{t.authDate}</span>
                <input
                  type="date"
                  value={form.authDate}
                  onChange={(e) => updateField("authDate", e.target.value)}
                />
              </label>
            </div>
          </section>

          {/* For Office Use Only */}
          <section className="bl-adm-office">
            <div className="bl-adm-office-bar">{t.officeUse}</div>
            <div className="bl-adm-office-grid">
              <label className="bl-adm-row-field is-compact">
                <span>{t.uhid}</span>
                <input
                  type="text"
                  placeholder={t.uhidPh}
                  value={form.uhid}
                  onChange={(e) => updateField("uhid", e.target.value)}
                />
              </label>

              <label className="bl-adm-row-field is-compact">
                <span>{t.consultant}</span>
                <input
                  type="text"
                  placeholder={t.consultantPh}
                  value={form.consultantName}
                  onChange={(e) => updateField("consultantName", e.target.value)}
                />
              </label>

              <label className="bl-adm-row-field is-compact">
                <span>{t.staff}</span>
                <input
                  type="text"
                  placeholder={t.staffPh}
                  value={form.staffName}
                  onChange={(e) => updateField("staffName", e.target.value)}
                />
              </label>

              <label className="bl-adm-row-field is-compact">
                <span>{t.officeSig}</span>
                <div className="bl-adm-input-icon">
                  <PenLine size={14} />
                  <input
                    type="text"
                    value={form.officeSignature}
                    onChange={(e) => updateField("officeSignature", e.target.value)}
                  />
                </div>
              </label>
            </div>
          </section>

          <footer className="bl-adm-footer">
            <span>
              <MapPin size={13} />
              No.32, Taramani Link Road, Velachery, Chennai, Tamil Nadu 600 042
            </span>
            <span>
              <Phone size={13} />
              Call +91 72999 11107 / 044 4000 0009
            </span>
            <span>
              <Mail size={13} />
              info@bloomhealthcare.in
            </span>
          </footer>
        </div>
      </form>
    </main>
  );
}
