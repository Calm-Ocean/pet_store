import {
  BookOpen,
  Heart,
  Info,
  LogIn,
  LogOut,
  Package,
  PawPrint,
  ShieldCheck,
  ShoppingCart,
  Store,
} from "lucide-react";

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  wishlistCount,
  user,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => setActiveTab("home")}>
          <span className="brand-badge">
            <PawPrint size={20} color="#fff" />
          </span>
          <span>Paws Store</span>
        </button>

        <nav className="nav-links">
          <button
            className={`nav-btn ${activeTab === "home" ? "active" : ""}`}
            onClick={() => setActiveTab("home")}
          >
            <Store size={16} />
            Shop
          </button>

          <button
            className={`nav-btn ${activeTab === "about" ? "active" : ""}`}
            onClick={() => setActiveTab("about")}
          >
            <Info size={16} />
            About Us
          </button>

          <button
            className={`nav-btn ${activeTab === "blogs" ? "active" : ""}`}
            onClick={() => setActiveTab("blogs")}
          >
            <BookOpen size={16} />
            Blogs
          </button>

          <button
            className={`nav-btn ${activeTab === "wishlist" ? "active" : ""}`}
            onClick={() => setActiveTab("wishlist")}
          >
            <Heart size={16} />
            Wishlist
            {wishlistCount > 0 && (
              <span className="badge-count">{wishlistCount}</span>
            )}
          </button>

          <button
            className={`nav-btn ${activeTab === "cart" ? "active" : ""}`}
            onClick={() => setActiveTab("cart")}
          >
            <ShoppingCart size={16} />
            Cart
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </button>

          {user && (
            <button
              className={`nav-btn ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <Package size={16} />
              Orders
            </button>
          )}

          {user?.role === "admin" && (
            <button
              className={`nav-btn ${activeTab === "admin" ? "active" : ""}`}
              onClick={() => setActiveTab("admin")}
            >
              <ShieldCheck size={16} />
              Admin
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span style={{ fontSize: "0.86rem", color: "#bae6fd" }}>
                Hi, <strong>{user.name}</strong>
              </span>
              <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={onOpenAuth}>
              <LogIn size={15} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
