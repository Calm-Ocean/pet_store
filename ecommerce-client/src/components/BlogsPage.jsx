import { useMemo, useState } from "react";
import { BookOpen, Clock, User, X } from "lucide-react";

export default function BlogsPage({ blogs }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeBlog, setActiveBlog] = useState(null);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    blogs.forEach((b) => b.category && set.add(b.category));
    return Array.from(set);
  }, [blogs]);

  const filteredBlogs = useMemo(
    () =>
      blogs.filter(
        (b) => selectedCategory === "All" || b.category === selectedCategory
      ),
    [blogs, selectedCategory]
  );

  return (
    <div style={{ marginTop: 24, marginBottom: 48 }}>
      <section className="hero" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <div className="hero-tag">
            <BookOpen size={14} />
            Paws Journal &amp; Care Guides
          </div>
          <h1>Expert Guides for Happy, Healthy Pets</h1>
          <p style={{ marginBottom: 0 }}>
            Practical articles from trainers and nutritionists on welcoming new
            kittens and puppies, coat health, and stress-free routines.
          </p>
        </div>
      </section>

      <div className="toolbar">
        <strong style={{ color: "#091534" }}>
          Articles ({filteredBlogs.length})
        </strong>
        <div className="filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredBlogs.length === 0 ? (
        <div className="panel empty-state">No blog articles published yet.</div>
      ) : (
        <div className="cards-grid">
          {filteredBlogs.map((blog) => (
            <article className="card" key={blog._id}>
              <div className="card-media">
                <img
                  src={
                    blog.image ||
                    "http://localhost:3000/uploads/seed/persian-cat.svg"
                  }
                  alt={blog.title}
                />
                <span className="card-badge">{blog.category}</span>
              </div>
              <div className="card-body">
                <h3 className="card-title">{blog.title}</h3>
                <p className="card-desc" style={{ WebkitLineClamp: 3 }}>
                  {blog.excerpt}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontSize: "0.8rem",
                    color: "#64748b",
                    marginTop: "auto",
                    paddingTop: 6,
                  }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <User size={13} />
                    {blog.author}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Clock size={13} />
                    {blog.readTime}
                  </span>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={() => setActiveBlog(blog)}
                >
                  Read Article
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeBlog && (
        <div className="modal-backdrop" onClick={() => setActiveBlog(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="pill active" style={{ fontSize: "0.75rem" }}>
                  {activeBlog.category}
                </span>
                <h2 style={{ marginTop: 8, color: "#091534" }}>
                  {activeBlog.title}
                </h2>
                <div style={{ fontSize: "0.84rem", color: "#64748b", marginTop: 4 }}>
                  By {activeBlog.author} • {activeBlog.readTime}
                </div>
              </div>
              <button className="icon-btn" onClick={() => setActiveBlog(null)}>
                <X size={18} />
              </button>
            </div>

            {activeBlog.image && (
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  height: 230,
                  marginBottom: 16,
                  background: "#eff6ff",
                }}
              >
                <img
                  src={activeBlog.image}
                  alt={activeBlog.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            )}

            <div style={{ color: "#1e293b", whiteSpace: "pre-line", lineHeight: 1.7 }}>
              {activeBlog.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
