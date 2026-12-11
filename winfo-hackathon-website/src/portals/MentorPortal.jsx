import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import "./MentorPortal.css";

const infoCards = [
  {
    icon: "/assets/resources/icon-team.png",
    title: "Mentor Shifts",
    subtitle: "Google Sheets",
    desc: "View in Google Sheets →",
    link: "https://docs.google.com/spreadsheets/d/1hYPQo-S6-sDik23YJb91iHkLpcGwUVqPC6D5qcxwZAw/edit?gid=0#gid=0",
  },
  {
    icon: "/assets/resources/icon-code.png",
    title: "Mentor Info Packet",
    subtitle: "PDF",
    desc: "View PDF →",
    link: "https://drive.google.com/file/d/1jKIEHs4lQsUFZw7AWdpL8jC4i51l3xmB/view?usp=drivesdk",
  },
   {
    icon: "/assets/resources/icon-laptop.png",
    title: "Track Rubrics",
    subtitle: "Google Doc",
    desc: "View in Google Docs →",
    link: "https://tinyurl.com/WINFOTrackRubrics",
  },
];

const devLinks = [
  { label: "Schedule", url: "/#schedule" },
  { label: "Track Descriptions", url: "/#prize-tracks" },
  { label: "HUB & Campus Map", action: "map" },
];

function MentorCard({ icon, title, subtitle, desc, link }) {
  return (
    <div className="mentor-card">
      <div className="mentor-card__icon">
        <img src={icon} alt="" />
      </div>
      <div className="mentor-card__body">
        <h5 className="mentor-card__title">{title}</h5>
        <p className="mentor-card__subtitle">{subtitle}</p>
        <a href={link} className="mentor-card__desc" target="_blank" rel="noopener noreferrer">
          {desc}
        </a>
      </div>
    </div>
  );
}

function MentorTiles({ items, onMap }) {
  return (
    <div className="mentor-tiles">
      {items.map((item) =>
        item.action === "map" ? (
          <button type="button" className="mentor-tile" key={item.label} onClick={onMap}>
            {item.label}
          </button>
        ) : item.url.startsWith("/") ? (
          <Link className="mentor-tile" key={item.label} to={item.url}>
            {item.label}
          </Link>
        ) : (
        <a
          className="mentor-tile"
          key={item.label}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {item.label}
        </a>
        )
      )}
    </div>
  );
}

export default function MentorPortal() {
  const bearRef = useRef(null);
  const bearTriggered = useRef(false);
  const [bearWalking, setBearWalking] = useState(false);
  const [showMap, setShowMap] = useState(false);
  useEffect(() => {
    if (!showMap) return;
    const onKey = (e) => e.key === "Escape" && setShowMap(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showMap]);
  useEffect(() => {
    const el = bearRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !bearTriggered.current) {
            bearTriggered.current = true;
            setBearWalking(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mentor-portal">
      <section
        className="mentor-portal__top"
      >
        <img
          ref={bearRef}
          src="/assets/characters/pink-bear.png"
          alt="Bear hiking across the mountain"
          className={`mentor-bear${bearWalking ? " mentor-bear--walk" : ""}`}
        />
        <div className="mentor-portal__heading">
          <div className="mentor-portal__logo">
            <img src="/assets/logo/star-element.png" alt="Winfo star icon" className="mentor-portal__star" />
            <img src="/assets/logo/winfo-logo.png" alt="Winfo logo" className="mentor-portal__wordmark" />
          </div>
          <h2>Mentor Portal</h2>
          <p>Welcome mentors!</p>
          <p>Explore our resources below.</p>
        </div>

        <div className="mentor-portal__resources">
          <h2 className="mentor-portal__title">Mentor Resources</h2>

          {infoCards.map((card) => (
            <MentorCard key={card.title} {...card} />
          ))}

          <h3 className="mentor-portal__subtitle mentor-portal__subtitle--spaced">Additional Resources</h3>
          <MentorTiles items={devLinks} onMap={() => setShowMap(true)} />
        </div>
      </section>

      {showMap && (
        <div className="mentor-map" role="dialog" aria-modal="true" aria-label="HUB and campus map" onClick={() => setShowMap(false)}>
          <div className="mentor-map__panel" onClick={(e) => e.stopPropagation()}>
            <div className="mentor-map__header">
              <h3>HUB &amp; Campus Map</h3>
              <button type="button" className="mentor-map__close" onClick={() => setShowMap(false)} aria-label="Close map">×</button>
            </div>
            <div className="mentor-map__body">
              <img
                className="mentor-map__img"
                src="/assets/mentor-portal/campus-map.webp"
                alt="UW campus map showing the HUB, and the HUB second floor plan. The hackathon is in the North Ballroom (211A) on the 2nd floor."
              />
            </div>
          </div>
        </div>
      )}

      <section className="mentor-portal__bottom">
        <div className="boat-scene">
          <img
            src="/assets/mentor-portal/mascots-boating.webp"
            alt="Mascots on a boat"
            className="mascots-boating"
          />
          <div className="mentor-lantern" aria-hidden="true">
            <span className="mentor-lantern__glow"></span>
            <span className="mentor-lantern__core"></span>
          </div>
        </div>
        <div className="mentor-portal__footer">
          <Footer />
        </div>
      </section>
    </div>
  );
}