import { HeartHandshake, Mail, MapPin, Phone, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";

export default function AboutPage({ onShopClick, onBlogsClick }) {
  const pillars = [
    {
      icon: Stethoscope,
      title: "Vet-Verified Health",
      desc: "Every companion pet comes with complete vaccination records, wellness checks, and nutrition guidance.",
    },
    {
      icon: HeartHandshake,
      title: "Ethical Care First",
      desc: "We partner exclusively with responsible, home-raised breeders and certified pet nutrition brands.",
    },
    {
      icon: ShieldCheck,
      title: "Post-Adoption Support",
      desc: "Our care specialists stay available after delivery to help with diet transitions, training, and wellness.",
    },
  ];

  return (
    <div style={{ marginTop: 24, marginBottom: 48 }}>
      <section className="hero">
        <div>
          <div className="hero-tag">
            <Sparkles size={14} />
            About Paws Store
          </div>
          <h1>Raised With Love, Backed by Veterinary Science</h1>
          <p>
            Paws Store connects families with healthy, socialized cats and dogs
            alongside curated nutrition, orthopedic bedding, and gentle care
            essentials—all in one calm, transparent platform.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={onShopClick}>
              Browse Pets &amp; Supplies
            </button>
            <button className="btn btn-outline-light" onClick={onBlogsClick}>
              Read Pet Care Blogs
            </button>
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat-tile">
            <strong>500+</strong>
            <span>Happy Adoptions</span>
          </div>
          <div className="stat-tile">
            <strong>100%</strong>
            <span>Vaccinated Pets</span>
          </div>
          <div className="stat-tile">
            <strong>48 hr</strong>
            <span>Care Kit Dispatch</span>
          </div>
          <div className="stat-tile">
            <strong>4.9★</strong>
            <span>Parent Rating</span>
          </div>
        </div>
      </section>

      <div className="section-head">
        <h2>Our Core Commitments</h2>
        <span>What makes Paws Store different</span>
      </div>

      <div className="testimonials-grid" style={{ marginBottom: 28 }}>
        {pillars.map(({ icon: Icon, title, desc }) => (
          <div className="testimonial-card" key={title}>
            <div
              className="brand-badge"
              style={{ marginBottom: 14, width: 44, height: 44 }}
            >
              <Icon size={20} color="#fff" />
            </div>
            <h3 style={{ color: "#091534", marginBottom: 8 }}>{title}</h3>
            <p style={{ color: "#475569", fontSize: "0.92rem" }}>{desc}</p>
          </div>
        ))}
      </div>

      <section className="panel" style={{ marginTop: 0 }}>
        <div className="split-layout">
          <div>
            <h2 style={{ color: "#091534", marginBottom: 10 }}>
              Visit or Reach Our Care Desk
            </h2>
            <p style={{ color: "#475569", marginBottom: 16 }}>
              Have questions about a breed’s temperament, vaccination schedule,
              or the right nutrition formula for your pet? Reach out anytime.
            </p>
            <div className="form-grid" style={{ gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#1e3a8a" }}>
                <Mail size={18} />
                <span>mail2rohitsharmappn@gmail.com</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#1e3a8a" }}>
                <Phone size={18} />
                <span>+91 7717766954</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#1e3a8a" }}>
                <MapPin size={18} />
                <span>Mumbai &amp; Bengaluru Pet Care Hubs</span>
              </div>
            </div>
          </div>

          <div
            style={{
              background: "linear-gradient(135deg, #dbeafe, #eff6ff)",
              border: "1px solid #bfdbfe",
              borderRadius: 18,
              padding: 22,
            }}
          >
            <h3 style={{ color: "#0f2557", marginBottom: 8 }}>
              Adoption &amp; Delivery Promise
            </h3>
            <p style={{ color: "#334155", fontSize: "0.92rem", marginBottom: 10 }}>
              Every pet travels with a temperature-controlled carrier, starter
              meal pack, and digital health passport.
            </p>
            <span className="pill active" style={{ fontSize: "0.78rem" }}>
              7-Day Wellness Check Guarantee
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
