import { useState, useContext, createContext, useReducer } from "react";

// ─── Context ────────────────────────────────────────────────────────────────
const ShopContext = createContext();

const initialState = {
  page: "shop",
  cart: [],
  orders: [
    {
      id: "ORD-001",
      date: "2024-03-10",
      status: "Entregado",
      total: 149.97,
      items: [{ name: "Auriculares Pro", qty: 1, price: 89.99 }, { name: "Cable USB-C", qty: 2, price: 29.99 }],
    },
    {
      id: "ORD-002",
      date: "2024-03-20",
      status: "En camino",
      total: 299.99,
      items: [{ name: "Smartwatch Serie X", qty: 1, price: 299.99 }],
    },
  ],
  user: { name: "Alex Martínez", email: "alex@correo.com", phone: "+504 9999-8888", address: "Col. Palmira, Tegucigalpa" },
  wishlist: [],
  notification: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_PAGE": return { ...state, page: action.payload };
    case "ADD_TO_CART": {
      const exists = state.cart.find(i => i.id === action.payload.id);
      const cart = exists
        ? state.cart.map(i => i.id === action.payload.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state.cart, { ...action.payload, qty: 1 }];
      return { ...state, cart, notification: `"${action.payload.name}" agregado al carrito` };
    }
    case "REMOVE_FROM_CART": return { ...state, cart: state.cart.filter(i => i.id !== action.payload) };
    case "UPDATE_QTY": return {
      ...state,
      cart: state.cart.map(i => i.id === action.payload.id ? { ...i, qty: Math.max(1, action.payload.qty) } : i)
    };
    case "CLEAR_CART": return { ...state, cart: [] };
    case "TOGGLE_WISHLIST": {
      const inList = state.wishlist.includes(action.payload);
      return { ...state, wishlist: inList ? state.wishlist.filter(id => id !== action.payload) : [...state.wishlist, action.payload] };
    }
    case "PLACE_ORDER": {
      const newOrder = {
        id: `ORD-00${state.orders.length + 1}`,
        date: new Date().toISOString().slice(0, 10),
        status: "Procesando",
        total: state.cart.reduce((s, i) => s + i.price * i.qty, 0),
        items: state.cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      };
      return { ...state, orders: [newOrder, ...state.orders], cart: [], page: "orders", notification: "¡Pedido realizado con éxito!" };
    }
    case "UPDATE_USER": return { ...state, user: { ...state.user, ...action.payload } };
    case "CLEAR_NOTIF": return { ...state, notification: null };
    default: return state;
  }
}

// ─── Products Data ───────────────────────────────────────────────────────────
const PRODUCTS = [
  { id: 1, name: "Auriculares Pro Max", price: 89.99, category: "Audio", rating: 4.8, reviews: 234, badge: "Más vendido", emoji: "🎧", desc: "Audio inmersivo 360°, cancelación de ruido activa, 30h batería." },
  { id: 2, name: "Smartwatch Serie X", price: 299.99, category: "Wearables", rating: 4.6, reviews: 189, badge: "Nuevo", emoji: "⌚", desc: "GPS integrado, monitoreo de salud 24/7, resistente al agua." },
  { id: 3, name: "Teclado Mecánico RGB", price: 129.99, category: "Periféricos", rating: 4.7, reviews: 412, badge: null, emoji: "⌨️", desc: "Switches táctiles, retroiluminación personalizable, TKL compacto." },
  { id: 4, name: "Monitor 4K 27\"", price: 449.99, category: "Pantallas", rating: 4.9, reviews: 156, badge: "Top rated", emoji: "🖥️", desc: "Panel IPS, 144Hz, HDR600, cubierta de color 99% sRGB." },
  { id: 5, name: "SSD NVMe 1TB", price: 79.99, category: "Almacenamiento", rating: 4.8, reviews: 567, badge: "Oferta", emoji: "💾", desc: "7000 MB/s lectura, PCIe 4.0, con disipador térmico incluido." },
  { id: 6, name: "Webcam 4K Ultra", price: 149.99, category: "Cámaras", rating: 4.5, reviews: 98, badge: null, emoji: "📷", desc: "Autofocus AI, HDR automático, micrófono estéreo con reducción de ruido." },
  { id: 7, name: "Mouse Ergonómico Pro", price: 69.99, category: "Periféricos", rating: 4.7, reviews: 321, badge: null, emoji: "🖱️", desc: "25K DPI, 11 botones programables, diseño ergonómico premium." },
  { id: 8, name: "Hub USB-C 10en1", price: 59.99, category: "Accesorios", rating: 4.6, reviews: 445, badge: "Popular", emoji: "🔌", desc: "HDMI 4K, 100W PD, SD/MicroSD, USB 3.2, Ethernet 1Gbps." },
];

