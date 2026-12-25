"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ShoppingBag, ArrowLeft, X, Home, Building2 } from "lucide-react";
import { wilayasCommunes } from "@/lib/wilayas";
import { getDeliveryPrice, deliveryLabel, type DeliveryMode } from "@/lib/delivery";

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  colors: string[] | null;
  colorImages?: Record<string, string> | null;
  badge?: string | null;
  description?: string | null;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string | null;
  qty: number;
};

type PendingOrder = {
  orderNumber: string;
  name: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  total: number;
  deliveryMode: DeliveryMode;
  deliveryFee: number;
  rawMessage: string;
};

const WHATSAPP_NUMBER = "213799746956";
const SIZES = ["S", "M", "L", "XL", "XXL"];
const catLabels: Record<string, string> = {
  hoodies: "HOODIE / HOODIES",
  pants: "PANT / PANTS",
  ensemble: "SET / ENSEMBLE",
};

export default function Store({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [shopOpen, setShopOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState("L");
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmedOpen, setConfirmedOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [autoSendConfigured, setAutoSendConfigured] = useState(false);
  const [sentDirectly, setSentDirectly] = useState(false);
  const [waBlockedUrl, setWaBlockedUrl] = useState<string | null>(null);

  // form
  const [coName, setCoName] = useState("");
  const [coPhone, setCoPhone] = useState("");
  const [coWilaya, setCoWilaya] = useState("");
  const [coCommune, setCoCommune] = useState("");
  const [coAddress, setCoAddress] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode | "">("");

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string, error = false) => {
    setToast({ msg, error });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };

  // load cart from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("kyvro-cart");
      if (raw) setCart(JSON.parse(raw));
    } catch {}
    // refresh products from API (in case DB seeded after SSR)
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setProducts(data);
      })
      .catch(() => {});
    fetch("/api/config")
      .then((r) => r.json())
      .then((data) => setAutoSendConfigured(Boolean(data.whatsappAutoSend)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("kyvro-cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    document.body.style.overflow = checkoutOpen || confirmedOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [checkoutOpen, confirmedOpen]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart]);
  const deliveryFee = getDeliveryPrice(coWilaya, deliveryMode);
  const grandTotal = cartTotal + deliveryFee;

  const byCat = (cat: string) => products.filter((p) => p.category === cat);

  const openShop = () => {
    setShopOpen(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const goToCategory = (cat: string) => {
    setShopOpen(true);
    setMenuOpen(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = document.getElementById(cat);
        if (target) {
          const y = target.getBoundingClientRect().top + window.pageYOffset - 80;
          window.scrollTo({ top: y, behavior: "auto" });
        }
      });
    });
  };

  const openProductModal = (p: Product, initialColor?: string) => {
    setModalProduct(p);
    setSelectedSize("L");
    setSelectedColor(
      initialColor ?? (p.colors && p.colors.length > 0 ? p.colors[0] : null)
    );
  };

  const addOrInc = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.id === item.id && i.size === item.size && i.color === item.color
      );
      if (existing) return prev.map((i) => (i === existing ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, item];
    });
  };

  const quickAdd = (p: Product) => {
    const color = p.colors && p.colors.length > 0 ? p.colors[0] : null;
    addOrInc({ id: p.id, name: p.name, price: p.price, image: p.image, size: "L", color, qty: 1 });
    setCartOpen(true);
  };

  const quickBuy = (p: Product) => {
    const color = p.colors && p.colors.length > 0 ? p.colors[0] : null;
    addOrInc({ id: p.id, name: p.name, price: p.price, image: p.image, size: "L", color, qty: 1 });
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const addToCart = () => {
    if (!modalProduct) return;
    addOrInc({
      id: modalProduct.id,
      name: modalProduct.name,
      price: modalProduct.price,
      image: modalImage || modalProduct.image,
      size: selectedSize,
      color: selectedColor,
      qty: 1,
    });
    setModalProduct(null);
    setCartOpen(true);
  };

  const buyNow = () => {
    if (!modalProduct) return;
    addOrInc({
      id: modalProduct.id,
      name: modalProduct.name,
      price: modalProduct.price,
      image: modalImage || modalProduct.image,
      size: selectedSize,
      color: selectedColor,
      qty: 1,
    });
    setModalProduct(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const incQty = (id: number, size: string, color: string | null) =>
    setCart((prev) =>
      prev.map((i) => (i.id === id && i.size === size && i.color === color ? { ...i, qty: i.qty + 1 } : i))
    );

  const decQty = (id: number, size: string, color: string | null) =>
    setCart((prev) =>
      prev
        .map((i) => (i.id === id && i.size === size && i.color === color ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    );

  const removeItem = (id: number, size: string, color: string | null) =>
    setCart((prev) => prev.filter((i) => !(i.id === id && i.size === size && i.color === color)));

  const openCheckout = () => {
    if (cart.length === 0) {
      showToast("Your cart is empty", true);
      return;
    }
    setCartOpen(false);
    setCheckoutOpen(true);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const buildMessage = (
    name: string,
    phone: string,
    wilaya: string,
    commune: string,
    address: string,
    mode: DeliveryMode,
    fee: number,
    items: CartItem[],
    total: number
  ) => {
    let itemsText = "";
    items.forEach((item) => {
      const colorStr = item.color ? ` / Color: ${item.color}` : "";
      itemsText += `\n• ${item.name} (Size: ${item.size || "L"}${colorStr}) × ${item.qty} = ${item.price * item.qty} DA`;
    });
    return (
      "🛒 *New Order - KYVRO*\n\n" +
      "*Name:* " + name + "\n" +
      "*Phone:* " + phone + "\n" +
      "*Wilaya:* " + wilaya + "\n" +
      "*Commune:* " + commune + "\n" +
      "*Address:* " + address + "\n" +
      "*Delivery:* " + deliveryLabel(mode) + "\n" +
      "*Delivery Fee:* " + fee + " DA\n\n" +
      "*Products:*" + itemsText + "\n\n" +
      "*Total:* " + total + " DA"
    );
  };

  const submitOrder = async () => {
    if (!coName.trim() || !coPhone.trim() || !coWilaya || !coCommune || !coAddress.trim()) {
      showToast("Please fill all fields", true);
      return;
    }
    if (!deliveryMode) {
      showToast("Please choose delivery: Home or Stop Desk", true);
      return;
    }
    if (cart.length === 0) {
      showToast("Your cart is empty", true);
      return;
    }
    setSubmitting(true);
    const mode = deliveryMode;
    const fee = getDeliveryPrice(coWilaya, mode);
    const total = cartTotal + fee;
    const rawMessage = buildMessage(
      coName.trim(),
      coPhone.trim(),
      coWilaya,
      coCommune,
      coAddress.trim(),
      mode,
      fee,
      cart,
      total
    );
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(rawMessage)}`;
    // Open WhatsApp synchronously inside the click gesture when Cloud API is not configured
    // so the browser does not block the popup and the seller gets the order on one tap.
    const popup = autoSendConfigured ? null : window.open(waUrl, "_blank");
    setWaBlockedUrl(!autoSendConfigured && !popup ? waUrl : null);
    let orderNumber = "KV-" + Math.floor(Math.random() * 90000 + 10000);
    let deliveredDirectly = false;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: coName.trim(),
          phone: coPhone.trim(),
          wilaya: coWilaya,
          commune: coCommune,
          address: coAddress.trim(),
          deliveryMode: mode,
          deliveryFee: fee,
          rawMessage,
          items: cart.map((i) => ({
            productId: i.id,
            productName: i.name,
            price: i.price,
            qty: i.qty,
            size: i.size,
            color: i.color,
          })),
        }),
      });
      if (res.ok) {
        const created = await res.json();
        if (created.orderNumber) orderNumber = created.orderNumber;
      }
    } catch (e) {
      console.error("order submit failed, showing confirmation anyway", e);
    }

    // Notify the seller on WhatsApp (direct Cloud API send when configured)
    try {
      const notifyRes = await fetch("/api/orders/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, message: rawMessage }),
      });
      const notifyData = await notifyRes.json();
      deliveredDirectly = Boolean(notifyData.sent);
      if (!deliveredDirectly && autoSendConfigured && notifyData.whatsappUrl) {
        window.open(notifyData.whatsappUrl, "_blank");
      }
    } catch (e) {
      console.error("whatsapp notify failed", e);
    }

    setSentDirectly(deliveredDirectly);
    setPendingOrder({
      orderNumber,
      name: coName.trim(),
      phone: coPhone.trim(),
      wilaya: coWilaya,
      commune: coCommune,
      address: coAddress.trim(),
      total,
      deliveryMode: mode,
      deliveryFee: fee,
      rawMessage,
    });
    setCheckoutOpen(false);
    setConfirmedOpen(true);
    setCart([]);
    setSubmitting(false);
  };

  const continueShopping = () => {
    setConfirmedOpen(false);
    setPendingOrder(null);
    setCoName("");
    setCoPhone("");
    setCoWilaya("");
    setCoCommune("");
    setCoAddress("");
    setDeliveryMode("");
    setWaBlockedUrl(null);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const communes = coWilaya ? wilayasCommunes[coWilaya] ?? [] : [];
  const modalImage =
    (selectedColor && modalProduct?.colorImages?.[selectedColor]) || modalProduct?.image || "";
  const colorSwatch = (name: string): string => {
    const map: Record<string, string> = {
      Black: "#111",
      White: "#f5f5f5",
      "Navy Blue": "#1c4a63",
      Pink: "#e8a6bd",
      "Sky Blue": "#9ccdf0",
      "Dark Brown": "#3a2b26",
      Grey: "#b5b5b5",
    };
    return map[name] ?? "#888";
  };

  const renderSection = (cat: string, title: string, sub: string) => (
    <section className="section" id={cat}>
      <div className="section-head">
        <h2>{title}</h2>
        <div className="sub">{sub}</div>
      </div>
      <div className="products">
        {byCat(cat).map((p) => (
          <div key={p.id} className="product" onClick={() => openProductModal(p)}>
            <div className="product-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} loading="lazy" />
            </div>
            <div className="product-info">
              <div className="product-cat">{catLabels[cat]}</div>
              <h3>{p.name}</h3>
              <div className="price">{p.price} DA</div>
              {p.colorImages && Object.keys(p.colorImages).length > 0 && (
                <div className="card-swatches">
                  {Object.entries(p.colorImages).map(([colorName, imgUrl]) => (
                    <button
                      key={colorName}
                      type="button"
                      className="card-swatch"
                      title={colorName}
                      aria-label={colorName}
                      onClick={(e) => {
                        e.stopPropagation();
                        openProductModal(p, colorName);
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgUrl} alt={colorName} loading="lazy" />
                    </button>
                  ))}
                  <span className="card-swatch-label">
                    {Object.keys(p.colorImages).length} COLORS
                  </span>
                </div>
              )}
              <div className="prod-actions">
                <button
                  className="buy-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    quickBuy(p);
                  }}
                >
                  BUY NOW
                </button>
                <button
                  className="cart-icon-btn"
                  title="Add to cart"
                  onClick={(e) => {
                    e.stopPropagation();
                    quickAdd(p);
                  }}
                >
                  <ShoppingBag width={18} height={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <>
      <header>
        <button className="cart-btn" onClick={() => setCartOpen((v) => !v)}>
          CART (<span>{cartCount}</span>)
        </button>
        <div className="logo">
          KYVRO<span>.</span>
        </div>
        <button
          className={`menu-btn ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </header>

      <div className={`overlay ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(false)}></div>
      <nav className={`dropdown ${menuOpen ? "open" : ""}`}>
        <h4>Categories</h4>
        <a
          href="#hoodies"
          onClick={(e) => {
            e.preventDefault();
            goToCategory("hoodies");
          }}
        >
          Hoodies <small>Essentials</small>
        </a>
        <a
          href="#pants"
          onClick={(e) => {
            e.preventDefault();
            goToCategory("pants");
          }}
        >
          Pants <small>Cargo &amp; Street</small>
        </a>
        <a
          href="#ensemble"
          onClick={(e) => {
            e.preventDefault();
            goToCategory("ensemble");
          }}
        >
          Ensemble <small>Full Sets</small>
        </a>
      </nav>

      <section className={`hero ${shopOpen ? "hidden" : ""}`}>
        <div className="hero-tag">NEW COLLECTION 2026</div>
        <h1>
          REDEFINE YOUR <span className="yellow">WARDROBE</span> WITH
          <br />
          KYVRO
        </h1>
        <div className="hero-btns">
          <button className="btn primary" onClick={openShop}>
            SHOP NOW
          </button>
          <button className="btn" onClick={() => setMenuOpen(true)}>
            EXPLORE COLLECTION
          </button>
        </div>
      </section>

      <div className={`marquee ${shopOpen ? "hidden" : ""}`}>
        <div className="marquee-track">
          <span>NEW DROP</span>
          <span>•</span>
          <span>KYVRO 2026</span>
          <span>•</span>
          <span>STREETWEAR</span>
          <span>•</span>
          <span>LIMITED EDITION</span>
          <span>•</span>
          <span>NEW DROP</span>
          <span>•</span>
          <span>KYVRO 2026</span>
          <span>•</span>
          <span>STREETWEAR</span>
          <span>•</span>
          <span>LIMITED EDITION</span>
          <span>•</span>
        </div>
      </div>

      <div id="shopWrapper" className={shopOpen ? "active" : ""}>
        {renderSection("hoodies", "Hoodies", "ESSENTIALS")}
        {renderSection("pants", "Pants", "CARGO & STREET")}
        {renderSection("ensemble", "Ensemble", "FULL SETS")}
      </div>

      <footer>
        <div className="logo">
          KYVRO<span>.</span>
        </div>
        <p>Redefine your wardrobe. Streetwear for the bold.</p>
        <p>© 2026 KYVRO — All Rights Reserved</p>
      </footer>

      {/* CART DRAWER */}
      <div className={`cart ${cartOpen ? "open" : ""}`}>
        <button className="close-cart" onClick={() => setCartOpen(false)}>
          <X size={20} />
        </button>
        <h3>Your Cart</h3>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">Your cart is empty</div>
          ) : (
            cart.map((item) => {
              const colorStr = item.color ? ` / ${item.color}` : "";
              return (
                <div
                  key={`${item.id}-${item.size}-${item.color ?? "none"}`}
                  className="cart-item"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.name} />
                  <div className="ci-info">
                    <b>{item.name}</b>
                    <span>
                      Size: {item.size || "L"}
                      {colorStr}
                    </span>
                    <span className="ci-price">
                      {item.price} DA × {item.qty} = {item.price * item.qty} DA
                    </span>
                  </div>
                  <div className="ci-qty">
                    <button
                      className="qty-btn"
                      onClick={() => decQty(item.id, item.size, item.color)}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      className="qty-btn"
                      onClick={() => incQty(item.id, item.size, item.color)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="ci-remove"
                    onClick={() => removeItem(item.id, item.size, item.color)}
                  >
                    ✕
                  </button>
                </div>
              );
            })
          )}
        </div>
        <div className="cart-total">
          <span>Total</span>
          <span>{cartTotal} DA</span>
        </div>
        <button className="checkout-btn" onClick={openCheckout}>
          Checkout
        </button>
      </div>

      {/* PRODUCT MODAL */}
      <div
        className={`modal-overlay ${modalProduct ? "open" : ""}`}
        onClick={() => setModalProduct(null)}
      ></div>
      <div className={`product-modal ${modalProduct ? "open" : ""}`}>
        <button className="pm-close" onClick={() => setModalProduct(null)}>
          ✕
        </button>
        <div className="pm-img">
          {modalProduct && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={modalImage} alt={`${modalProduct.name} — ${selectedColor ?? ""}`} />
          )}
        </div>
        <div className="pm-info">
          <div className="pm-title">{modalProduct?.name}</div>
          <div className="pm-price">{modalProduct?.price} DA</div>
          <div className="pm-desc">
            {modalProduct?.description ||
              "Premium streetwear piece — high quality, comfort, limited drop. Made for those who move different."}
          </div>
          {modalProduct?.colors && modalProduct.colors.length > 0 && (
            <div>
              <div
                style={{
                  fontFamily: "'Space Grotesk',sans-serif",
                  fontSize: 11,
                  letterSpacing: 2,
                  color: "#999",
                  marginBottom: 10,
                  textTransform: "uppercase",
                }}
              >
                COLOR
              </div>
              {modalProduct.colorImages &&
              Object.keys(modalProduct.colorImages).length > 0 ? (
                <div className="pm-color-thumbs">
                  {modalProduct.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`pm-color-thumb ${selectedColor === c ? "active" : ""}`}
                      onClick={() => setSelectedColor(c)}
                      title={c}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={modalProduct.colorImages?.[c]} alt={c} />
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="pm-colors">
                  {modalProduct.colors.map((c) => (
                    <button
                      key={c}
                      className={`pm-color ${selectedColor === c ? "active" : ""}`}
                      onClick={() => setSelectedColor(c)}
                    >
                      <span
                        className="pm-swatch"
                        style={{ background: colorSwatch(c) }}
                      />
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <div>
            <div
              style={{
                fontFamily: "'Space Grotesk',sans-serif",
                fontSize: 11,
                letterSpacing: 2,
                color: "#999",
                marginBottom: 10,
              }}
            >
              SIZE
            </div>
            <div className="pm-sizes">
              {SIZES.map((s) => (
                <button
                  key={s}
                  className={`pm-size ${selectedSize === s ? "active" : ""}`}
                  onClick={() => setSelectedSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button className="pm-buy" onClick={addToCart}>
            ADD TO CART
          </button>
          <button className="pm-buy" style={{ background: "#e6e600", color: "#000" }} onClick={buyNow}>
            BUY NOW
          </button>
        </div>
      </div>

      {/* CHECKOUT */}
      <div className={`checkout-page ${checkoutOpen ? "open" : ""}`}>
        <div className="co-header">
          <button className="co-back" onClick={() => setCheckoutOpen(false)}>
            <ArrowLeft size={18} />
          </button>
          <h2>Checkout</h2>
        </div>
        <div className="co-container">
          <div className="co-card">
            <h3>👤 Customer Info</h3>
            <div className="co-field">
              <label>Full Name</label>
              <input
                type="text"
                value={coName}
                onChange={(e) => setCoName(e.target.value)}
                placeholder="e.g., Mohamed Ben Ali"
              />
            </div>
            <div className="co-field">
              <label>Phone Number</label>
              <input
                type="tel"
                value={coPhone}
                onChange={(e) => setCoPhone(e.target.value)}
                placeholder="0555123456"
              />
            </div>
            <div className="co-field">
              <label>Wilaya</label>
              <select
                value={coWilaya}
                onChange={(e) => {
                  setCoWilaya(e.target.value);
                  setCoCommune("");
                }}
              >
                <option value="">Select Wilaya</option>
                {Object.keys(wilayasCommunes).map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div className="co-field">
              <label>Commune</label>
              <select value={coCommune} onChange={(e) => setCoCommune(e.target.value)}>
                <option value="">{coWilaya ? "Select Commune" : "Select Wilaya first"}</option>
                {communes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="co-field">
              <label>Detailed Address</label>
              <input
                type="text"
                value={coAddress}
                onChange={(e) => setCoAddress(e.target.value)}
                placeholder="Neighborhood, building, house number..."
              />
            </div>
          </div>
          <div className="co-card">
            <h3>🚚 Delivery Type <span style={{ color: "#ef4444" }}>*</span></h3>
            <div className="delivery-options">
              <button
                type="button"
                className={`delivery-option ${deliveryMode === "home" ? "active" : ""}`}
                onClick={() => setDeliveryMode("home")}
              >
                <Home size={22} />
                <div className="delivery-text">
                  <b>Home Delivery</b>
                  <small>À domicile — to your door</small>
                </div>
                <span className="delivery-price">
                  {coWilaya ? `${getDeliveryPrice(coWilaya, "home")} DA` : "—"}
                </span>
              </button>
              <button
                type="button"
                className={`delivery-option ${deliveryMode === "desk" ? "active" : ""}`}
                onClick={() => setDeliveryMode("desk")}
              >
                <Building2 size={22} />
                <div className="delivery-text">
                  <b>Stop Desk</b>
                  <small>Office / Bureau pickup</small>
                </div>
                <span className="delivery-price">
                  {coWilaya ? `${getDeliveryPrice(coWilaya, "desk")} DA` : "—"}
                </span>
              </button>
            </div>
            {!coWilaya && (
              <p className="delivery-hint">Select your Wilaya above to see delivery prices.</p>
            )}
          </div>
          <div className="co-card">
            <h3>🛍 Order Summary</h3>
            <div>
              {cart.map((item) => {
                const colorStr = item.color ? ` / ${item.color}` : "";
                return (
                  <div
                    key={`co-${item.id}-${item.size}-${item.color ?? "none"}`}
                    className="co-summary-item"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image} alt={item.name} />
                    <div className="co-summary-info">
                      <b>{item.name}</b>
                      <span>
                        Size: {item.size || "L"}
                        {colorStr} × {item.qty}
                      </span>
                    </div>
                    <div className="co-summary-price">{item.price * item.qty} DA</div>
                  </div>
                );
              })}
            </div>
            <div className="co-delivery-row">
              <span>Delivery {deliveryMode ? `(${deliveryLabel(deliveryMode)})` : ""}</span>
              <span>{deliveryFee} DA</span>
            </div>
            <div className="co-subtotal">
              <span>Total</span>
              <span>{grandTotal} DA</span>
            </div>
          </div>
          <button className="co-submit" onClick={submitOrder} disabled={submitting}>
            {submitting ? "SENDING TO WHATSAPP..." : "Confirm & Send on WhatsApp"}
          </button>
          <p className="co-note">
            Your order is delivered straight to the seller on WhatsApp +213 799 74 69 56.
          </p>
        </div>
      </div>

      {/* CONFIRMED */}
      <div className={`confirmed-page ${confirmedOpen ? "open" : ""}`}>
        <button className="confirmed-close" onClick={continueShopping} aria-label="Close">
          <X size={20} />
        </button>
        <div className="confirm-icon">✓</div>
        <h2>
          Order <span className="green">Confirmed</span>
        </h2>
        <p className="confirm-sub">
          {sentDirectly
            ? "Your order has been received and sent directly to the seller on WhatsApp. We will contact you by phone to confirm."
            : "Your order has been received and sent to the seller on WhatsApp. We will contact you by phone to confirm."}
        </p>
        {waBlockedUrl && (
          <a
            href={waBlockedUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#25D366",
              fontFamily: "'Space Grotesk',sans-serif",
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 16,
              textDecoration: "underline",
            }}
          >
            WhatsApp didn&apos;t open? Tap here to send your order →
          </a>
        )}
        {pendingOrder && (
          <div className="confirm-order-box">
            <div className="row">
              <span>Order #</span>
              <span>{pendingOrder.orderNumber}</span>
            </div>
            <div className="row">
              <span>Name</span>
              <span>{pendingOrder.name}</span>
            </div>
            <div className="row">
              <span>Phone</span>
              <span>{pendingOrder.phone}</span>
            </div>
            <div className="row">
              <span>Wilaya</span>
              <span>{pendingOrder.wilaya}</span>
            </div>
            <div className="row">
              <span>Commune</span>
              <span>{pendingOrder.commune}</span>
            </div>
            <div className="row">
              <span>Address</span>
              <span>{pendingOrder.address}</span>
            </div>
            <div className="row">
              <span>Delivery</span>
              <span>
                {deliveryLabel(pendingOrder.deliveryMode)} ({pendingOrder.deliveryFee} DA)
              </span>
            </div>
            <div className="row total">
              <span>Total</span>
              <span>{pendingOrder.total} DA</span>
            </div>
          </div>
        )}
      </div>

      {toast && <div className={`toast ${toast.error ? "error" : ""}`}>{toast.msg}</div>}
    </>
  );
}
