import { useState } from "react";
import { Banknote, CreditCard, Lock, Smartphone, X } from "lucide-react";

export default function PaymentModal({
  isOpen,
  subtotal,
  onClose,
  onConfirmPayment,
}) {
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({
    holder: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const discount = method === "upi" ? Math.round(subtotal * 0.05) : 0;
  const finalAmount = Math.max(0, subtotal - discount);

  const formatCardNumber = (val) =>
    val
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let paymentDetails = "Cash on Delivery";
    if (method === "upi") {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setError("Enter a valid UPI ID (for example: name@okaxis).");
        return;
      }
      paymentDetails = `UPI (${upiId.trim()})`;
    } else if (method === "card") {
      const digits = card.number.replace(/\s+/g, "");
      if (digits.length < 12) {
        setError("Enter a valid 16-digit card number.");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) {
        setError("Enter card expiry as MM/YY.");
        return;
      }
      if (!/^\d{3,4}$/.test(card.cvv)) {
        setError("Enter a valid 3 or 4 digit CVV.");
        return;
      }
      paymentDetails = `Card ending ${digits.slice(-4)}`;
    }

    setProcessing(true);
    try {
      await onConfirmPayment({
        paymentMethod: method,
        paymentDetails,
        discountAmount: discount,
        finalAmount,
      });
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 500 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2 style={{ color: "#091534" }}>Complete Payment</h2>
            <p style={{ color: "#64748b", fontSize: "0.86rem" }}>
              Choose a payment method to confirm your order
            </p>
          </div>
          <button className="icon-btn" onClick={onClose} type="button">
            <X size={18} />
          </button>
        </div>

        <div className="filter-pills" style={{ marginBottom: 16 }}>
          <button
            type="button"
            className={`pill ${method === "upi" ? "active" : ""}`}
            onClick={() => {
              setMethod("upi");
              setError("");
            }}
          >
            <Smartphone size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />
            UPI (5% Off)
          </button>
          <button
            type="button"
            className={`pill ${method === "card" ? "active" : ""}`}
            onClick={() => {
              setMethod("card");
              setError("");
            }}
          >
            <CreditCard size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />
            Card
          </button>
          <button
            type="button"
            className={`pill ${method === "cod" ? "active" : ""}`}
            onClick={() => {
              setMethod("cod");
              setError("");
            }}
          >
            <Banknote size={14} style={{ marginRight: 6, verticalAlign: "-2px" }} />
            Cash on Delivery
          </button>
        </div>

        <div
          style={{
            background: "#eff6ff",
            border: "1px solid #bfdbfe",
            borderRadius: 14,
            padding: 14,
            marginBottom: 16,
            fontSize: "0.9rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
            <span style={{ color: "#475569" }}>Subtotal</span>
            <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
          </div>
          {discount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "#1d4ed8", marginBottom: 4 }}>
              <span>UPI Instant Discount (5%)</span>
              <strong>-₹{discount.toLocaleString("en-IN")}</strong>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "1px solid #bfdbfe",
              paddingTop: 8,
              marginTop: 6,
              fontSize: "1.02rem",
              color: "#091534",
            }}
          >
            <strong>Total Payable</strong>
            <strong style={{ color: "#1d4ed8" }}>
              ₹{finalAmount.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              padding: "10px 12px",
              borderRadius: 10,
              marginBottom: 12,
              fontSize: "0.86rem",
            }}
          >
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit}>
          {method === "upi" && (
            <div className="field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label>UPI ID</label>
                <button
                  type="button"
                  style={{ fontSize: "0.78rem", color: "#2563eb", fontWeight: 600 }}
                  onClick={() => setUpiId("pawsdemo@okaxis")}
                >
                  Use Demo UPI
                </button>
              </div>
              <input
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okaxis"
              />
            </div>
          )}

          {method === "card" && (
            <>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  style={{ fontSize: "0.78rem", color: "#2563eb", fontWeight: 600 }}
                  onClick={() =>
                    setCard({
                      holder: "Aarav Mehta",
                      number: "4242 4242 4242 4242",
                      expiry: "12/28",
                      cvv: "424",
                    })
                  }
                >
                  Fill Test Card
                </button>
              </div>
              <div className="field">
                <label>Cardholder Name</label>
                <input
                  required
                  value={card.holder}
                  onChange={(e) => setCard({ ...card, holder: e.target.value })}
                  placeholder="Name on card"
                />
              </div>
              <div className="field">
                <label>Card Number</label>
                <input
                  required
                  value={card.number}
                  onChange={(e) =>
                    setCard({ ...card, number: formatCardNumber(e.target.value) })
                  }
                  placeholder="4242 4242 4242 4242"
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label>Expiry (MM/YY)</label>
                  <input
                    required
                    value={card.expiry}
                    onChange={(e) =>
                      setCard({ ...card, expiry: formatExpiry(e.target.value) })
                    }
                    placeholder="12/28"
                  />
                </div>
                <div className="field">
                  <label>CVV</label>
                  <input
                    required
                    type="password"
                    maxLength={4}
                    value={card.cvv}
                    onChange={(e) =>
                      setCard({ ...card, cvv: e.target.value.replace(/\D/g, "") })
                    }
                    placeholder="123"
                  />
                </div>
              </div>
            </>
          )}

          {method === "cod" && (
            <div
              style={{
                background: "#f8fbff",
                border: "1px solid #dbeafe",
                borderRadius: 12,
                padding: 12,
                fontSize: "0.88rem",
                color: "#334155",
              }}
            >
              Pay with cash or UPI scanner at your doorstep when your order arrives.
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={processing}>
            <Lock size={15} />
            {processing
              ? "Processing..."
              : method === "cod"
              ? `Confirm COD Order • ₹${finalAmount.toLocaleString("en-IN")}`
              : `Pay ₹${finalAmount.toLocaleString("en-IN")} & Place Order`}
          </button>
        </form>
      </div>
    </div>
  );
}