const CATEGORIES = ["Todos", ...new Set(PRODUCTS.map(p => p.category))];

// ─── Star Rating ─────────────────────────────────────────────────────────────
function Stars({ rating }) {
  return (
    <span style={{ color: "#f59e0b", fontSize: 13 }}>
      {"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}
      <span style={{ color: "var(--color-text-secondary)", marginLeft: 4, fontSize: 12 }}>{rating}</span>
    </span>
  );
}

// ─── Notification ────────────────────────────────────────────────────────────
function Notification({ message, onClose }) {
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 999,
      background: "#1a1a2e", color: "#e2e8f0", padding: "14px 20px",
      borderRadius: 12, fontSize: 14, fontWeight: 500,
      boxShadow: "0 8px 32px rgba(0,0,0,0.3)", display: "flex", alignItems: "center", gap: 12,
      animation: "slideUp 0.3s ease", maxWidth: 320
    }}>
      <span style={{ fontSize: 18 }}>✓</span>
      {message}
      <button onClick={onClose} style={{ marginLeft: "auto", background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 16 }}>×</button>
    </div>
  );
}

// ─── SHOP PAGE ───────────────────────────────────────────────────────────────
function ShopPage() {
  const { state, dispatch } = useContext(ShopContext);
  const [cat, setCat] = useState("Todos");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");

  let products = PRODUCTS.filter(p =>
    (cat === "Todos" || p.category === cat) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === "price-asc") products = [...products].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") products = [...products].sort((a, b) => b.price - a.price);
  if (sort === "rating") products = [...products].sort((a, b) => b.rating - a.rating);

  return (
    <div>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
        color: "white", padding: "60px 32px", textAlign: "center", borderRadius: 20, marginBottom: 32
      }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🛒</div>
        <h1 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 12px", letterSpacing: -1, color: "white" }}>
          Tech<span style={{ color: "#e94560" }}>Store</span>
        </h1>
        <p style={{ color: "#94a3b8", fontSize: 16, margin: "0 0 28px" }}>Los mejores productos tecnológicos al mejor precio</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          {["🚚 Envío gratis +$100", "🔒 Pago seguro", "↩️ 30 días devolución"].map(t => (
            <span key={t} style={{ background: "rgba(255,255,255,0.1)", padding: "8px 16px", borderRadius: 20, fontSize: 13, color: "#cbd5e1" }}>{t}</span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
        <input
          placeholder="🔍 Buscar productos..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, padding: "10px 16px", border: "1.5px solid var(--color-border-secondary)", borderRadius: 10, fontSize: 14, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}
        />
        <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: "10px 16px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}>
          <option value="default">Ordenar por</option>
          <option value="price-asc">Precio: menor a mayor</option>
          <option value="price-desc">Precio: mayor a menor</option>
          <option value="rating">Mejor valorados</option>
        </select>
      </div>

      {/* Category tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)} style={{
            padding: "7px 16px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 500,
            background: cat === c ? "#1a1a2e" : "var(--color-background-secondary)",
            color: cat === c ? "white" : "var(--color-text-secondary)", transition: "all 0.2s"
          }}>{c}</button>
        ))}
      </div>

      {/* Products grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20 }}>
        {products.map(p => {
          const inWish = state.wishlist.includes(p.id);
          const inCart = state.cart.find(i => i.id === p.id);
          return (
            <div key={p.id} style={{
              background: "var(--color-background-primary)", borderRadius: 16,
              border: "1px solid var(--color-border-tertiary)", overflow: "hidden",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)"; }}
            >
              {/* Product image */}
              <div style={{ height: 160, background: "linear-gradient(135deg, #f8fafc, #e2e8f0)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, position: "relative" }}>
                {p.emoji}
                {p.badge && (
                  <span style={{ position: "absolute", top: 12, left: 12, background: "#e94560", color: "white", padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{p.badge}</span>
                )}
                <button onClick={() => dispatch({ type: "TOGGLE_WISHLIST", payload: p.id })}
                  style={{ position: "absolute", top: 10, right: 10, background: "white", border: "none", borderRadius: 8, width: 34, height: 34, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {inWish ? "❤️" : "🤍"}
                </button>
              </div>
              <div style={{ padding: "16px" }}>
                <span style={{ fontSize: 11, color: "#6366f1", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{p.category}</span>
                <h3 style={{ margin: "4px 0 6px", fontSize: 15, fontWeight: 700, color: "var(--color-text-primary)" }}>{p.name}</h3>
                <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 8px", lineHeight: 1.5 }}>{p.desc}</p>
                <Stars rating={p.rating} />
                <span style={{ fontSize: 11, color: "var(--color-text-secondary)", marginLeft: 4 }}>({p.reviews})</span>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e" }}>${p.price}</span>
                  <button onClick={() => dispatch({ type: "ADD_TO_CART", payload: p })}
                    style={{
                      background: inCart ? "#059669" : "#e94560", color: "white", border: "none",
                      padding: "9px 16px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.2s"
                    }}>
                    {inCart ? `✓ En carrito (${inCart.qty})` : "+ Agregar"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {products.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <p>No se encontraron productos para "{search}"</p>
        </div>
      )}
    </div>
  );
}

// ─── CART PAGE ───────────────────────────────────────────────────────────────
function CartPage() {
  const { state, dispatch } = useContext(ShopContext);
  const [step, setStep] = useState(1);
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  if (state.cart.length === 0) return (
    <div style={{ textAlign: "center", padding: "80px 0" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
      <h2 style={{ color: "var(--color-text-primary)", marginBottom: 8 }}>Tu carrito está vacío</h2>
      <p style={{ color: "var(--color-text-secondary)", marginBottom: 24 }}>Agrega productos para comenzar a comprar</p>
      <button onClick={() => dispatch({ type: "SET_PAGE", payload: "shop" })}
        style={{ background: "#e94560", color: "white", border: "none", padding: "12px 28px", borderRadius: 12, cursor: "pointer", fontSize: 15, fontWeight: 600 }}>
        Ir a la tienda
      </button>
    </div>
  );

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: "var(--color-text-primary)" }}>Carrito de compras</h1>

      {/* Steps */}
      <div style={{ display: "flex", gap: 0, marginBottom: 32 }}>
        {["Carrito", "Dirección", "Pago"].map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: step > i + 1 ? "#059669" : step === i + 1 ? "#e94560" : "var(--color-background-secondary)",
                color: step >= i + 1 ? "white" : "var(--color-text-secondary)", fontSize: 14, fontWeight: 700
              }}>{step > i + 1 ? "✓" : i + 1}</div>
              <span style={{ fontSize: 14, fontWeight: step === i + 1 ? 700 : 400, color: step >= i + 1 ? "var(--color-text-primary)" : "var(--color-text-secondary)" }}>{s}</span>
            </div>
            {i < 2 && <div style={{ width: 40, height: 2, background: step > i + 1 ? "#059669" : "var(--color-border-tertiary)", margin: "0 8px" }} />}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
        {/* Left: items / address / payment */}
        <div>
          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {state.cart.map(item => (
                <div key={item.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 14, padding: 16, display: "flex", gap: 16, alignItems: "center" }}>
                  <div style={{ width: 70, height: 70, background: "linear-gradient(135deg, #f8fafc, #e2e8f0)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, flexShrink: 0 }}>
                    {PRODUCTS.find(p => p.id === item.id)?.emoji || "📦"}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 15, color: "var(--color-text-primary)" }}>{item.name}</p>
                    <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: 13 }}>${item.price.toFixed(2)} c/u</p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button onClick={() => dispatch({ type: "UPDATE_QTY", payload: { id: item.id, qty: item.qty - 1 } })}
                      style={{ width: 30, height: 30, borderRadius: 8, border: "1px solid var(--color-border-secondary)", background: "none", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-primary)" }}>−</button>
                    <span style={{ fontWeight: 700, fontSize: 16, minWidth: 24, textAlign: "center" }}>{item.qty}</span>
                    <button onClick={() => dispatch({ type: "UPDATE_QTY", payload: { id: item.id, qty: item.qty + 1 } })}
                      style={{ width: 30, height: 30, borderRadius: 8, border: "1px solid var(--color-border-secondary)", background: "none", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-primary)" }}>+</button>
                  </div>
                  <p style={{ fontWeight: 800, fontSize: 17, margin: 0, minWidth: 72, textAlign: "right", color: "var(--color-text-primary)" }}>${(item.price * item.qty).toFixed(2)}</p>
                  <button onClick={() => dispatch({ type: "REMOVE_FROM_CART", payload: item.id })}
                    style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 20, padding: 4 }}>🗑</button>
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, padding: 24 }}>
              <h3 style={{ marginTop: 0, color: "var(--color-text-primary)" }}>Dirección de entrega</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[["Nombre", "Alex"], ["Apellido", "Martínez"], ["Teléfono", "+504 9999-8888"], ["Ciudad", "Tegucigalpa"]].map(([label, placeholder]) => (
                  <div key={label}>
                    <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>{label}</label>
                    <input defaultValue={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                  </div>
                ))}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Dirección completa</label>
                  <input defaultValue="Col. Palmira, Blvd. Morazán" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, padding: 24 }}>
              <h3 style={{ marginTop: 0, color: "var(--color-text-primary)" }}>Método de pago</h3>
              {[["💳", "Tarjeta de crédito/débito"], ["📱", "Pago móvil"], ["🏦", "Transferencia bancaria"]].map(([icon, label]) => (
                <label key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", border: "1.5px solid var(--color-border-secondary)", borderRadius: 12, marginBottom: 10, cursor: "pointer", background: label === "Tarjeta de crédito/débito" ? "rgba(99,102,241,0.05)" : "none" }}>
                  <input type="radio" name="payment" defaultChecked={label === "Tarjeta de crédito/débito"} style={{ accentColor: "#6366f1" }} />
                  <span style={{ fontSize: 20 }}>{icon}</span>
                  <span style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)" }}>{label}</span>
                </label>
              ))}
              <div style={{ marginTop: 16 }}>
                <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Número de tarjeta</label>
                <input placeholder="1234 5678 9012 3456" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", marginBottom: 12, background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Vencimiento</label>
                    <input placeholder="MM/AA" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>CVV</label>
                    <input placeholder="123" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: summary */}
        <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, padding: 24, alignSelf: "start" }}>
          <h3 style={{ margin: "0 0 20px", color: "var(--color-text-primary)" }}>Resumen del pedido</h3>
          {state.cart.map(i => (
            <div key={i.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: "var(--color-text-secondary)" }}>{i.name} × {i.qty}</span>
              <span style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>${(i.price * i.qty).toFixed(2)}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid var(--color-border-tertiary)", margin: "16px 0", paddingTop: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14, color: "var(--color-text-secondary)" }}>
              <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14, color: "var(--color-text-secondary)" }}>
              <span>Envío</span><span style={{ color: shipping === 0 ? "#059669" : undefined }}>{shipping === 0 ? "Gratis" : `$${shipping.toFixed(2)}`}</span>
            </div>
            {shipping > 0 && <p style={{ fontSize: 12, color: "#f59e0b", margin: "0 0 12px" }}>Agrega ${(100 - subtotal).toFixed(2)} más para envío gratis</p>}
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18, color: "var(--color-text-primary)" }}>
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
          {step < 3
            ? <button onClick={() => setStep(s => s + 1)} style={{ width: "100%", background: "#e94560", color: "white", border: "none", padding: "14px", borderRadius: 12, cursor: "pointer", fontSize: 16, fontWeight: 700 }}>
              {step === 1 ? "Continuar →" : "Ir a pago →"}
            </button>
            : <button onClick={() => dispatch({ type: "PLACE_ORDER" })} style={{ width: "100%", background: "#059669", color: "white", border: "none", padding: "14px", borderRadius: 12, cursor: "pointer", fontSize: 16, fontWeight: 700 }}>
              ✓ Confirmar pedido
            </button>
          }
          {step > 1 && <button onClick={() => setStep(s => s - 1)} style={{ width: "100%", background: "none", border: "1px solid var(--color-border-secondary)", color: "var(--color-text-secondary)", padding: "12px", borderRadius: 12, cursor: "pointer", fontSize: 14, marginTop: 10 }}>← Volver</button>}
        </div>
      </div>
    </div>
  );
}

