"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, MapPin, ArrowLeft, X, List, LayoutGrid } from "lucide-react";
import { wilayaList, totalCommunes } from "@/lib/wilayas";

export default function WilayasPage() {
  const [selectedCode, setSelectedCode] = useState<string>("16"); // Alger par défaut
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const q = query.trim().toLowerCase();
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const filtered = useMemo(() => {
    if (!q) return wilayaList;
    const nq = normalize(q);
    return wilayaList
      .map((w) => {
        const wilayaMatch =
          normalize(w.name).includes(nq) ||
          normalize(w.arabic).includes(q) ||
          w.code.includes(nq) ||
          normalize(w.label).includes(nq);
        const communes = wilayaMatch
          ? w.communes
          : w.communes.filter(
              (c) => normalize(c.latin).includes(nq) || c.arabic.includes(q)
            );
        return communes.length > 0 ? { ...w, communes } : null;
      })
      .filter((w): w is (typeof wilayaList)[number] => w !== null);
  }, [q]);

  const selected = wilayaList.find((w) => w.code === selectedCode) ?? wilayaList[0];
  const matchCount = filtered.reduce((s, w) => s + w.communes.length, 0);

  return (
    <div className="wilayas-page">
      <header>
        <Link href="/" className="cart-btn" style={{ textDecoration: "none", display: "inline-block" }}>
          SHOP
        </Link>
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
        <h4>Navigation</h4>
        <Link href="/" onClick={() => setMenuOpen(false)}>
          Store <small>Home</small>
        </Link>
        <Link href="/wilayas" onClick={() => setMenuOpen(false)}>
          Wilayas <small>All Communes</small>
        </Link>
        <Link href="/admin" onClick={() => setMenuOpen(false)}>
          Orders <small>Admin</small>
        </Link>
      </nav>

      <section className="wilaya-hero">
        <div className="hero-tag">ALGÉRIE • 69 WILAYAS • {totalCommunes} COMMUNES</div>
        <h1>
          ALL <span className="yellow">WILAYAS</span> &amp; COMMUNES
        </h1>
        <p>Complete official list of every wilaya and every commune in Algeria.</p>
      </section>

      <div className="marquee">
        <div className="marquee-track">
          <span>69 WILAYAS</span><span>•</span>
          <span>{totalCommunes} COMMUNES</span><span>•</span>
          <span>ALL OFFICIAL NAMES</span><span>•</span>
          <span>KYVRO 2026</span><span>•</span>
          <span>69 WILAYAS</span><span>•</span>
          <span>{totalCommunes} COMMUNES</span><span>•</span>
          <span>ALL OFFICIAL NAMES</span><span>•</span>
          <span>KYVRO 2026</span><span>•</span>
        </div>
      </div>

      <main className="wilaya-main">
        <div className="wilaya-toolbar">
          <div className="wilaya-search">
            <Search size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a wilaya or commune (e.g. Alger, Oran, Hydra, Bir El Djir...)"
              aria-label="Search wilayas and communes"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>
          <div className="wilaya-toolbar-right">
            <span className="wilaya-count">{matchCount} COMMUNES</span>
            <button
              className={`wilaya-toggle ${showAll ? "active" : ""}`}
              onClick={() => setShowAll((v) => !v)}
            >
              {showAll ? <LayoutGrid size={16} /> : <List size={16} />}
              {showAll ? "SINGLE VIEW" : "SHOW ALL"}
            </button>
          </div>
        </div>

        {showAll || q ? (
          <div className="wilaya-all">
            {filtered.length === 0 ? (
              <div className="wilaya-empty">No wilaya or commune found for &quot;{query}&quot;</div>
            ) : (
              filtered.map((w) => (
                <div key={w.code} className="wilaya-block">
                  <div className="wilaya-block-head">
                    <div>
                      <span className="wilaya-code">{w.code}</span>
                      <h2>{w.name}</h2>
                      <span className="wilaya-ar">{w.arabic}</span>
                    </div>
                    <span className="wilaya-badge">{w.communes.length} COMMUNES</span>
                  </div>
                  <div className="commune-grid">
                    {w.communes.map((c) => (
                      <div key={c.latin} className="commune-card">
                        <MapPin size={13} className="commune-pin" />
                        <div className="commune-names">
                          <b>{c.latin}</b>
                          <small>{c.arabic}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="wilaya-layout">
            <aside className="wilaya-list">
              <div className="wilaya-list-title">69 WILAYAS</div>
              {wilayaList.map((w) => (
                <button
                  key={w.code}
                  className={`wilaya-item ${selectedCode === w.code ? "active" : ""}`}
                  onClick={() => setSelectedCode(w.code)}
                >
                  <span className="wilaya-item-code">{w.code}</span>
                  <span className="wilaya-item-name">
                    <b>{w.name}</b>
                    <small>{w.arabic}</small>
                  </span>
                  <span className="wilaya-item-count">{w.communes.length}</span>
                </button>
              ))}
            </aside>
            <section className="wilaya-detail">
              <div className="wilaya-detail-head">
                <div>
                  <div className="wilaya-detail-code">WILAYA {selected.code}</div>
                  <h2>{selected.name}</h2>
                  <div className="wilaya-detail-ar">{selected.arabic}</div>
                </div>
                <div className="wilaya-detail-stat">
                  <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: 44, color: "#e6e600", lineHeight: 1 }}>
                    {selected.communes.length}
                  </span>
                  <span>COMMUNES</span>
                </div>
              </div>
              <div className="commune-grid">
                {selected.communes.map((c) => (
                  <div key={c.latin} className="commune-card">
                    <MapPin size={13} className="commune-pin" />
                    <div className="commune-names">
                      <b>{c.latin}</b>
                      <small>{c.arabic}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <div style={{ marginTop: 32, textAlign: "center" }}>
          <Link href="/" className="confirm-btn" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <ArrowLeft size={16} /> BACK TO SHOP
          </Link>
        </div>
      </main>

      <footer>
        <div className="logo">
          KYVRO<span>.</span>
        </div>
        <p>Redefine your wardrobe. Streetwear for the bold.</p>
        <p>© 2026 KYVRO — All Rights Reserved</p>
      </footer>
    </div>
  );
}
