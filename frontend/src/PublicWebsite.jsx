import { useEffect, useState } from "react";
import "./PublicWebsite.css";
import AIChat from "./AIChat";

const API = "http://127.0.0.1:8000";

export default function PublicWebsite() {
  const [showAI, setShowAI] = useState(false);
  const [festivals, setFestivals] = useState([]);
  const [loadingFestivals, setLoadingFestivals] = useState(true);
  const [festivalError, setFestivalError] = useState("");

  useEffect(() => {
    async function loadFestivals() {
      try {
        const response = await fetch(`${API}/festivals/public`);

        if (!response.ok) {
          throw new Error("Unable to load festivals");
        }

        const data = await response.json();
        setFestivals(data);
      } catch (error) {
        setFestivalError("Festival details are temporarily unavailable.");
      } finally {
        setLoadingFestivals(false);
      }
    }

    loadFestivals();
  }, []);

  return (
    <div className="public-site">

      <header className="public-header">
        <div className="public-logo">
          🛕 KOTTAIVASAL
          <span>KARUPPASAMY TEMPLE</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#festivals">Festivals</a>
          <a href="#contact">Contact</a>
        </nav>

        <a href="#donate" className="donate-btn">
          Donate ❤️
        </a>
      </header>

      <section className="public-hero" id="home">
        <div className="hero-content">
          <p className="hero-label">🙏 WELCOME TO OUR TEMPLE</p>

          <h1>
            KOTTAIVASAL
            <span>KARUPPASAMY TEMPLE</span>
          </h1>

          <p>
            Devotion, Faith and Divine Blessings.
            <br />
            அனைவருக்கும் இறைவனின் அருள் கிடைக்கட்டும்.
          </p>

          <a href="#about" className="hero-btn">
            Explore Temple →
          </a>
        </div>
      </section>

      <section className="public-about" id="about">
        <p className="section-label">OUR TEMPLE</p>
        <h2>About Kottaivasal Temple</h2>

        <p>
          Welcome to Kottaivasal Karuppasamy Temple.
          This website provides temple information,
          announcements and digital services for devotees.
        </p>

        <p>
          கொட்டைவாசல் கருப்பசாமி திருக்கோவிலுக்கு
          உங்களை அன்புடன் வரவேற்கிறோம்.
        </p>
      </section>

      <section className="public-services" id="services">
        <p className="section-label">TEMPLE SERVICES</p>
        <h2>Our Services</h2>

        <div className="service-grid">
          <div className="service-card">
            <span>🙏</span>
            <h3>Temple Information</h3>
            <p>Temple details and announcements.</p>
          </div>

          <div className="service-card">
            <span>🎉</span>
            <h3>Festivals</h3>
            <p>Festival announcements and updates.</p>
          </div>

          <div className="service-card">
            <span>❤️</span>
            <h3>Donations</h3>
            <p>Support temple activities and services.</p>
          </div>

          <div className="service-card">
            <span>🤖</span>
            <h3>AI Assistant</h3>
            <p>Ask temple-related questions in Tamil or English.</p>
          </div>
        </div>
      </section>

      {/* LIVE FESTIVAL SECTION */}
      <section className="public-festivals" id="festivals">
        <p className="section-label">TEMPLE CELEBRATIONS</p>
        <h2>Temple Festivals</h2>
        <p>திருக்கோவில் திருவிழாக்கள்</p>

        {loadingFestivals && (
          <p>Loading festivals...</p>
        )}

        {festivalError && (
          <p>{festivalError}</p>
        )}

        {!loadingFestivals && !festivalError && festivals.length === 0 && (
          <p>No festivals announced currently.</p>
        )}

        <div className="festival-grid">
          {festivals.map((festival) => (
            <div className="festival-card" key={festival.id}>
              <span className="festival-icon">🎉</span>

              <h3>{festival.festival_name}</h3>

              {festival.festival_name_tamil && (
                <h4>{festival.festival_name_tamil}</h4>
              )}

              <p>
                📅{" "}
                {new Date(
                  festival.festival_date + "T00:00:00"
                ).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>

              {festival.location && (
                <p>📍 {festival.location}</p>
              )}

              {festival.description && (
                <p>{festival.description}</p>
              )}

              <span className="festival-status">
                {festival.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="public-donate" id="donate">
        <h2>Support Our Temple</h2>

        <p>Your contribution helps support temple activities.</p>

        <p>
          நன்கொடை வழங்க கோவில் நிர்வாகத்தைத் தொடர்பு கொள்ளவும்.
        </p>

        <p className="donate-note">
          Online payment facility will be enabled after
          official temple approval and payment integration.
        </p>
      </section>

      <section className="public-contact" id="contact">
        <h2>Contact Temple Administration</h2>

        <p>
          For verified temple timings, festival dates
          and donation information, please contact
          the temple administration.
        </p>
      </section>

      <footer className="public-footer">
        <h3>🛕 Kottaivasal Karuppasamy Temple</h3>
        <p>© 2026 All Rights Reserved</p>
      </footer>

      <button
        className="public-ai-button"
        onClick={() => setShowAI(!showAI)}
      >
        🤖 Ask AI
      </button>

      {showAI && (
        <div className="public-ai-panel">
          <button
            className="close-ai"
            onClick={() => setShowAI(false)}
          >
            ✕
          </button>
          <AIChat />
        </div>
      )}

    </div>
  );
}