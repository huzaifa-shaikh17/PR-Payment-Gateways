import { useEffect, useMemo, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  PackageCheck,
  UserRound,
  X,
} from "lucide-react";
import { api } from "./api/client";
import { useAuth } from "./context/AuthContext";
import { useCart } from "./context/CartContext";
import { useConfig } from "./context/ConfigContext";
const money = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    n || 0,
  );
const imgFallback =
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80";
function Header() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const { mode } = useConfig();
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="announcement">
        COMPLIMENTARY SHIPPING ON ORDERS OVER $100 <span>·</span> EASY 7-DAY
        RETURNS
      </div>
      <header className="site-header">
        <div className="nav-inner">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setOpen(!open)}
          >
            <Menu size={20} />
          </button>
          <NavLink className="brandmark" to="/">
            SHOE TOWN<span>MEN'S</span>
          </NavLink>
          <nav className={open ? "nav-links nav-open" : "nav-links"}>
            <NavLink to="/shop">Shop all</NavLink>
            <a href="/shop?category=Sneakers">Sneakers</a>
            <a href="/shop?category=Formal">The formal edit</a>
            <NavLink to="/shop">Our approach</NavLink>
          </nav>
          <div className="nav-actions">
            <span className={`mode-tag ${mode === "live" ? "live" : ""}`}>
              {mode || "sandbox"}
            </span>
            {user ? (
              <Link className="icon-btn" title="Account" aria-label="Account" to="/account">
                <UserRound size={19} />
              </Link>
            ) : (
              <Link className="icon-btn" title="Sign in" to="/login">
                <UserRound size={19} />
              </Link>
            )}
            <Link className="bag-link" to="/cart">
              <ShoppingBag size={19} />
              <span>Bag ({count})</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div>
          <Link className="brandmark" to="/">
            SHOE TOWN<span>MEN'S</span>
          </Link>
          <p>
            Considered footwear.
            <br />
            Made for wherever the day takes you.
          </p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/shop">Shop all</Link>
          <Link to="/shop?category=Sneakers">Sneakers</Link>
          <Link to="/shop?category=Formal">Formal</Link>
        </div>
        <div>
          <b>Help</b>
          <Link to="/orders">Your orders</Link>
          <Link to="/account">Account</Link>
          <span>Shipping & returns</span>
        </div>
        <div className="newsletter">
          <b>A note from Shoe Town Men's</b>
          <p>
            New arrivals, thoughtful stories, and good things for your feet.
          </p>
          <div>
            <input placeholder="Your email address" />
            <button aria-label="Subscribe">
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2025 SHOE TOWN MEN'S</span>
        <span>MADE WITH INTENTION · WORN EVERYWHERE</span>
        <span>USD · EN</span>
      </div>
    </footer>
  );
}
function Shell({ children }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
function ProductCard({ shoe, index = 0 }) {
  return (
    <Link to={`/product/${shoe._id}`} className="product-card">
      <div
        className="product-photo"
        style={{
          "--tone": ["#eeece6", "#ebe8e2", "#e8e8e4", "#eee7df"][index % 4],
        }}
      >
        <img
          src={shoe.images?.[0] || imgFallback}
          onError={(e) => (e.currentTarget.src = imgFallback)}
        />
        <span className="photo-label">
          {index === 0 ? "BESTSELLER" : shoe.category.toUpperCase()}
        </span>
        <button
          className="favorite"
          onClick={(e) => {
            e.preventDefault();
            e.currentTarget.classList.toggle("hearted");
          }}
        >
          <Heart size={17} />
        </button>
        <span className="quick-view">
          Discover <ArrowUpRight size={14} />
        </span>
      </div>
      <div className="product-info">
        <div>
          <span className="product-brand">{shoe.brand}</span>
          <h3>{shoe.name}</h3>
        </div>
        <strong>{money(shoe.price)}</strong>
      </div>
      <div className="product-colors">
        {shoe.colors?.slice(0, 4).map((c) => (
          <span title={c} key={c} />
        ))}
      </div>
    </Link>
  );
}
function Home() {
  const [shoes, setShoes] = useState([]);
  useEffect(() => {
    api("/shoes?limit=4")
      .then((d) => setShoes(d.items))
      .catch(() => {});
  }, []);
  return (
    <Shell>
      <main>
        <section className="hero">
          <div className="hero-photo">
            <img src="https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=2000&q=90" />
            <div className="hero-grad" />
          </div>
          <div className="hero-copy">
            <span className="eyebrow light">
              THE EVERYDAY COLLECTION · 2025
            </span>
            <h1>
              Good shoes.
              <br />
              <i>Better days.</i>
            </h1>
            <p>
              Thoughtfully made footwear for the miles, moments, and everything
              in between.
            </p>
            <Link to="/shop" className="button button-light">
              Explore the collection <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-caption">
            <span>01 / 04</span>
            <span>DESIGNED FOR THE LONG WAY HOME</span>
            <span>SCROLL TO DISCOVER</span>
          </div>
        </section>
        <section className="intro section-pad">
          <span className="eyebrow">FEWER, BETTER THINGS</span>
          <h2>
            Find your <i>everyday.</i>
          </h2>
          <p>
            Good design doesn't ask for attention. It earns a place in your
            rotation, then stays there.
          </p>
        </section>
        <section className="featured section-pad">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MADE TO MOVE WITH YOU</span>
              <h2>The considered edit</h2>
            </div>
            <Link className="text-link" to="/shop">
              View all footwear <ArrowRight size={16} />
            </Link>
          </div>
          <div className="product-grid">
            {shoes.map((s, i) => (
              <ProductCard key={s._id} shoe={s} index={i} />
            ))}
          </div>
        </section>
        <section className="story">
          <div className="story-img">
            <img src="https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=1200&q=85" />
          </div>
          <div>
            <span className="eyebrow">BUILT WITH PURPOSE</span>
            <h2>
              Comfort you
              <br />
              <i>don't think about.</i>
            </h2>
            <p>
              Materials chosen for how they feel, wear, and live with you. No
              noise. Just the kind of comfort that makes one more block feel
              easy.
            </p>
            <Link to="/shop" className="text-link">
              Our approach <ArrowRight size={16} />
            </Link>
          </div>
        </section>
        <section className="promise">
          <div>
            <span>01</span>
            <h3>Thoughtful by design</h3>
            <p>Versatile silhouettes, made to outlast a season.</p>
          </div>
          <div>
            <span>02</span>
            <h3>Comfort comes first</h3>
            <p>All-day cushioning for wherever today leads.</p>
          </div>
          <div>
            <span>03</span>
            <h3>Easy returns</h3>
            <p>Take 7 days to make sure they feel like yours.</p>
          </div>
        </section>
      </main>
    </Shell>
  );
}
function Shop() {
  const [params, setParams] = useSearchParams();
  const [shoes, setShoes] = useState([]),
    [filters, setFilters] = useState({
      brands: [],
      categories: [],
      colors: [],
    }),
    [total, setTotal] = useState(0),
    [pages, setPages] = useState(0),
    [search, setSearch] = useState(params.get("search") || "");
  const query = useMemo(() => params.toString(), [params]);
  useEffect(() => {
    api("/shoes?" + query)
      .then((d) => {
        setShoes(d.items);
        setFilters(d.filters);
        setTotal(d.total);
        setPages(d.pages);
      })
      .catch(() => {});
  }, [query]);
  function set(k, v) {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete("page");
    setParams(p);
  }
  return (
    <Shell>
      <main className="shop-page">
        <div className="shop-title">
          <div>
            <span className="eyebrow">THE SHOE TOWN COLLECTION</span>
            <h1>
              Footwear, <i>considered.</i>
            </h1>
          </div>
          <span>{total} styles</span>
        </div>
        <div className="shop-tools">
          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              set("search", search);
            }}
          >
            <Search size={17} />
            <input
              placeholder="Search styles, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button>Search</button>
          </form>
          <div className="filters">
            <SlidersHorizontal size={16} />
            <select
              value={params.get("category") || ""}
              onChange={(e) => set("category", e.target.value)}
            >
              <option value="">All categories</option>
              {filters.categories.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={params.get("brand") || ""}
              onChange={(e) => set("brand", e.target.value)}
            >
              <option value="">All brands</option>
              {filters.brands.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={params.get("size") || ""}
              onChange={(e) => set("size", e.target.value)}
            >
              <option value="">All sizes</option>
              {Array.from({ length: 7 }, (_, i) => (
                <option key={i}>UK {i + 6}</option>
              ))}
            </select>
            <select
              value={params.get("color") || ""}
              onChange={(e) => set("color", e.target.value)}
            >
              <option value="">All colors</option>
              {filters.colors.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select
              value={params.get("sort") || "newest"}
              onChange={(e) => set("sort", e.target.value)}
            >
              <option value="newest">Recently added</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <input
              className="price-filter"
              type="number"
              placeholder="Min $"
              value={params.get("minPrice") || ""}
              onChange={(e) => set("minPrice", e.target.value)}
            />
            <input
              className="price-filter"
              type="number"
              placeholder="Max $"
              value={params.get("maxPrice") || ""}
              onChange={(e) => set("maxPrice", e.target.value)}
            />
          </div>
        </div>
        <div className="product-grid shop-grid">
          {shoes.map((s, i) => (
            <ProductCard shoe={s} index={i} key={s._id} />
          ))}
        </div>
        {!shoes.length && (
          <div className="empty-state">
            <h3>No styles found</h3>
            <p>Try changing your filters to find the right pair.</p>
            <button
              className="button button-dark"
              onClick={() => setParams({})}
            >
              Clear filters
            </button>
          </div>
        )}
        <div className="pagination">
          {Number(params.get("page") || 1) > 1 && (
            <button onClick={() => set("page", Number(params.get("page")) - 1)}>
              Previous
            </button>
          )}
          <span>
            Page {Number(params.get("page") || 1)} of {Math.max(1, pages)} · {total} styles
          </span>
          {Number(params.get("page") || 1) < pages && (
            <button
              onClick={() => set("page", Number(params.get("page") || 1) + 1)}
            >
              Next
            </button>
          )}
        </div>
      </main>
    </Shell>
  );
}
function Product() {
  const { id } = useParams(),
    [shoe, setShoe] = useState(null),
    [size, setSize] = useState(""),
    [color, setColor] = useState(""),
    [photo, setPhoto] = useState(0),
    [notice, setNotice] = useState("");
  const { add } = useCart();
  const { token } = useAuth();
  const go = useNavigate();
  useEffect(() => {
    api(`/shoes/${id}`)
      .then((s) => {
        setShoe(s);
        setColor(s.colors?.[0] || "");
      })
      .catch(() => {});
  }, [id]);
  if (!shoe)
    return (
      <Shell>
        <div className="loading">Finding your pair…</div>
      </Shell>
    );
  const variant = shoe.variants.find(
    (v) => v.size === size && v.color === color,
  );
  async function addBag() {
    try {
      if (!token) {
        go("/login?next=" + encodeURIComponent(location.pathname));
        return;
      }
      if (!size) throw Error("Select your size first.");
      await add(shoe._id, size, color);
      setNotice("Added to your bag.");
    } catch (e) {
      setNotice(e.message);
    }
  }
  return (
    <Shell>
      <main className="detail-page">
        <div className="breadcrumbs">
          <Link to="/">Home</Link> / <Link to="/shop">Footwear</Link> /{" "}
          {shoe.name}
        </div>
        <div className="detail-layout">
          <div className="gallery">
            <div className="gallery-main">
              <img src={shoe.images?.[photo] || imgFallback} />
              <span className="gallery-count">
                0{photo + 1} / 0{shoe.images?.length || 1}
              </span>
            </div>
            <div className="gallery-thumbs">
              {shoe.images?.map((im, i) => (
                <button
                  onClick={() => setPhoto(i)}
                  className={photo === i ? "active" : ""}
                  key={im}
                >
                  <img src={im} />
                </button>
              ))}
            </div>
          </div>
          <div className="detail-copy">
            <span className="eyebrow">
              {shoe.brand} · {shoe.category}
            </span>
            <h1>{shoe.name}</h1>
            <div className="detail-price">
              {money(shoe.price)} <span>USD</span>
            </div>
            <p>{shoe.description}</p>
            <div className="detail-rule" />
            <div className="selector-label">
              <b>Color</b>
              <span>{color}</span>
            </div>
            <div className="color-options">
              {shoe.colors.map((c) => (
                <button
                  key={c}
                  className={c === color ? "selected" : ""}
                  onClick={() => setColor(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="selector-label">
              <b>
                Size <span className="size-kind">UK</span>
              </b>
              <button
                className="size-guide"
                onClick={() =>
                  setNotice(
                    "UK size guide: UK 6 (US 7), UK 7 (US 8), UK 8 (US 9), UK 9 (US 10), UK 10 (US 11), UK 11 (US 12), UK 12 (US 13).",
                  )
                }
              >
                Size guide
              </button>
            </div>
            <div className="size-options">
              {["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11", "UK 12"].map(
                (s) => {
                  const v = shoe.variants.find(
                    (x) => x.size === s && x.color === color,
                  );
                  return (
                    <button
                      disabled={!v || v.stock < 1}
                      className={`${size === s ? "selected" : ""}`}
                      onClick={() => setSize(s)}
                      key={s}
                    >
                      {s.replace("UK ", "")}
                      {v?.stock > 0 && v.stock <= 2 && <i> {v.stock} left</i>}
                    </button>
                  );
                },
              )}
            </div>
            {size && (
              <div className={`stock-message ${variant?.stock ? "" : "out"}`}>
                {variant?.stock
                  ? variant.stock <= 2
                    ? `Only ${variant.stock} left in this size`
                    : "In stock — ready to ship"
                  : "Out of stock in this size"}
              </div>
            )}
            {notice && (
              <div className="notice">
                {notice}
                <button onClick={() => setNotice("")}>Ã—</button>
              </div>
            )}
            <button className="button button-dark full-btn" onClick={addBag}>
              Add to bag <ArrowRight size={16} />
            </button>
            <button
              className="button button-outline full-btn"
              onClick={async () => {
                await addBag();
                if (token && size) go("/checkout");
              }}
            >
              Buy now
            </button>
            <div className="shipping-note">
              Complimentary shipping on orders over $100
              <br />
              Easy 7-day returns from delivery
            </div>
            <div className="detail-accord">
              <details>
                <summary>
                  Details & materials <ChevronDown size={16} />
                </summary>
                <p>
                  {shoe.description} Carefully selected materials, considered
                  construction, and comfort designed for everyday wear.
                </p>
              </details>
              <details>
                <summary>
                  Shipping & returns <ChevronDown size={16} />
                </summary>
                <p>
                  Complimentary shipping on orders over $100. Eligible purchases
                  can be returned within 7 days of delivery.
                </p>
              </details>
            </div>
          </div>
        </div>
      </main>
    </Shell>
  );
}
function Login() {
  const { login, register } = useAuth(),
    go = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState("login"),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login(email, password);
      else await register(name, email, password);
      go(params.get("next") || "/shop");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell>
      <main className="auth-page">
        <div className="auth-card">
          <span className="eyebrow">WELCOME TO SHOE TOWN MEN'S</span>
          <h1>
            {mode === "login" ? "Good to see you." : "Make yourself at home."}
          </h1>
          <p>Sign in to pick up right where you left off.</p>
          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Sign in
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => setMode("register")}
            >
              Create account
            </button>
          </div>
          <form onSubmit={submit}>
            {mode === "register" && (
              <label>
                Your name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength="8"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <div className="error-msg">{error}</div>}
            <button disabled={busy} className="button button-dark full-btn">
              {busy
                ? "Please wait…"
                : mode === "login"
                  ? "Sign in"
                  : "Create account"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </main>
    </Shell>
  );
}
function Cart() {
  const { cart, update } = useCart();
  const subtotal =
      cart.items?.reduce((n, i) => n + i.shoe.price * i.qty, 0) || 0,
    ship = subtotal >= 100 || subtotal === 0 ? 0 : 9.95,
    tax = subtotal * 0.08;
  return (
    <Shell>
      <main className="cart-page">
        <span className="eyebrow">YOUR SELECTION</span>
        <h1>
          Your bag{" "}
          <span>({cart.items?.reduce((n, i) => n + i.qty, 0) || 0})</span>
        </h1>
        {!cart.items?.length ? (
          <div className="empty-state">
            <p>Your next everyday favorite is waiting.</p>
            <Link className="button button-dark" to="/shop">
              Explore footwear <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div>
              {cart.items.map((i, k) => (
                <div className="cart-item" key={k}>
                  <img src={i.shoe.images?.[0] || imgFallback} />
                  <div className="cart-item-info">
                    <span className="product-brand">{i.shoe.brand}</span>
                    <h3>{i.shoe.name}</h3>
                    <p>
                      {i.color} · {i.size}
                    </p>
                    <div className="qty-control">
                      <button onClick={() => update(i, i.qty - 1)}>
                        <Minus size={14} />
                      </button>
                      <span>{i.qty}</span>
                      <button onClick={() => update(i, i.qty + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                  <strong>{money(i.shoe.price * i.qty)}</strong>
                </div>
              ))}
            </div>
            <aside className="summary-card">
              <h3>Order summary</h3>
              <div>
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div>
                <span>Shipping</span>
                <span>{ship ? money(ship) : "Complimentary"}</span>
              </div>
              <div>
                <span>Estimated tax</span>
                <span>{money(tax)}</span>
              </div>
              <div className="summary-total">
                <b>Total</b>
                <b>{money(subtotal + ship + tax)}</b>
              </div>
              <p>Taxes calculated for demonstration at checkout.</p>
              <Link className="button button-dark full-btn" to="/checkout">
                Continue to checkout <ArrowRight size={16} />
              </Link>
              <Link className="continue-link" to="/shop">
                Continue exploring
              </Link>
            </aside>
          </div>
        )}
      </main>
    </Shell>
  );
}
function Checkout() {
  const { token, user } = useAuth(),
    { cart, clear } = useCart(),
    config = useConfig(),
    go = useNavigate();
  const [address, setAddress] = useState({
      name: user?.name || "",
      phone: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      country: "",
    }),
    [error, setError] = useState(""),
    [order, setOrder] = useState(null),
    [complete, setComplete] = useState(null);
  const fields = [
    ["name", "Full name"],
    ["phone", "Phone"],
    ["address", "Street address"],
    ["city", "City"],
    ["state", "State / region"],
    ["postalCode", "Postal code"],
    ["country", "Country"],
  ];
  const minimumLength = {
    name: 2,
    phone: 5,
    address: 3,
    city: 2,
    state: 2,
    postalCode: 3,
    country: 2,
  };
  function validateAddress() {
    const invalid = fields.find(
      ([key]) => (address[key] || "").trim().length < minimumLength[key],
    );
    if (invalid) {
      setError(`Please enter a valid ${invalid[1].toLowerCase()} before paying.`);
      return false;
    }
    return true;
  }
  if (!token)
    return (
      <Shell>
        <div className="auth-page">
          <div className="auth-card">
            <h2>Sign in to check out</h2>
            <Link className="button button-dark" to="/login?next=%2Fcheckout">
              Sign in <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </Shell>
    );
  async function createOrder() {
    setError("");
    const key =
      localStorage.getItem("forma_checkout_key") || crypto.randomUUID();
    localStorage.setItem("forma_checkout_key", key);
    const d = await api("/payments/create-order", {
      token,
      method: "POST",
      body: JSON.stringify({ idempotencyKey: key }),
    });
    setOrder(d);
    return d.orderId;
  }
  async function captureOrder(data) {
    try {
      const d = await api("/payments/capture-order", {
        token,
        method: "POST",
        body: JSON.stringify({
          orderID: data.orderID,
          shippingAddress: Object.fromEntries(
            fields.map(([key]) => [key, address[key].trim()]),
          ),
        }),
      });
      setComplete(d.order);
      localStorage.removeItem("forma_checkout_key");
      await clear();
      go(`/orders/${d.order._id}?success=1`);
    } catch (e) {
      setError(e.message);
      throw e;
    }
  }
  const subtotal =
    cart.items?.reduce((n, i) => n + i.shoe.price * i.qty, 0) || 0;
  return (
    <Shell>
      <main className="checkout-page">
        <div className="checkout-heading">
          <span className="eyebrow">ALMOST YOURS</span>
          <h1>Checkout</h1>
        </div>
        {!cart.items?.length ? (
          <div className="empty-state">
            Your bag is empty. <Link to="/shop">Find your pair.</Link>
          </div>
        ) : (
          <div className="checkout-layout">
            <section>
              <h2>Shipping address</h2>
              <p>Where should we send your Shoe Town Men's order?</p>
              <div className="address-grid">
                {fields.map(([k, l]) => (
                  <label key={k} className={k === "address" ? "wide" : ""}>
                    {l}
                    <input
                      required
                      value={address[k]}
                      onChange={(e) =>
                        setAddress({ ...address, [k]: e.target.value })
                      }
                    />
                  </label>
                ))}
              </div>
              <h2 className="payment-heading">Payment</h2>
              <div className="paypal-box">
                <p>Secure payment, powered by PayPal</p>
                {config.clientId ? (
                  <PayPalScriptProvider
                    options={{
                      clientId: config.clientId,
                      currency: "USD",
                      intent: "capture",
                    }}
                  >
                    <PayPalButtons
                      style={{
                        layout: "vertical",
                        label: "paypal",
                        shape: "rect",
                      }}
                      createOrder={createOrder}
                      onClick={(_data, actions) => {
                        if (!validateAddress()) return actions.reject();
                        setError("");
                        return actions.resolve();
                      }}
                      onApprove={captureOrder}
                      onCancel={async (d) => {
                        if (order?.orderId)
                          await api("/payments/cancel-order", {
                            token,
                            method: "POST",
                            body: JSON.stringify({ orderID: order.orderId }),
                          }).catch(() => {});
                        go("/payment/cancelled");
                      }}
                      onError={(e) => {
                        setError(
                          e.message ||
                            "PayPal could not start. Please try again.",
                        );
                      }}
                    />
                  </PayPalScriptProvider>
                ) : (
                  <div className="error-msg">
                    PayPal is not configured. Add your sandbox Client ID to the
                    server environment.
                  </div>
                )}
              </div>
              {error && <div className="error-msg">{error}</div>}
            </section>
            <aside className="summary-card">
              <h3>Your order</h3>
              {cart.items.map((i, k) => (
                <div className="checkout-item" key={k}>
                  <img src={i.shoe.images?.[0] || imgFallback} />
                  <div>
                    <b>{i.shoe.name}</b>
                    <span>
                      {i.size} · {i.color} · Qty {i.qty}
                    </span>
                  </div>
                  <span>{money(i.shoe.price * i.qty)}</span>
                </div>
              ))}
              <div>
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div>
                <span>Shipping</span>
                <span>
                  {subtotal >= 100
                    ? "Complimentary"
                    : money(subtotal ? 9.95 : 0)}
                </span>
              </div>
              <div>
                <span>Estimated tax</span>
                <span>{money(subtotal * 0.08)}</span>
              </div>
              <div className="summary-total">
                <b>Total</b>
                <b>
                  {money(
                    order?.amounts?.total ||
                      subtotal +
                        (subtotal >= 100 ? 0 : subtotal ? 9.95 : 0) +
                        subtotal * 0.08,
                  )}
                </b>
              </div>
              <p>Final price is confirmed securely by the store server.</p>
            </aside>
          </div>
        )}
      </main>
    </Shell>
  );
}
function Account() {
  const { user, ready, logout } = useAuth();
  const go = useNavigate();
  async function signOut() {
    await logout();
    go("/");
  }
  if (!ready)
    return (
      <Shell>
        <div className="loading">Loading your account…</div>
      </Shell>
    );
  if (!user)
    return (
      <Shell>
        <main className="account-page">
          <span className="eyebrow">YOUR SHOE TOWN ACCOUNT</span>
          <h1>Your account</h1>
          <section className="account-card account-signin">
            <h2>Sign in to your account</h2>
            <p>View your orders, track deliveries, and manage returns.</p>
            <Link className="button button-dark" to="/login?next=%2Faccount">
              Sign in <ArrowRight size={16} />
            </Link>
          </section>
        </main>
      </Shell>
    );
  return (
    <Shell>
      <main className="account-page">
        <span className="eyebrow">YOUR SHOE TOWN ACCOUNT</span>
        <div className="account-heading">
          <div>
            <h1>Welcome back, {user.name}.</h1>
            <p>Manage your orders and account from one place.</p>
          </div>
          <button className="button button-outline" onClick={signOut}>
            <LogOut size={16} /> Sign out
          </button>
        </div>
        <section className="account-card account-profile">
          <div className="account-avatar"><UserRound size={23} /></div>
          <div>
            <span className="product-brand">ACCOUNT DETAILS</span>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
          </div>
          <span className="account-role">{user.role === "admin" ? "Administrator" : "Customer"}</span>
        </section>
        <div className="account-links">
          <Link className="account-card account-link-card" to="/orders">
            <span className="account-link-icon"><PackageCheck size={21} /></span>
            <span><b>Orders & returns</b><small>Track orders and request a return</small></span>
            <ArrowRight size={17} />
          </Link>
          {user.role === "admin" && (
            <Link className="account-card account-link-card" to="/admin">
              <span className="account-link-icon"><LayoutDashboard size={21} /></span>
              <span><b>Store administration</b><small>Manage orders, products, and reports</small></span>
              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      </main>
    </Shell>
  );
}

function Orders() {
  const { token } = useAuth(),
    [orders, setOrders] = useState([]),
    [err, setErr] = useState("");
  useEffect(() => {
    if (token)
      api("/orders", { token })
        .then(setOrders)
        .catch((e) => setErr(e.message));
  }, [token]);
  return (
    <Shell>
      <main className="orders-page">
        <span className="eyebrow">YOUR SHOE TOWN MEN'S ACCOUNT</span>
        <h1>Orders & returns</h1>
        {err && (
          <div className="error-msg">
            {err} <Link to="/login">Sign in</Link>
          </div>
        )}
        {!token ? (
          <Link className="button button-dark" to="/login">
            Sign in to see orders
          </Link>
        ) : !orders.length ? (
          <div className="empty-state">
            <p>No orders yet. Good things are ahead.</p>
            <Link to="/shop" className="button button-dark">
              Explore footwear
            </Link>
          </div>
        ) : (
          <div className="order-list">
            {orders.map((o) => (
              <div className="order-row" key={o._id}>
                <div>
                  <span className="product-brand">
                    ORDER · {o._id.slice(-8).toUpperCase()}
                  </span>
                  <h3>{new Date(o.createdAt).toLocaleDateString()}</h3>
                  <p>
                    {o.items.length} styles · {money(o.amounts.total)}
                  </p>
                </div>
                <span
                  className={`status status-${o.paymentStatus.toLowerCase()}`}
                >
                  {o.paymentStatus}
                </span>
                <Link className="text-link" to={`/orders/${o._id}`}>
                  View order <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </Shell>
  );
}
function Invoice() {
  const { id } = useParams(),
    { token } = useAuth();
  const [order, setOrder] = useState(null),
    [error, setError] = useState(""),
    [reason, setReason] = useState("");
  useEffect(() => {
    if (token)
      api(`/orders/${id}`, { token })
        .then(setOrder)
        .catch((e) => setError(e.message));
  }, [id, token]);
  async function refund() {
    try {
      const d = await api("/payments/refund", {
        token,
        method: "POST",
        body: JSON.stringify({ orderId: id, reason }),
      });
      setOrder(d.order);
      setError("Return request submitted.");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <Shell>
      <main className="invoice-page">
        <span className="eyebrow">ORDER DETAILS</span>
        {!order ? (
          <div className="loading">{error || "Loading your order…"}</div>
        ) : (
          <>
            <div className="invoice-head">
              <div>
                <h1>
                  {new URLSearchParams(location.search).has("success")
                    ? "Thank you. Your order is confirmed."
                    : "Your order"}
                </h1>
                <p>
                  Order #{order._id.slice(-10).toUpperCase()} · placed{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`status status-${order.paymentStatus.toLowerCase()}`}
              >
                {order.paymentStatus}
              </span>
            </div>
            <div className="invoice-card">
              <h2>Items</h2>
              {order.items.map((i, k) => (
                <div className="cart-item" key={k}>
                  <img src={i.image || imgFallback} />
                  <div className="cart-item-info">
                    <h3>{i.name}</h3>
                    <p>
                      {i.color} · {i.size} · Qty {i.qty}
                    </p>
                  </div>
                  <strong>{money(i.price * i.qty)}</strong>
                </div>
              ))}
              <div className="summary-total">
                <b>Total paid</b>
                <b>{money(order.amounts.total)}</b>
              </div>
            </div>
            <div className="invoice-two">
              <div className="invoice-card">
                <h2>Shipping to</h2>
                <p>
                  {order.shippingAddress?.name}
                  <br />
                  {order.shippingAddress?.address}
                  <br />
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
                  {order.shippingAddress?.postalCode}
                  <br />
                  {order.shippingAddress?.country}
                </p>
              </div>
              <div className="invoice-card">
                <h2>Payment & fulfillment</h2>
                <p>
                  PayPal order: {order.paypalOrderId || "—"}
                  <br />
                  Capture: {order.captureId || "—"}
                  <br />
                  Payment: {order.paymentStatus}
                  <br />
                  Fulfillment: {order.fulfillmentStatus}
                  <br />
                  Tracking: {order.trackingNumber || "Not shipped yet"}
                </p>
              </div>
            </div>
            {order.paymentStatus === "SUCCESS" && (
              <div className="return-box">
                <h2>Need to return something?</h2>
                <p>
                  Request a return within 7 days of delivery. Our team will
                  review and process your refund.
                </p>
                <input
                  placeholder="Reason for return"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <button className="button button-outline" onClick={refund}>
                  Request a return
                </button>
                {order.refund?.status && (
                  <span className="status">Return: {order.refund.status}</span>
                )}
              </div>
            )}
            {error && <div className="notice">{error}</div>}
          </>
        )}
      </main>
    </Shell>
  );
}
function PaymentResult({ state }) {
  return (
    <Shell>
      <main className="result-page">
        <div className="result-icon">
          {state === "success" ? (
            <Check />
          ) : state === "cancelled" ? (
            <X />
          ) : (
            <span>!</span>
          )}
        </div>
        <span className="eyebrow">PAYMENT {state.toUpperCase()}</span>
        <h1>
          {state === "success"
            ? "You're all set."
            : state === "cancelled"
              ? "Checkout paused."
              : "That didn't go through."}
        </h1>
        <p>
          {state === "success"
            ? "Your order is confirmed. We'll take it from here."
            : state === "cancelled"
              ? "No payment was made. Your bag is right where you left it."
              : "Your payment could not be completed. Please try again or choose another method."}
        </p>
        <div>
          <Link
            className="button button-dark"
            to={state === "success" ? "/orders" : "/checkout"}
          >
            {state === "success" ? "View your order" : "Return to checkout"}{" "}
            <ArrowRight size={16} />
          </Link>
          <Link className="text-link" to="/shop">
            Continue exploring
          </Link>
        </div>
      </main>
    </Shell>
  );
}
function Admin() {
  const { token, user } = useAuth(),
    [tab, setTab] = useState("Overview"),
    [stats, setStats] = useState(null),
    [rows, setRows] = useState([]),
    [shoes, setShoes] = useState([]),
    [product, setProduct] = useState({
      name: "",
      brand: "",
      category: "Sneakers",
      description: "",
      price: "",
      images: "",
      colors: "",
      sizes: "UK 6, UK 7, UK 8, UK 9, UK 10",
      stock: "10",
    }),
    [error, setError] = useState(""),
    [rowsBusy, setRowsBusy] = useState(false),
    [inventoryBusy, setInventoryBusy] = useState(false),
    [editingShoe, setEditingShoe] = useState(null),
    [editDetails, setEditDetails] = useState(null),
    [editVariants, setEditVariants] = useState([]),
    [savingEdit, setSavingEdit] = useState(false);
  const tabs = [
    "Overview",
    "Payments",
    "Orders",
    "Refunds",
    "Failed payments",
    "Inventory",
    "Reports",
  ];
  async function reloadShoes() {
    setInventoryBusy(true);
    try {
      setShoes(await api("/admin/shoes", { token }));
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setInventoryBusy(false);
    }
  }
  function startEdit(shoe) {
    setEditingShoe(shoe);
    setEditDetails({
      name: shoe.name || "",
      brand: shoe.brand || "",
      category: shoe.category || "Sneakers",
      description: shoe.description || "",
      price: String(shoe.price),
      images: (shoe.images || []).join("\n"),
      colors: (shoe.colors || []).join(", "),
    });
    setEditVariants(shoe.variants.map((variant) => ({ ...variant })));
    setError("");
  }
  async function saveEdit(e) {
    e.preventDefault();
    if (!Number.isFinite(Number(editDetails.price)) || Number(editDetails.price) < 0) {
      setError("Enter a valid product price.");
      return;
    }
    if (editVariants.some((v) => !v.size.trim() || !v.color.trim() || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0)) {
      setError("Every variant needs a size, color, and non-negative whole-number stock value.");
      return;
    }
    const colors = editDetails.colors.split(",").map((x) => x.trim()).filter(Boolean);
    if (!colors.length || !editVariants.length) {
      setError("Add at least one color and one size variant.");
      return;
    }
    setSavingEdit(true);
    setError("");
    try {
      await api(`/admin/shoes/${editingShoe._id}`, {
        token,
        method: "PUT",
        body: JSON.stringify({
          name: editDetails.name.trim(),
          brand: editDetails.brand.trim(),
          category: editDetails.category,
          description: editDetails.description.trim(),
          price: Number(editDetails.price),
          images: editDetails.images.split(/[\n,]/).map((x) => x.trim()).filter(Boolean),
          colors,
          variants: editVariants.map((v) => ({
            size: v.size.trim(),
            color: v.color.trim(),
            stock: Number(v.stock),
          })),
        }),
      });
      setEditingShoe(null);
      setEditDetails(null);
      await reloadShoes();
    } catch (e) {
      setError(e.message);
    } finally {
      setSavingEdit(false);
    }
  }
  async function addProduct(e) {
    e.preventDefault();
    setError("");
    const colors = product.colors.split(",").map((x) => x.trim()).filter(Boolean);
    const sizes = product.sizes.split(",").map((x) => x.trim()).filter(Boolean);
    if (!colors.length || !sizes.length) {
      setError("Enter at least one color and one size.");
      return;
    }
    try {
      await api("/admin/shoes", {
        token,
        method: "POST",
        body: JSON.stringify({
          name: product.name.trim(),
          brand: product.brand.trim(),
          category: product.category,
          description: product.description.trim(),
          price: Number(product.price),
          images: product.images.split(/[,\n]/).map((x) => x.trim()).filter(Boolean),
          colors,
          variants: sizes.flatMap((size) => colors.map((color) => ({
            size,
            color,
            stock: Number(product.stock),
          }))),
        }),
      });
      setProduct({ name: "", brand: "", category: "Sneakers", description: "", price: "", images: "", colors: "", sizes: "UK 6, UK 7, UK 8, UK 9, UK 10", stock: "10" });
      await reloadShoes();
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if (user?.role === "admin") {
      api("/admin/stats", { token })
        .then(setStats)
        .catch((e) => setError(e.message));
      reloadShoes();
    }
  }, [token, user]);
  useEffect(() => {
    if (!user || user.role !== "admin") return;
    setRowsBusy(false);
    const path =
      tab === "Payments"
        ? "/admin/payments"
        : tab === "Refunds"
          ? "/admin/refunds"
          : tab === "Failed payments"
            ? "/admin/failed-payments"
            : tab === "Orders"
              ? "/admin/payments"
              : null;
    if (path) {
      let active = true;
      setRows([]);
      setRowsBusy(true);
      setError("");
      api(path, { token })
        .then((data) => { if (active) setRows(data); })
        .catch((e) => { if (active) setError(e.message); })
        .finally(() => { if (active) setRowsBusy(false); });
      return () => { active = false; };
    }
  }, [tab, user, token]);
  if (!user || user.role !== "admin")
    return (
      <Shell>
        <main className="orders-page">
          <h1>Store dashboard</h1>
          <p>Admin access required.</p>
          <Link to="/login" className="button button-dark">
            Sign in
          </Link>
        </main>
      </Shell>
    );
  return (
    <Shell>
      <main className="admin-page">
        <span className="eyebrow">SHOE TOWN MEN'S OPERATIONS</span>
        <h1>Store dashboard</h1>
        <div className="admin-tabs">
          {tabs.map((t) => (
            <button
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        {error && <div className="error-msg">{error}</div>}
        {tab === "Overview" && (
          <>
            <div className="stats-grid">
              {[
                ["Gross revenue", money(stats?.revenue)],
                ["Orders", stats?.orders || 0],
                ["Refunds", stats?.refunds || 0],
                [
                  "Top seller",
                  stats?.top?.[0]
                    ? `${stats.top[0]._id} · ${stats.top[0].units} sold`
                    : "—",
                ],
              ].map(([a, b]) => (
                <div className="stat-card" key={a}>
                  <span>{a}</span>
                  <strong>{b}</strong>
                </div>
              ))}
            </div>
            <p className="report-links">
              <a
                href="/api/admin/reports/payments.csv"
                onClick={(e) => download(e, token, "payments")}
              >
                Download payments CSV
              </a>
              <a
                href="/api/admin/reports/refunds.csv"
                onClick={(e) => download(e, token, "refunds")}
              >
                Download refunds CSV
              </a>
            </p>
          </>
        )}
        {tab === "Reports" && (
          <section>
            <h2>Download reports</h2>
            <p>Export payment and return activity for reconciliation.</p>
            <p className="report-links">
              <a href="/api/admin/reports/payments.csv" onClick={(e) => download(e, token, "payments")}>Download payments CSV</a>
              <a href="/api/admin/reports/refunds.csv" onClick={(e) => download(e, token, "refunds")}>Download refunds CSV</a>
            </p>
          </section>
        )}
        {tab === "Inventory" && (
          <>
          <form className="admin-product-form" onSubmit={addProduct}>
            <h2>Add a product</h2>
            <div className="admin-product-grid">
              <label>Product name<input required value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} /></label>
              <label>Brand<input required value={product.brand} onChange={(e) => setProduct({ ...product, brand: e.target.value })} /></label>
              <label>Category<select value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })}>{["Sneakers", "Formal", "Boots", "Sandals", "Sports/Running", "Loafers"].map((x) => <option key={x}>{x}</option>)}</select></label>
              <label>Price (USD)<input required type="number" min="0" step="0.01" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value })} /></label>
              <label>Colors (comma separated)<input required placeholder="Black, White" value={product.colors} onChange={(e) => setProduct({ ...product, colors: e.target.value })} /></label>
              <label>Sizes (comma separated)<input required placeholder="UK 6, UK 7, UK 8" value={product.sizes} onChange={(e) => setProduct({ ...product, sizes: e.target.value })} /></label>
              <label>Stock per size and color<input required type="number" min="0" step="1" value={product.stock} onChange={(e) => setProduct({ ...product, stock: e.target.value })} /></label>
              <label>Image URLs (comma or line separated)<input placeholder="https://..." value={product.images} onChange={(e) => setProduct({ ...product, images: e.target.value })} /></label>
              <label className="wide">Description<textarea rows="3" value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} /></label>
            </div>
            <button className="button button-dark" type="submit">Add product</button>
          </form>
          {editingShoe && (
            <form className="admin-product-form" onSubmit={saveEdit}>
              <div className="admin-editor-heading">
                <div>
                  <span className="product-brand">EDIT INVENTORY</span>
                  <h2>{editingShoe.name}</h2>
                </div>
                <button type="button" className="admin-edit" onClick={() => { setEditingShoe(null); setEditDetails(null); }}>Cancel</button>
              </div>
              <div className="admin-product-grid">
                <label>Product name<input required value={editDetails.name} onChange={(e) => setEditDetails({ ...editDetails, name: e.target.value })} /></label>
                <label>Brand<input required value={editDetails.brand} onChange={(e) => setEditDetails({ ...editDetails, brand: e.target.value })} /></label>
                <label>Category<select value={editDetails.category} onChange={(e) => setEditDetails({ ...editDetails, category: e.target.value })}>{["Sneakers", "Formal", "Boots", "Sandals", "Sports/Running", "Loafers"].map((x) => <option key={x}>{x}</option>)}</select></label>
                <label>Price (USD)<input type="number" min="0" step="0.01" required value={editDetails.price} onChange={(e) => setEditDetails({ ...editDetails, price: e.target.value })} /></label>
                <label>Colors (comma separated)<input required value={editDetails.colors} onChange={(e) => setEditDetails({ ...editDetails, colors: e.target.value })} /></label>
                <label className="wide">Image URLs (one per line; first is the main image)<textarea rows="3" placeholder="https://..." value={editDetails.images} onChange={(e) => setEditDetails({ ...editDetails, images: e.target.value })} /></label>
                <label className="wide">Description<textarea rows="4" value={editDetails.description} onChange={(e) => setEditDetails({ ...editDetails, description: e.target.value })} /></label>
              </div>
              {editDetails.images.split(/[\n,]/).map((url) => url.trim()).filter(Boolean).length > 0 && (
                <div className="admin-image-preview">
                  {editDetails.images.split(/[\n,]/).map((url) => url.trim()).filter(Boolean).map((url, index) => (
                    <img key={`${url}-${index}`} src={url} alt={`Product preview ${index + 1}`} />
                  ))}
                </div>
              )}
              <div className="admin-variant-heading">
                <strong>Sizes and stock</strong>
                <button type="button" className="admin-edit" onClick={() => setEditVariants((current) => [...current, { size: "", color: editDetails.colors.split(",")[0]?.trim() || "", stock: 0 }])}>Add size variant</button>
              </div>
              <div className="admin-variant-grid">
                {editVariants.map((variant, index) => (
                  <div className="admin-variant-edit" key={`${variant.size}-${variant.color}-${index}`}>
                    <label>Size<input required value={variant.size} onChange={(e) => setEditVariants((current) => current.map((v, i) => i === index ? { ...v, size: e.target.value } : v))} /></label>
                    <label>Color<input required value={variant.color} onChange={(e) => setEditVariants((current) => current.map((v, i) => i === index ? { ...v, color: e.target.value } : v))} /></label>
                    <label>Stock<input aria-label={`${variant.size} ${variant.color} stock`} type="number" min="0" step="1" required value={variant.stock} onChange={(e) => setEditVariants((current) => current.map((v, i) => i === index ? { ...v, stock: e.target.value } : v))} /></label>
                    <button type="button" className="admin-edit" onClick={() => setEditVariants((current) => current.filter((_, i) => i !== index))}>Remove</button>
                  </div>
                ))}
              </div>
              <button className="button button-dark" type="submit" disabled={savingEdit}>
                {savingEdit ? "Saving…" : "Save changes"}
              </button>
            </form>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Shoe</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Low stock variants</th>
                  <th>Edit</th>
                </tr>
              </thead>
              <tbody>
                {inventoryBusy && <tr><td colSpan="6">Loading inventory…</td></tr>}
                {!inventoryBusy && !shoes.length && <tr><td colSpan="6">No products yet. Add your first product above.</td></tr>}
                {!inventoryBusy && shoes.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.brand}</td>
                    <td>{s.category}</td>
                    <td>{money(s.price)}</td>
                    <td>
                      {(s.variants || [])
                        .filter((v) => v.stock < 3)
                        .map((v) => `${v.size}/${v.color}: ${v.stock}`)
                        .join(", ") || "Healthy"}
                    </td>
                    <td>
                      <button className="admin-edit" onClick={() => startEdit(s)}>
                        Edit full product
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
        {["Payments", "Orders", "Refunds", "Failed payments"].includes(tab) && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Fulfillment</th>
                  <th>Tracking / action</th>
                </tr>
              </thead>
              <tbody>
                {rowsBusy && <tr><td colSpan="6">Loading {tab.toLowerCase()}…</td></tr>}
                {!rowsBusy && !rows.length && <tr><td colSpan="6">No {tab.toLowerCase()} to show.</td></tr>}
                {!rowsBusy && rows.map((o) => (
                  <tr key={o._id}>
                    <td>{o._id.slice(-8).toUpperCase()}</td>
                    <td>{o.user?.email || "Customer"}</td>
                    <td>{money(o.amounts?.total)}</td>
                    <td>{o.paymentStatus}</td>
                    <td>{o.fulfillmentStatus}</td>
                    <td>
                      {tab === "Orders" || tab === "Refunds" ? (
                        <AdminActions
                          order={o}
                          token={token}
                          reload={() =>
                            api(
                              tab === "Refunds"
                                ? "/admin/refunds"
                                : "/admin/payments",
                              { token },
                            ).then(setRows)
                          }
                        />
                      ) : (
                        o.failureReason || o.captureId || "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </Shell>
  );
}
async function download(e, _sessionMarker, type) {
  e.preventDefault();
  try {
    const r = await fetch(`/api/admin/reports/${type}.csv`, {
      credentials: "include",
    });
    if (!r.ok) throw Error("Unable to download report.");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await r.blob());
    a.download = `${type}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  } catch (e) {
    alert(e.message);
  }
}
function AdminActions({ order, token, reload }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
  async function update(status, tracking = undefined) {
    setBusy(true);
    setError("");
    try {
      await api(`/admin/orders/${order._id}/status`, {
        token,
        method: "PUT",
        body: JSON.stringify({ status, trackingNumber: tracking }),
      });
      await reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function refund() {
    setBusy(true);
    setError("");
    try {
      await api(`/admin/orders/${order._id}/refund`, {
        token,
        method: "POST",
        body: JSON.stringify({}),
      });
      await reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
    <div className="admin-actions">
      {order.fulfillmentStatus === "PROCESSING" && (
        <>
          <input aria-label="Tracking number" className="admin-tracking-input" placeholder="Tracking number (optional)" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} />
          <button disabled={busy} onClick={() => update("SHIPPED", trackingNumber)}>{busy ? "Saving…" : "Mark shipped"}</button>
        </>
      )}
      {order.fulfillmentStatus === "SHIPPED" && (
        <button disabled={busy} onClick={() => update("DELIVERED")}>Mark delivered</button>
      )}
      {order.refund?.status === "REQUESTED" && (
        <button disabled={busy} onClick={refund}>{busy ? "Processing…" : "Approve refund"}</button>
      )}
    </div>
    {error && <div className="admin-action-error" role="alert">{error}</div>}
    </div>
  );
}
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/product/:id" element={<Product />} />
      <Route path="/login" element={<Login />} />
      <Route path="/account" element={<Account />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/orders/:id" element={<Invoice />} />
      <Route path="/admin" element={<Admin />} />
      <Route
        path="/payment/failed"
        element={<PaymentResult state="failed" />}
      />
      <Route
        path="/payment/cancelled"
        element={<PaymentResult state="cancelled" />}
      />
      <Route
        path="/payment/success"
        element={<PaymentResult state="success" />}
      />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
export default App;



