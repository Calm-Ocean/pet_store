import { Eye, Heart, ShoppingCart } from "lucide-react";

export default function ListingCard({
  item,
  kind,
  isWishlisted,
  onSelect,
  onAddToCart,
  onToggleWishlist,
}) {
  const title = kind === "pet" ? item.breed : item.name;
  const price = Number(item.price || 0);
  const originalPrice = Number(item.originalPrice || 0);

  return (
    <article className="card">
      <div className="card-media">
        <img src={item.image} alt={title} />
        <span className="card-badge">{item.category || (kind === "pet" ? "Pet" : "Supply")}</span>
        {item.discount > 0 && (
          <span className="discount-badge">{item.discount}% OFF</span>
        )}
      </div>

      <div className="card-body">
        <h3 className="card-title">{title}</h3>
        <p className="card-desc">{item.description}</p>

        <div className="price-row">
          <span className="price-now">₹{price.toLocaleString("en-IN")}</span>
          {originalPrice > price && (
            <span className="price-old">
              ₹{originalPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <div className="card-actions">
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => onAddToCart(item, kind)}
          >
            <ShoppingCart size={15} />
            Add to Cart
          </button>

          <button
            className={`icon-btn ${isWishlisted ? "liked" : ""}`}
            title="Save to wishlist"
            onClick={() => onToggleWishlist(item, kind)}
          >
            <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
          </button>

          <button
            className="icon-btn"
            title="View details"
            onClick={() => onSelect({ item, kind })}
          >
            <Eye size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
