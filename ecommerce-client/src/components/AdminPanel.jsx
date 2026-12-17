import { useState } from "react";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import api from "../utils/api";

const EMPTY_PRODUCT_FORM = {
  name: "",
  category: "Pet Food",
  price: "",
  originalPrice: "",
  discount: "",
  shippingCharges: "",
  sizes: "",
  offers: "",
  description: "",
  Feature: "",
  Benefits: "",
  image: "",
};

export default function AdminPanel({
  pets,
  products,
  testimonials,
  blogs = [],
  onRefresh,
  notify,
}) {
  const [section, setSection] = useState("product");
  const [petForm, setPetForm] = useState({
    breed: "",
    category: "Cats",
    price: "",
    originalPrice: "",
    discount: "",
    description: "",
    temperament: "",
    vaccinations: "",
    image: "",
  });
  const [petFile, setPetFile] = useState(null);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [productFile, setProductFile] = useState(null);
  const [editingProductId, setEditingProductId] = useState(null);

  const [testiForm, setTestiForm] = useState({
    name: "",
    author: "",
    rating: "5",
    content: "",
    image: "http://localhost:3000/uploads/seed/avatar-1.svg",
  });

  const [blogForm, setBlogForm] = useState({
    title: "",
    category: "Pet Care",
    author: "Paws Store Team",
    readTime: "4 min read",
    excerpt: "",
    content: "",
    image: "http://localhost:3000/uploads/seed/persian-cat.svg",
  });

  const handleCreatePet = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(petForm).forEach(([k, v]) => {
        if (v !== "") fd.append(k, v);
      });
      if (petFile) fd.append("image", petFile);
      await api.post("/pet/add", fd);
      notify("Pet listing created!");
      setPetForm({
        breed: "",
        category: "Cats",
        price: "",
        originalPrice: "",
        discount: "",
        description: "",
        temperament: "",
        vaccinations: "",
        image: "",
      });
      setPetFile(null);
      onRefresh();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to add pet");
    }
  };

  const startEditProduct = (product) => {
    setEditingProductId(product._id);
    setProductFile(null);
    setProductForm({
      name: product.name || "",
      category: product.category || "Pet Food",
      price: product.price ?? "",
      originalPrice: product.originalPrice ?? "",
      discount: product.discount ?? "",
      shippingCharges: product.shippingCharges ?? "",
      sizes: product.sizes || "",
      offers: product.offers || "",
      description: product.description || "",
      Feature: product.Feature || "",
      Benefits: product.Benefits || "",
      image: product.image || "",
    });
  };

  const cancelEditProduct = () => {
    setEditingProductId(null);
    setProductFile(null);
    setProductForm(EMPTY_PRODUCT_FORM);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) {
          fd.append(k, v);
        }
      });
      if (productFile) {
        fd.append("image", productFile);
      }

      if (editingProductId) {
        await api.put(`/product/${editingProductId}`, fd);
        notify("Product updated!");
        cancelEditProduct();
      } else {
        await api.post("/product", fd);
        notify("Product added!");
        cancelEditProduct();
      }
      onRefresh();
    } catch (err) {
      notify(
        err.response?.data?.message ||
          (editingProductId ? "Failed to update product" : "Failed to add product")
      );
    }
  };

  const handleCreateTestimonial = async (e) => {
    e.preventDefault();
    try {
      await api.post("/testimonial", testiForm);
      notify("Testimonial added!");
      setTestiForm({
        name: "",
        author: "",
        rating: "5",
        content: "",
        image: "http://localhost:3000/uploads/seed/avatar-1.svg",
      });
      onRefresh();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to add testimonial");
    }
  };

  const handleCreateBlog = async (e) => {
    e.preventDefault();
    try {
      await api.post("/blog", blogForm);
      notify("Blog article published!");
      setBlogForm({
        title: "",
        category: "Pet Care",
        author: "Paws Store Team",
        readTime: "4 min read",
        excerpt: "",
        content: "",
        image: "http://localhost:3000/uploads/seed/persian-cat.svg",
      });
      onRefresh();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to publish blog");
    }
  };

  const deleteItem = async (type, id) => {
    try {
      await api.delete(`/${type}/${id}`);
      if (type === "product" && editingProductId === id) {
        cancelEditProduct();
      }
      notify("Listing removed");
      onRefresh();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to delete item");
    }
  };

  return (
    <section className="panel">
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h2>Admin Inventory Studio</h2>
          <span>Add, edit, or remove products, pets, testimonials, and blogs</span>
        </div>
        <div className="filter-pills">
          <button
            className={`pill ${section === "product" ? "active" : ""}`}
            onClick={() => setSection("product")}
          >
            Products ({products.length})
          </button>
          <button
            className={`pill ${section === "pet" ? "active" : ""}`}
            onClick={() => setSection("pet")}
          >
            Pets ({pets.length})
          </button>
          <button
            className={`pill ${section === "testimonial" ? "active" : ""}`}
            onClick={() => setSection("testimonial")}
          >
            Testimonials ({testimonials.length})
          </button>
          <button
            className={`pill ${section === "blog" ? "active" : ""}`}
            onClick={() => setSection("blog")}
          >
            Blogs ({blogs.length})
          </button>
        </div>
      </div>

      {section === "pet" && (
        <div className="split-layout">
          <form className="form-grid" onSubmit={handleCreatePet}>
            <div className="form-grid-2">
              <div className="field">
                <label>Breed</label>
                <input
                  required
                  value={petForm.breed}
                  onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })}
                  placeholder="Scottish Fold"
                />
              </div>
              <div className="field">
                <label>Category</label>
                <select
                  value={petForm.category}
                  onChange={(e) =>
                    setPetForm({ ...petForm, category: e.target.value })
                  }
                >
                  <option value="Cats">Cats</option>
                  <option value="Dogs">Dogs</option>
                  <option value="Birds">Birds</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Price (₹)</label>
                <input
                  required
                  type="number"
                  value={petForm.price}
                  onChange={(e) => setPetForm({ ...petForm, price: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Original Price (₹)</label>
                <input
                  type="number"
                  value={petForm.originalPrice}
                  onChange={(e) =>
                    setPetForm({ ...petForm, originalPrice: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPetFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="field">
                <label>Or Image URL</label>
                <input
                  value={petForm.image}
                  onChange={(e) => setPetForm({ ...petForm, image: e.target.value })}
                  placeholder="http://localhost:3000/uploads/seed/persian-cat.svg"
                />
              </div>
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                required
                rows={3}
                value={petForm.description}
                onChange={(e) =>
                  setPetForm({ ...petForm, description: e.target.value })
                }
              />
            </div>

            <button className="btn btn-primary" type="submit">
              <Plus size={16} />
              Publish Pet
            </button>
          </form>

          <div>
            {pets.map((p) => (
              <div className="list-item" key={p._id}>
                <img src={p.image} alt={p.breed} />
                <div style={{ flex: 1 }}>
                  <strong>{p.breed}</strong>
                  <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
                    {p.category} • ₹{Number(p.price).toLocaleString("en-IN")}
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteItem("pet", p._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "product" && (
        <div className="split-layout">
          <form className="form-grid" onSubmit={handleSaveProduct}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <h3 style={{ color: "#091534" }}>
                {editingProductId ? `Edit Product` : "Add New Product"}
              </h3>
              {editingProductId && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={cancelEditProduct}
                >
                  <X size={14} />
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Product Name</label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  placeholder="Sapphire Pet Collar"
                />
              </div>
              <div className="field">
                <label>Category</label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                >
                  <option value="Pet Food">Pet Food</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Medicines & Care">Medicines &amp; Care</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Price (₹)</label>
                <input
                  required
                  type="number"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Original Price (₹)</label>
                <input
                  type="number"
                  value={productForm.originalPrice}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      originalPrice: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Discount (%)</label>
                <input
                  type="number"
                  value={productForm.discount}
                  onChange={(e) =>
                    setProductForm({ ...productForm, discount: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Shipping Charges (₹)</label>
                <input
                  type="number"
                  value={productForm.shippingCharges}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      shippingCharges: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Size / Pack</label>
                <input
                  value={productForm.sizes}
                  onChange={(e) =>
                    setProductForm({ ...productForm, sizes: e.target.value })
                  }
                  placeholder="Pack of 1"
                />
              </div>
              <div className="field">
                <label>Offers</label>
                <input
                  value={productForm.offers}
                  onChange={(e) =>
                    setProductForm({ ...productForm, offers: e.target.value })
                  }
                  placeholder="5% off on UPI"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Key Feature</label>
                <input
                  value={productForm.Feature}
                  onChange={(e) =>
                    setProductForm({ ...productForm, Feature: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Benefits</label>
                <input
                  value={productForm.Benefits}
                  onChange={(e) =>
                    setProductForm({ ...productForm, Benefits: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label>Upload New Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProductFile(e.target.files?.[0] || null)}
                />
              </div>
              <div className="field">
                <label>Or Image URL</label>
                <input
                  value={productForm.image}
                  onChange={(e) =>
                    setProductForm({ ...productForm, image: e.target.value })
                  }
                  placeholder="http://localhost:3000/uploads/seed/pet-bed.svg"
                />
              </div>
            </div>

            <div className="field">
              <label>Description</label>
              <textarea
                required
                rows={3}
                value={productForm.description}
                onChange={(e) =>
                  setProductForm({ ...productForm, description: e.target.value })
                }
              />
            </div>

            <button className="btn btn-primary" type="submit">
              {editingProductId ? <Save size={16} /> : <Plus size={16} />}
              {editingProductId ? "Save Changes" : "Publish Product"}
            </button>
          </form>

          <div>
            {products.map((p) => (
              <div
                className="list-item"
                key={p._id}
                style={
                  editingProductId === p._id
                    ? { borderColor: "#2563eb", background: "#eff6ff" }
                    : undefined
                }
              >
                <img src={p.image} alt={p.name} />
                <div style={{ flex: 1 }}>
                  <strong>{p.name}</strong>
                  <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
                    {p.category} • ₹{Number(p.price).toLocaleString("en-IN")}
                  </div>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  title="Edit product"
                  onClick={() => startEditProduct(p)}
                >
                  <Pencil size={14} />
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  title="Delete product"
                  onClick={() => deleteItem("product", p._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "testimonial" && (
        <div className="split-layout">
          <form className="form-grid" onSubmit={handleCreateTestimonial}>
            <div className="form-grid-2">
              <div className="field">
                <label>Customer Name</label>
                <input
                  required
                  value={testiForm.name}
                  onChange={(e) =>
                    setTestiForm({ ...testiForm, name: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Author / City</label>
                <input
                  required
                  value={testiForm.author}
                  onChange={(e) =>
                    setTestiForm({ ...testiForm, author: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="field">
              <label>Review (min 10 chars)</label>
              <textarea
                required
                minLength={10}
                rows={3}
                value={testiForm.content}
                onChange={(e) =>
                  setTestiForm({ ...testiForm, content: e.target.value })
                }
              />
            </div>
            <button className="btn btn-primary" type="submit">
              <Plus size={16} />
              Add Testimonial
            </button>
          </form>

          <div>
            {testimonials.map((t) => (
              <div className="list-item" key={t._id}>
                <img src={t.image} alt={t.name} />
                <div style={{ flex: 1 }}>
                  <strong>{t.name}</strong>
                  <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
                    {t.content}
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteItem("testimonial", t._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === "blog" && (
        <div className="split-layout">
          <form className="form-grid" onSubmit={handleCreateBlog}>
            <div className="form-grid-2">
              <div className="field">
                <label>Title</label>
                <input
                  required
                  value={blogForm.title}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, title: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Category</label>
                <input
                  required
                  value={blogForm.category}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, category: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label>Author</label>
                <input
                  required
                  value={blogForm.author}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, author: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <label>Read Time</label>
                <input
                  value={blogForm.readTime}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, readTime: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="field">
              <label>Excerpt</label>
              <input
                required
                value={blogForm.excerpt}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, excerpt: e.target.value })
                }
              />
            </div>
            <div className="field">
              <label>Content</label>
              <textarea
                required
                rows={4}
                value={blogForm.content}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, content: e.target.value })
                }
              />
            </div>
            <button className="btn btn-primary" type="submit">
              <Plus size={16} />
              Publish Blog Post
            </button>
          </form>

          <div>
            {blogs.map((b) => (
              <div className="list-item" key={b._id}>
                <img
                  src={b.image || "http://localhost:3000/uploads/seed/persian-cat.svg"}
                  alt={b.title}
                />
                <div style={{ flex: 1 }}>
                  <strong>{b.title}</strong>
                  <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
                    {b.category} • {b.author}
                  </div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteItem("blog", b._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
