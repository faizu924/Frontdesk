import React from "react";
import { HeartHandshake, Headphones, ShieldCheck, Users } from "lucide-react";
import bloomLifeLogo from "../assets/logo.webp";
import heroImage from "../assets/hero.png";

export default function AuthBrandingPanel({ showFourCards = false }) {
  const cards = [
    {
      icon: Users,
      tone: "mint",
      title: "Patient First",
      desc: showFourCards ? "Care that puts you first." : "Personalized care for every patient.",
    },
    {
      icon: ShieldCheck,
      tone: "pink",
      title: "Safe & Secure",
      desc: "Your health information is always protected.",
    },
    {
      icon: HeartHandshake,
      tone: "mint",
      title: "Better Health",
      desc: "Advanced technology for better outcomes.",
    },
  ];

  if (showFourCards) {
    cards.push({
      icon: Headphones,
      tone: "mint",
      title: "24/7 Support",
      desc: "We are always here to help you anytime.",
    });
  }

  return (
    <div className="bl-auth-brand">
      <div className="bl-auth-brand-top">
        <img src={bloomLifeLogo} alt="BloomLife Hospital" className="bl-auth-brand-logo" />
        <span className="bl-auth-portal-label">Frontdesk Portal</span>
      </div>

      <h1>
        Compassionate Care,
        <br />
        Better <span className="bl-text-pink">Outcomes.</span>
      </h1>

      <p>
        Bloom Life Hospital is dedicated to providing world-class healthcare with compassion,
        innovation and trust.
      </p>

      <div className="bl-auth-hero-wrap">
        <img src={heroImage} alt="BloomLife Hospital Frontdesk" className="bl-auth-hero-img" />
        <div className="bl-auth-hero-badge">
          <img src={bloomLifeLogo} alt="BloomLife Hospital" />
        </div>
      </div>

      <div className={`bl-auth-feature-grid ${showFourCards ? "is-four" : "is-three"}`}>
        {cards.map(({ icon: Icon, tone, title, desc }) => (
          <div key={title} className="bl-auth-feature-card">
            <div className={`bl-auth-feature-icon ${tone === "pink" ? "is-pink" : ""}`}>
              <Icon size={16} />
            </div>
            <strong>{title}</strong>
            <span>{desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
