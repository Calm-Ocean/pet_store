import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import api from "./utils/api";
import Navbar from "./components/Navbar";
import ListingCard from "./components/ListingCard";
import ItemDetailModal from "./components/ItemDetailModal";
import AuthModal from "./components/AuthModal";
import AdminPanel from "./components/AdminPanel";
import AboutPage from "./components/AboutPage";
import BlogsPage from "./components/BlogsPage";
import PaymentModal from "./components/PaymentModal";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [pets, setPets] = useState([]);
  const [products, setProducts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const [petRes, prodRes, testiRes, blogRes] = await Promise.all([
        api.get("/pet"),
        api.get("/product"),
        api.get("/testimonial"),
        api.get("/blog"),
      ]);
      setPets(petRes.data.pets || []);
      setProducts(prodRes.data.products || []);
      setTestimonials(testiRes.data.testimonials || []);
      setBlogs(blogRes.data.blogs || []);
    } catch (err) {
      console.error("Failed to fetch catalog:", err);
    }
  }, []);

  const loadUserContext = useCallback(async () => {
    const token = localStorage.getItem("paws_token");
    if (!token) return;
    try {
      const [meRes, orderRes] = await Promise.all([
        api.get("/auth/me"),
        api.get("/orders"),
      ]);
      const u = meRes.data.user;
      setUser(u);
      setCart(
        (u.cart || []).filter((c) => c.productId || c.petId)
      );
      setWishlist(
        (u.wishlist || []).filter((w) => w.productId || w.petId)
      );
      setOrders(orderRes.data.orders || []);
    } catch {
      localStorage.removeItem("paws_token");
      setUser(null);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
    loadUserContext();
  }, [loadCatalog, loadUserContext]);

  const categories = useMemo(() => {
    const set = new Set(["All"]);
    pets.forEach((p) => p.category && set.add(p.category));
    products.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [pets, products]);

  const filteredPets = useMemo(
    () =>
      pets.filter((p) => {
        const matchCat = category === "All" || p.category === category;
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          p.breed?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q);
        return matchCat && matchSearch;
      }),
    [pets, category, search]
  );

  const filteredProducts = useMemo(
    () =>
      products.filter((p) => {
        const matchCat = category === "All" || p.category === category;
        const q = search.trim().toLowerCase();
        const matchSearch =
          !q ||
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q);
        return matchCat && matchSearch;
      }),
    [products, category, search]
  );

  const isWishlisted = (id, kind) =>
    wishlist.some((w) =>
      kind === "pet"
        ? (w.petId?._id || w.petId) === id
        : (w.productId?._id || w.productId) === id
    );

  const handleAddToCart = async (item, kind) => {
    if (!user) {
      setAuthOpen(true);
      notify("Please sign in to add items to your cart.");
      return;
    }
    try {
      const payload =
        kind === "pet"
          ? { petId: item._id, quantity: 1 }
          : { productId: item._id, quantity: 1 };
      await api.post("/profile/cart/add", payload);
      await loadUserContext();
      notify(`${kind === "pet" ? item.breed : item.name} added to cart!`);
    } catch (err) {
      notify(err.response?.data?.message || "Could not add to cart");
    }
  };

  const handleToggleWishlist = async (item, kind) => {
    if (!user) {
      setAuthOpen(true);
      notify("Please sign in to save items to your wishlist.");
      return;
    }
    try {
      const payload =
        kind === "pet" ? { petId: item._id } : { productId: item._id };
      if (isWishlisted(item._id, kind)) {
        await api.delete("/profile/wishlist/remove", { data: payload });
        notify("Removed from wishlist");
      } else {
        await api.post("/profile/wishlist/add", payload);
        notify("Saved to wishlist!");
      }
      await loadUserContext();
    } catch (err) {
      notify(err.response?.data?.message || "Wishlist update failed");
    }
  };

  const handleUpdateQty = async (entry, action) => {
    const isProduct = Boolean(entry.productId);
    const ref = entry.productId || entry.petId;
    const itemId = ref._id || ref;
    try {
      await api.put("/profile/cart/update", {
        itemId,
        action,
        ...(isProduct ? { productId: itemId } : { petId: itemId }),
      });
      await loadUserContext();
    } catch (err) {
      notify(err.response?.data?.message || "Could not update quantity");
    }
  };

  const handleRemoveCart = async (entry) => {
    const isProduct = Boolean(entry.productId);
    const ref = entry.productId || entry.petId;
    const itemId = ref._id || ref;
    try {
      await api.delete("/profile/cart/remove", {
        data: isProduct ? { productId: itemId } : { petId: itemId },
      });
      await loadUserContext();
      notify("Removed from cart");
    } catch (err) {
      notify(err.response?.data?.message || "Could not remove item");
    }
  };

  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, entry) => {
        const ref = entry.productId || entry.petId;
        return sum + Number(ref?.price || 0) * Number(entry.quantity || 1);
      }, 0),
    [cart]
  );

  const handleCheckout = (e) => {
    e.preventDefault();
    if (!cart.length) return;
    setPaymentOpen(true);
  };

  const handleConfirmPayment = async ({
    paymentMethod,
    paymentDetails,
    discountAmount,
    finalAmount,
  }) => {
    try {
      const intentRes = await api.post("/orders/payment-intent", {
        subtotal: cartTotal,
        method: paymentMethod,
      });

      const items = cart.map((entry) => ({
        ...(entry.productId
          ? { productId: entry.productId._id, name: entry.productId.name, price: entry.productId.price }
          : { petId: entry.petId._id, name: entry.petId.breed, price: entry.petId.price }),
        quantity: entry.quantity || 1,
      }));

      await api.post("/orders/add", {
        firebaseUID: user.firebaseUID,
        items,
        totalAmount: intentRes.data?.finalAmount ?? finalAmount,
        shippingAddress: address,
        clearCart: true,
        paymentMethod,
        paymentDetails,
        discountAmount: intentRes.data?.discountAmount ?? discountAmount,
      });

      await loadUserContext();
      setPaymentOpen(false);
      notify(
        paymentMethod === "cod"
          ? "Order confirmed (Cash on Delivery)!"
          : "Payment successful! Order placed."
      );
      setActiveTab("orders");
    } catch (err) {
      const msg = err.response?.data?.message || "Payment failed";
      notify(msg);
      throw new Error(msg);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("paws_token");
    setUser(null);
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setActiveTab("home");
    notify("Signed out");
  };

  return (
    <div>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cart.reduce((s, i) => s + (i.quantity || 1), 0)}
        wishlistCount={wishlist.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="container">
        {activeTab === "home" && (
          <>
            <section className="hero">
              <div>
                <div className="hero-tag">
                  <Sparkles size={14} />
                  Paws Curated Pet Sanctuary
                </div>
                <h1>
                  Find Your New Best Friend &amp; Everything They Need to Thrive
                </h1>
                <p>
                  Healthy vaccinated pets, vet-trusted nutrition, and calming
                  essentials wrapped in our signature ocean-inspired experience.
                </p>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <a href="#catalog" className="btn btn-primary">
                    Explore Catalog
                  </a>
                  {!user && (
                    <button
                      className="btn btn-outline-light"
                      onClick={() => setAuthOpen(true)}
                    >
                      Sign In / Demo Admin
                    </button>
                  )}
                </div>
              </div>

              <div className="hero-stats">
                <div className="stat-tile">
                  <strong>{pets.length}+</strong>
                  <span>Verified Breeds</span>
                </div>
                <div className="stat-tile">
                  <strong>{products.length}+</strong>
                  <span>Care Essentials</span>
                </div>
                <div className="stat-tile">
                  <strong>100%</strong>
                  <span>Vet Checked</span>
                </div>
                <div className="stat-tile">
                  <strong>24/7</strong>
                  <span>Pet Support</span>
                </div>
              </div>
            </section>

            <section id="catalog" className="toolbar">
              <div className="search-box">
                <Search size={17} color="#2563eb" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search breeds, food, accessories..."
                />
              </div>

              <div className="filter-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    className={`pill ${category === cat ? "active" : ""}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </section>

            {filteredPets.length > 0 && (
              <>
                <div className="section-head">
                  <h2>Adoptable Companions</h2>
                  <span>{filteredPets.length} available</span>
                </div>
                <div className="cards-grid">
                  {filteredPets.map((pet) => (
                    <ListingCard
                      key={pet._id}
                      item={pet}
                      kind="pet"
                      isWishlisted={isWishlisted(pet._id, "pet")}
                      onSelect={setSelected}
                      onAddToCart={handleAddToCart}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>
              </>
            )}

            {filteredProducts.length > 0 && (
              <>
                <div className="section-head">
                  <h2>Pet Food, Beds &amp; Care</h2>
                  <span>{filteredProducts.length} essentials</span>
                </div>
                <div className="cards-grid">
                  {filteredProducts.map((product) => (
                    <ListingCard
                      key={product._id}
                      item={product}
                      kind="product"
                      isWishlisted={isWishlisted(product._id, "product")}
                      onSelect={setSelected}
                      onAddToCart={handleAddToCart}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>
              </>
            )}

            {filteredPets.length === 0 && filteredProducts.length === 0 && (
              <div className="panel empty-state">
                No matching pets or supplies found. Try clearing your filters.
              </div>
            )}

            {testimonials.length > 0 && (
              <>
                <div className="section-head">
                  <h2>Happy Pet Parents</h2>
                  <span>Verified store stories</span>
                </div>
                <div className="testimonials-grid">
                  {testimonials.map((t) => (
                    <div className="testimonial-card" key={t._id}>
                      <div className="testimonial-top">
                        <img src={t.image} alt={t.name} />
                        <div>
                          <strong>{t.name}</strong>
                          <div className="stars">
                            {"★".repeat(Math.min(5, Number(t.rating) || 5))}
                          </div>
                        </div>
                      </div>
                      <p style={{ color: "#334155", fontSize: "0.92rem" }}>
                        “{t.content}”
                      </p>
                      <small style={{ color: "#64748b", display: "block", marginTop: 10 }}>
                        {t.author}
                      </small>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "wishlist" && (
          <section className="panel">
            <div className="section-head" style={{ marginTop: 0 }}>
              <h2>Your Wishlist</h2>
              <span>{wishlist.length} saved items</span>
            </div>
            {!user ? (
              <div className="empty-state">
                <p style={{ marginBottom: 12 }}>Sign in to view your saved pets and products.</p>
                <button className="btn btn-primary" onClick={() => setAuthOpen(true)}>
                  Sign In
                </button>
              </div>
            ) : wishlist.length === 0 ? (
              <div className="empty-state">Your wishlist is empty.</div>
            ) : (
              wishlist.map((entry) => {
                const kind = entry.petId ? "pet" : "product";
                const ref = entry.petId || entry.productId;
                const title = kind === "pet" ? ref.breed : ref.name;
                return (
                  <div className="list-item" key={entry._id}>
                    <img src={ref.image} alt={title} />
                    <div style={{ flex: 1 }}>
                      <strong>{title}</strong>
                      <div style={{ color: "#1d4ed8", fontWeight: 700 }}>
                        ₹{Number(ref.price).toLocaleString("en-IN")}
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleAddToCart(ref, kind)}
                    >
                      Move to Cart
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleToggleWishlist(ref, kind)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </section>
        )}

        {activeTab === "cart" && (
          <section className="panel">
            <div className="section-head" style={{ marginTop: 0 }}>
              <h2>Shopping Cart &amp; Checkout</h2>
              <span>Total: ₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>
            {!user ? (
              <div className="empty-state">
                <p style={{ marginBottom: 12 }}>Sign in to view your cart and check out.</p>
                <button className="btn btn-primary" onClick={() => setAuthOpen(true)}>
                  Sign In
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="empty-state">Your cart is empty.</div>
            ) : (
              <div className="split-layout">
                <div>
                  {cart.map((entry) => {
                    const kind = entry.petId ? "pet" : "product";
                    const ref = entry.petId || entry.productId;
                    const title = kind === "pet" ? ref.breed : ref.name;
                    return (
                      <div className="list-item" key={entry._id}>
                        <img src={ref.image} alt={title} />
                        <div style={{ flex: 1 }}>
                          <strong>{title}</strong>
                          <div style={{ color: "#1d4ed8", fontWeight: 700 }}>
                            ₹{Number(ref.price).toLocaleString("en-IN")}
                          </div>
                        </div>
                        <div className="qty-controls">
                          <button onClick={() => handleUpdateQty(entry, -1)}>
                            <Minus size={14} />
                          </button>
                          <strong>{entry.quantity}</strong>
                          <button onClick={() => handleUpdateQty(entry, 1)}>
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveCart(entry)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <form className="form-grid" onSubmit={handleCheckout}>
                  <h3 style={{ color: "#091534" }}>Shipping Address</h3>
                  <div className="field">
                    <label>Street Address</label>
                    <input
                      required
                      value={address.street}
                      onChange={(e) =>
                        setAddress({ ...address, street: e.target.value })
                      }
                      placeholder="42 Marine Drive"
                    />
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>City</label>
                      <input
                        required
                        value={address.city}
                        onChange={(e) =>
                          setAddress({ ...address, city: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>State</label>
                      <input
                        required
                        value={address.state}
                        onChange={(e) =>
                          setAddress({ ...address, state: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>ZIP / PIN Code</label>
                      <input
                        required
                        value={address.zipCode}
                        onChange={(e) =>
                          setAddress({ ...address, zipCode: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label>Country</label>
                      <input
                        required
                        value={address.country}
                        onChange={(e) =>
                          setAddress({ ...address, country: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <button className="btn btn-primary" type="submit">
                    Proceed to Payment • ₹{cartTotal.toLocaleString("en-IN")}
                  </button>
                </form>
              </div>
            )}
          </section>
        )}

        {activeTab === "orders" && (
          <section className="panel">
            <div className="section-head" style={{ marginTop: 0 }}>
              <h2>Your Orders</h2>
              <span>{orders.length} total</span>
            </div>
            {orders.length === 0 ? (
              <div className="empty-state">No orders placed yet.</div>
            ) : (
              orders.map((order) => (
                <div className="list-item" key={order._id} style={{ justifyContent: "space-between" }}>
                  <div>
                    <strong>Order #{order._id.slice(-6).toUpperCase()}</strong>
                    <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                      {order.items?.length || 0} item(s) •{" "}
                      {order.shippingAddress?.city}, {order.shippingAddress?.state}
                    </div>
                    {order.payment?.method && (
                      <div style={{ fontSize: "0.8rem", color: "#1e3a8a", marginTop: 4 }}>
                        Payment: <strong>{order.payment.method.toUpperCase()}</strong>
                        {order.payment.details ? ` (${order.payment.details})` : ""}
                        {order.payment.transactionId
                          ? ` • Txn ${order.payment.transactionId}`
                          : ""}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      {order.payment?.status && (
                        <span className="pill" style={{ fontSize: "0.72rem", padding: "4px 10px" }}>
                          {order.payment.status}
                        </span>
                      )}
                      <span className="pill active" style={{ fontSize: "0.75rem" }}>
                        {order.status}
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, color: "#1d4ed8", marginTop: 4 }}>
                      ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>
        )}

        {activeTab === "about" && (
          <AboutPage
            onShopClick={() => setActiveTab("home")}
            onBlogsClick={() => setActiveTab("blogs")}
          />
        )}

        {activeTab === "blogs" && <BlogsPage blogs={blogs} />}

        {activeTab === "admin" && user?.role === "admin" && (
          <AdminPanel
            pets={pets}
            products={products}
            testimonials={testimonials}
            blogs={blogs}
            onRefresh={loadCatalog}
            notify={notify}
          />
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Paws Pet Store • MERN Stack Edition</span>
          <span>Local MongoDB + Express + React</span>
        </div>
      </footer>

      <ItemDetailModal
        selected={selected}
        isWishlisted={
          selected ? isWishlisted(selected.item._id, selected.kind) : false
        }
        onClose={() => setSelected(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthSuccess={async (u) => {
          setUser(u);
          await loadUserContext();
          notify(`Welcome, ${u.name}!`);
        }}
      />

      <PaymentModal
        isOpen={paymentOpen}
        subtotal={cartTotal}
        onClose={() => setPaymentOpen(false)}
        onConfirmPayment={handleConfirmPayment}
      />

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
