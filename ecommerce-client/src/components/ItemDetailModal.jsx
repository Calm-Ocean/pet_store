import { Heart, ShoppingCart, X } from "lucide-react";

export default function ItemDetailModal({
  selected,
  isWishlisted,
  onClose,
  onAddToCart,
  onToggleWishlist,
}) {
  if (!selected) return null;
  const { item, kind } = selected;
  const title = kind === "pet" ? item.breed : item.name;

  const specs =
    kind === "pet"
      ? [
          ["Category", item.category],
          ["Color", item.color],
          ["Gender", item.gender],
          ["Age / Size", item.sizes],
          ["Temperament", item.temperament],
          ["Vaccinations", item.vaccinations],
          ["Height / Weight", `${item.height || "-"} / ${item.weight || "-"}`],
          ["Recommended Food", item.food],
        ]
      : [
          ["Category", item.category],
          ["Pack / Size", item.sizes],
          ["Key Feature", item.Feature],
          ["Benefits", item.Benefits],
          [
            "Shipping",
            item.shippingCharges ? `₹${item.shippingCharges}` : "Free Shipping",
          ],
          ["Offer", item.offers],
        ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="pill active" style={{ fontSize: "0.75rem" }}>
              {item.category || kind}
            </span>
            <h2 style={{ marginTop: 8, color: "#091534" }}>{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            borderRadius: 16,
            overflow: "hidden",
            height: 260,
            marginBottom: 16,
            background: "#eff6ff",
          }}
        >
          <img
            src={item.image}
            alt={title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>

        <p style={{ color: "#334155", marginBottom: 12 }}>{item.description}</p>

        {kind === "pet" && item.funfact && (
          <div
            style={{
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: 12,
              padding: "10px 14px",
              marginBottom: 12,
              color: "#1e3a8a",
              fontSize: "0.9rem",
            }}
          >
            <strong>Fun Fact:</strong> {item.funfact}
          </div>
        )}

        <div className="specs-grid">
          {specs
            .filter(([, val]) => Boolean(val))
            .map(([label, value]) => (
              <div className="spec-box" key={label}>
                <small>{label}</small>
                <span>{value}</span>
              </div>
            ))}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginTop: 18,
            flexWrap: "wrap",
          }}
        >
          <div className="price-row" style={{ marginTop: 0 }}>
            <span className="price-now" style={{ fontSize: "1.45rem" }}>
              ₹{Number(item.price || 0).toLocaleString("en-IN")}
            </span>
            {Number(item.originalPrice || 0) > Number(item.price || 0) && (
              <span className="price-old">
                ₹{Number(item.originalPrice).toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className={`btn ${isWishlisted ? "btn-primary" : "btn-secondary"}`}
              onClick={() => onToggleWishlist(item, kind)}
            >
              <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
              {isWishlisted ? "Wishlisted" : "Wishlist"}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                onAddToCart(item, kind);
                onClose();
              }}
            >
              <ShoppingCart size={16} />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
