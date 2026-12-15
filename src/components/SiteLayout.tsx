import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { request } from "../api/client";
import Icon from "./Icon";
import logo from "../assets/refa-optical-logo.png";
import { useCart } from "../stores/cart";
import { useSession } from "../stores/session";
const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const compactDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "Asia/Jakarta",
});
export default function SiteLayout() {
  const [menu, setMenu] = useState(false),
    [search, setSearch] = useState(false),
    [query, setQuery] = useState("");
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();
  useEffect(() => {
    try {
      const visitorKey = "refa-website-visitor-id";
      const recordedKey = "refa-website-visit-day";
      const dateParts = new Intl.DateTimeFormat("en-CA", {
        year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta",
      }).formatToParts(new Date());
      const dateValues = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]));
      const date = `${dateValues.year}-${dateValues.month}-${dateValues.day}`;
      if (localStorage.getItem(recordedKey) === date) return;
      let visitorId = localStorage.getItem(visitorKey);
      if (!visitorId) {
        visitorId = crypto.randomUUID();
        localStorage.setItem(visitorKey, visitorId);
      }
      void request<{ recorded: boolean }>("/analytics/visits", {
        method: "POST",
        body: JSON.stringify({ visitorId }),
      }).then(() => localStorage.setItem(recordedKey, date)).catch(() => undefined);
    } catch {
      // Analytics are best effort and must not interfere with store navigation.
    }
  }, [location.pathname]);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const count = useCart((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  const name = useSession((s) => s.name);
  const role = useSession((s) => s.role);
  const navigate = useNavigate();
  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate(`/collections?q=${encodeURIComponent(query)}`);
    setSearch(false);
  }
  return (
    <>
      <div className="announcement">
        Gratis konsultasi pemilihan frame · Temukan gaya yang terasa seperti
        Anda
      </div>
      <header className="site-header">
        <button
          className="icon-button mobile-menu-button"
          aria-label="Buka menu"
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? "close" : "menu"} />
        </button>
        <Link to="/" className="wordmark" aria-label="Refa Optical beranda">
          <img className="brand-image" src={logo} alt="" />
        </Link>
        <nav
          className={`main-nav ${menu ? "is-open" : ""}`}
          aria-label="Navigasi utama"
        >
          <NavLink to="/collections" onClick={() => setMenu(false)}>
            Belanja
          </NavLink>
          <a href="#footer" onClick={() => setMenu(false)}>
            Tentang
          </a>
        </nav>
        <div className="header-datetime" aria-label="Jam dan tanggal waktu Indonesia Barat">
          <time className="header-clock" dateTime={now.toISOString()}>{timeFormatter.format(now)} WIB</time>
          <time className="header-date header-date-full" dateTime={now.toISOString()}>{dateFormatter.format(now)}</time>
          <time className="header-date header-date-compact" dateTime={now.toISOString()}>{compactDateFormatter.format(now)}</time>
        </div>
        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Cari produk"
            onClick={() => setSearch(!search)}
          >
            <Icon name="search" />
          </button>
          <Link
            className="icon-button"
            aria-label={name ? "Kembali ke dashboard" : "Masuk atau daftar"}
            title={name ? "Kembali ke dashboard" : "Masuk atau daftar"}
            to={name ? (role === "admin" ? "/admin" : "/account") : "/login"}
          >
            <Icon name={name ? "home" : "user"} />
          </Link>
          <Link
            className="icon-button"
            aria-label={`Keranjang, ${count} item`}
            to="/cart"
          >
            <Icon name="bag" />
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
        </div>
        {search && (
          <form className="header-search" onSubmit={submit}>
            <Icon name="search" />
            <input
              autoFocus
              aria-label="Cari produk"
              placeholder="Cari frame favorit Anda"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="text-button">Cari</button>
          </form>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer" id="footer">
        <div className="footer-main">
          <div>
            <Link to="/" className="wordmark footer-wordmark" aria-label="Refa Optical beranda">
              <img className="brand-image" src={logo} alt="" />
            </Link>
            <p>
              Temukan frame yang membuat Anda merasa paling menjadi diri
              sendiri.
            </p>
          </div>

          <div>
            <strong>Bantuan</strong>
            <Link to="/account/orders">Pesanan saya</Link>
            <Link to="/account">Akun</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Refa Optical</span>
          <span>Dibuat untuk melihat lebih jelas.</span>
        </div>
      </footer>
    </>
  );
}