// ─── ORDERS PAGE ─────────────────────────────────────────────────────────────
function OrdersPage() {
  const { state } = useContext(ShopContext);
  const [selected, setSelected] = useState(null);

  const STATUS_STYLE = {
    "Entregado": { bg: "#d1fae5", color: "#065f46" },
    "En camino": { bg: "#dbeafe", color: "#1e3a5f" },
    "Procesando": { bg: "#fef3c7", color: "#92400e" },
    "Cancelado": { bg: "#fee2e2", color: "#7f1d1d" },
  };

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 24, color: "var(--color-text-primary)" }}>Mis pedidos</h1>
      {state.orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0" }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>📦</div>
          <p style={{ color: "var(--color-text-secondary)" }}>Aún no tienes pedidos</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {state.orders.map(order => {
            const s = STATUS_STYLE[order.status] || STATUS_STYLE["Procesando"];
            return (
              <div key={order.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
                      <span style={{ fontWeight: 800, fontSize: 16, color: "var(--color-text-primary)" }}>{order.id}</span>
                      <span style={{ background: s.bg, color: s.color, padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{order.status}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
                      {order.date} · {order.items.length} producto(s) · Total: <strong style={{ color: "var(--color-text-primary)" }}>${order.total.toFixed(2)}</strong>
                    </p>
                  </div>
                  <button onClick={() => setSelected(selected === order.id ? null : order.id)}
                    style={{ background: "var(--color-background-secondary)", border: "1px solid var(--color-border-secondary)", color: "var(--color-text-secondary)", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 13 }}>
                    {selected === order.id ? "Ocultar ↑" : "Ver detalles ↓"}
                  </button>
                </div>

                {selected === order.id && (
                  <div style={{ borderTop: "1px solid var(--color-border-tertiary)", padding: "16px 20px", background: "var(--color-background-secondary)" }}>
                    <div style={{ marginBottom: 16 }}>
                      {order.items.map((item, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--color-border-tertiary)", fontSize: 14 }}>
                          <span style={{ color: "var(--color-text-primary)" }}>{item.name} × {item.qty}</span>
                          <span style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>${(item.price * item.qty).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button style={{ background: "#1a1a2e", color: "white", border: "none", padding: "9px 18px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>📄 Ver factura</button>
                      {order.status !== "Entregado" && <button style={{ background: "none", border: "1px solid var(--color-border-secondary)", color: "var(--color-text-secondary)", padding: "9px 18px", borderRadius: 10, cursor: "pointer", fontSize: 13 }}>🚚 Rastrear envío</button>}
                      {order.status === "Entregado" && <button style={{ background: "none", border: "1px solid var(--color-border-secondary)", color: "var(--color-text-secondary)", padding: "9px 18px", borderRadius: 10, cursor: "pointer", fontSize: 13 }}>↩️ Solicitar devolución</button>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── ACCOUNT PAGE ────────────────────────────────────────────────────────────
function AccountPage() {
  const { state, dispatch } = useContext(ShopContext);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(state.user);
  const [tab, setTab] = useState("profile");

  const wishlistProducts = PRODUCTS.filter(p => state.wishlist.includes(p.id));

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 32 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg, #e94560, #6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "white", fontWeight: 800 }}>
          {state.user.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "var(--color-text-primary)" }}>{state.user.name}</h1>
          <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: 14 }}>{state.user.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid var(--color-border-tertiary)" }}>
        {[["profile", "👤 Mi perfil"], ["wishlist", `❤️ Favoritos (${state.wishlist.length})`], ["security", "🔒 Seguridad"]].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{
            padding: "10px 20px", border: "none", background: "none", cursor: "pointer", fontSize: 14, fontWeight: tab === id ? 700 : 400,
            color: tab === id ? "#e94560" : "var(--color-text-secondary)",
            borderBottom: tab === id ? "2px solid #e94560" : "2px solid transparent", marginBottom: -1
          }}>{label}</button>
        ))}
      </div>

      {tab === "profile" && (
        <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
            <h3 style={{ margin: 0, color: "var(--color-text-primary)" }}>Información personal</h3>
            <button onClick={() => { if (editing) { dispatch({ type: "UPDATE_USER", payload: form }); } setEditing(!editing); }}
              style={{ background: editing ? "#059669" : "#1a1a2e", color: "white", border: "none", padding: "8px 18px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
              {editing ? "✓ Guardar" : "✏️ Editar"}
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {[["Nombre completo", "name", "text"], ["Correo electrónico", "email", "email"], ["Teléfono", "phone", "tel"], ["Dirección", "address", "text"]].map(([label, field, type]) => (
              <div key={field} style={field === "address" ? { gridColumn: "1 / -1" } : {}}>
                <label style={{ fontSize: 12, color: "var(--color-text-secondary)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>
                {editing
                  ? <input type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid #6366f1", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
                  : <p style={{ margin: 0, fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)", padding: "10px 0" }}>{state.user[field]}</p>
                }
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "wishlist" && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0" }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>🤍</div>
              <p style={{ color: "var(--color-text-secondary)" }}>No tienes productos guardados en favoritos</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
              {wishlistProducts.map(p => (
                <div key={p.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ height: 120, background: "linear-gradient(135deg, #f8fafc, #e2e8f0)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>{p.emoji}</div>
                  <div style={{ padding: 14 }}>
                    <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 14, color: "var(--color-text-primary)" }}>{p.name}</p>
                    <p style={{ margin: "0 0 12px", fontWeight: 800, fontSize: 18, color: "#1a1a2e" }}>${p.price}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => dispatch({ type: "ADD_TO_CART", payload: p })}
                        style={{ flex: 1, background: "#e94560", color: "white", border: "none", padding: "8px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>+ Agregar</button>
                      <button onClick={() => dispatch({ type: "TOGGLE_WISHLIST", payload: p.id })}
                        style={{ background: "none", border: "1px solid var(--color-border-secondary)", padding: "8px 10px", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>🗑</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "security" && (
        <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 16, padding: 24 }}>
          <h3 style={{ marginTop: 0, color: "var(--color-text-primary)" }}>Cambiar contraseña</h3>
          {["Contraseña actual", "Nueva contraseña", "Confirmar nueva contraseña"].map(label => (
            <div key={label} style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>{label}</label>
              <input type="password" placeholder="••••••••" style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1.5px solid var(--color-border-secondary)", fontSize: 14, boxSizing: "border-box", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }} />
            </div>
          ))}
          <button style={{ background: "#1a1a2e", color: "white", border: "none", padding: "12px 24px", borderRadius: 12, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Actualizar contraseña</button>
        </div>
      )}
    </div>
  );
}

// ─── NAVBAR ──────────────────────────────────────────────────────────────────
function Navbar() {
  const { state, dispatch } = useContext(ShopContext);
  const cartCount = state.cart.reduce((s, i) => s + i.qty, 0);

  const NAV = [
    { id: "shop", label: "Tienda", icon: "🏪" },
    { id: "cart", label: "Carrito", icon: "🛒", badge: cartCount },
    { id: "orders", label: "Pedidos", icon: "📦" },
    { id: "account", label: "Cuenta", icon: "👤" },
  ];

  return (
    <nav style={{
      background: "#1a1a2e", padding: "0 32px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 100, height: 64
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => dispatch({ type: "SET_PAGE", payload: "shop" })}>
        <span style={{ fontSize: 24 }}>🛒</span>
        <span style={{ color: "white", fontWeight: 800, fontSize: 20 }}>Tech<span style={{ color: "#e94560" }}>Store</span></span>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => dispatch({ type: "SET_PAGE", payload: item.id })}
            style={{
              position: "relative", padding: "8px 18px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500,
              background: state.page === item.id ? "rgba(233,69,96,0.2)" : "transparent",
              color: state.page === item.id ? "#e94560" : "#94a3b8", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6
            }}>
            <span>{item.icon}</span>
            <span>{item.label}</span>
            {item.badge > 0 && (
              <span style={{ position: "absolute", top: 4, right: 4, background: "#e94560", color: "white", borderRadius: "50%", width: 18, height: 18, fontSize: 11, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{item.badge}</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const PAGES = { shop: ShopPage, cart: CartPage, orders: OrdersPage, account: AccountPage };
  const Page = PAGES[state.page];

  return (
    <ShopContext.Provider value={{ state, dispatch }}>
      <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary, #f8fafc)", fontFamily: "system-ui, sans-serif" }}>
        <style>{`
          @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
          * { box-sizing: border-box; }
          button:hover { opacity: 0.9; }
        `}</style>
        <Navbar />
        <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
          <Page />
        </main>
        <Notification message={state.notification} onClose={() => dispatch({ type: "CLEAR_NOTIF" })} />
      </div>
    </ShopContext.Provider>
  );
}
