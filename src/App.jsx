import React, { useState, useMemo, useEffect, useContext, createContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import logo from "./assets/bare.png";
import video from "./assets/header-video.mp4";
import { ShoppingCart, Plus, Minus, Trash2 } from "lucide-react";


import extrae from './assets/extra.png'
import suave from './assets/suave.png'
import intenso from './assets/intenso.png'

// ------------------------------
// Cart state (Context + localStorage)
// ------------------------------
const CartContext = createContext(null);

const CART_KEY = "grainz_cart_v1";

function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const add = (product, qty = 1) => {
    setItems((prev) => {
      const i = prev.findIndex((p) => p.id === product.id);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: Math.min(next[i].qty + qty, 99) };
        return next;
      }
      return [...prev, { ...product, qty: Math.min(qty, 99) }];
    });
  };

  const remove = (id) => setItems((prev) => prev.filter((p) => p.id !== id));
  const clear = () => setItems([]);
  const setQty = (id, qty) => setItems((prev) => prev.map((p) => (p.id === id ? { ...p, qty: Math.max(1, Math.min(99, qty || 1)) } : p)));

  const count = useMemo(() => items.reduce((a, p) => a + p.qty, 0), [items]);
  const subtotal = useMemo(() => items.reduce((a, p) => a + p.qty * p.price, 0), [items]);

  return (
    <CartContext.Provider value={{ items, add, remove, clear, setQty, count, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

// ------------------------------
// Sample products (keep in sync with cards)
// ------------------------------
const PRODUCTS = [
  { id: "suave-250", name: "Pack Suave · 250g", price: 9.9, image: "/images/packs/suave.jpg" },
  { id: "intenso-500", name: "Pack Intenso · 500g", price: 16.9, image: "/images/packs/intenso.jpg" },
  { id: "origen-1kg", name: "Pack Origen · 1kg", price: 28.9, image: "/images/packs/origen.jpg" },
];

const fmtEUR = (n) => n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

// ------------------------------
// App
// ------------------------------
export default function App() {
  return (
    <CartProvider>
      <Router>
        <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<CartPage />} />
          </Routes>
          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}

// ------------------------------
// Navbar
// ------------------------------
function Navbar() {
  const { count } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="Grainz" className="h-8 w-auto" />
            <span className="text-lg font-semibold tracking-tight">Grainz</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm">
            <a href="#origen" className="hover:text-green-700 transition-colors">Origen</a>
            <a href="#packs" className="hover:text-green-700 transition-colors">Packs</a>
            <a href="#impacto" className="hover:text-green-700 transition-colors">Impacto</a>
            <a href="#preguntas" className="hover:text-green-700 transition-colors">Preguntas</a>
          </nav>

          {/* Right actions (CTA + Cart always visible) */}
          <div className="flex items-center gap-2">
            <a
              href="#comprar"
              className="inline-flex items-center rounded-xl bg-green-700 px-3 py-2 text-sm font-semibold text-white shadow transition-all duration-200 hover:scale-[1.02] hover:bg-green-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
            >
              Comprar
            </a>

            <Link
              to="/cart"
              aria-label="Carrito"
              className="relative inline-flex items-center justify-center rounded-lg p-2 hover:bg-gray-100 transition-all duration-200"
            >
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -top-1 -right-1 rounded-full bg-green-700 text-white text-[10px] leading-none px-1.5 py-1 shadow">
                  {count}
                </span>
              )}
            </Link>

            {/* Mobile menu button */}
            <button
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              className="inline-flex items-center justify-center rounded-lg p-2 md:hidden hover:bg-gray-100 transition-colors duration-200"
              onClick={() => setMobileOpen((o) => !o)}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-6 w-6 transition-transform duration-200" style={{ transform: mobileOpen ? "rotate(90deg)" : "rotate(0deg)" }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav panel */}
      <div id="mobile-nav" className="md:hidden border-t overflow-hidden transition-[max-height,opacity] duration-300 ease-out" style={{ maxHeight: mobileOpen ? 360 : 0, opacity: mobileOpen ? 1 : 0 }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 space-y-2">
          <a href="#origen" className="block rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors duration-200">Origen</a>
          <a href="#packs" className="block rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors duration-200">Packs</a>
          <a href="#impacto" className="block rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors duration-200">Impacto</a>
          <a href="#preguntas" className="block rounded-lg px-3 py-2 hover:bg-gray-100 transition-colors duration-200">Preguntas</a>
          <div className="pt-2 flex gap-2">
            <a href="#login" className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-center text-sm hover:bg-gray-50">Iniciar sesión</a>
            <Link to="/cart" className="flex-1 rounded-xl bg-gray-900 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-green-700">Ver carrito</Link>
          </div>
        </div>
      </div>
    </header>
  );
}

// ------------------------------
// Home page (hero + packs)
// ------------------------------
function Home() {
  const { add } = useCart();

  return (
    <>
      {/* Hero: 2-column responsive grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6 items-stretch">
          {/* Left: Video background card */}
          <div className="relative min-h-[42vh] md:min-h-[60vh] overflow-hidden rounded-none sm:rounded-2xl shadow-md -mx-4 sm:mx-0">
            <video className="absolute inset-0 h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
              <source src={video} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/20 to-transparent" aria-hidden="true" />
            <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow">Comercio justo</span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow">100% Arábica</span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow">Tostado fresco</span>
            </div>
          </div>

          {/* Right: Copy & CTAs */}
          <div className="flex flex-col justify-center rounded-2xl p-6 md:p-10 bg-gradient-to-b from-white to-green-50/40">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight">
              Café natural. Comercio justo. <span className="text-green-700">Sabor que se nota.</span>
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Nuestros packs reúnen cafés de origen responsable, tostados en lotes pequeños para maximizar aroma y dulzor. Cada taza apoya a las comunidades productoras y al planeta.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#comprar" className="inline-flex items-center rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-green-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600">
                Comprar packs
              </a>
              <a href="#origen" className="inline-flex items-center rounded-xl border border-green-700/30 bg-white px-5 py-3 text-sm font-medium hover:bg-green-50">
                Conoce nuestro origen
              </a>
            </div>

            {/* Quick features */}
            <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 text-sm">
              <Feature emoji="🌿" title="100% natural" desc="Sin aditivos ni sabores artificiales." />
              <Feature emoji="🤝" title="Comercio justo" desc="Precios dignos para productores." />
              <Feature emoji="☕" title="Tostado local" desc="Perfil balanceado y dulce." />
            </dl>
          </div>
        </div>
      </section>

      {/* Packs teaser grid */}
      <section id="packs" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Packs llenos de sabor</h2>
          <a href="#comprar" className="hidden sm:inline text-sm font-medium text-green-700 hover:text-green-800">Ver todos →</a>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((p) => (
            <article key={p.id} className="group overflow-hidden rounded-2xl border bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className=" bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center">
                {/* Replace with <img src={p.image} .../> when you have real images */}
                <img src={suave} />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-gray-600">Aromas balanceados, dulzor natural y tostado reciente.</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-base font-semibold">{fmtEUR(p.price)}</span>
                  <button
                    onClick={() => add(p, 1)}
                    className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-gray-50 active:scale-95 transition-all"
                  >
                    <ShoppingCart className="h-4 w-4" /> Agregar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Impact strip */}
      <section id="impacto" className="bg-green-50/60 border-y">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <ImpactItem emoji="✅" title="Certificado de buenas prácticas" desc="Trazabilidad y auditorías de calidad." />
            <ImpactItem emoji="🚚" title="Envío neutro en carbono" desc="Compensamos cada entrega." />
            <ImpactItem emoji="♻️" title="Empaque reciclable" desc="Diseñado para una segunda vida." />
          </div>
        </div>
      </section>
    </>
  );
}

function Feature({ emoji, title, desc }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-100">{emoji}</span>
      <div>
        <dt className="font-semibold">{title}</dt>
        <dd className="text-gray-600">{desc}</dd>
      </div>
    </div>
  );
}

function ImpactItem({ emoji, title, desc }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-100">{emoji}</span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-gray-600">{desc}</p>
      </div>
    </div>
  );
}

// ------------------------------
// Cart page
// ------------------------------
function CartPage() {
  const { items, setQty, remove, clear, subtotal } = useCart();
  const navigate = useNavigate();

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Tu carrito</h1>
        {items.length > 0 && (
          <button onClick={clear} className="text-sm text-red-600 hover:text-red-700 inline-flex items-center gap-1">
            <Trash2 className="h-4 w-4" /> Vaciar
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border p-8 text-center">
          <p className="text-gray-600">Tu carrito está vacío.</p>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800">Volver a comprar</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items */}
          <ul className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <li key={item.id} className="flex gap-4 rounded-2xl border p-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 flex items-center justify-center">
                  {/* Replace with <img src={item.image} /> when available */}
                  <span className="text-3xl">☕</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-gray-600">{fmtEUR(item.price)}</p>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="inline-flex items-center rounded-xl border">
                      <button className="p-2 hover:bg-gray-50" onClick={() => setQty(item.id, item.qty - 1)} aria-label="Reducir"><Minus className="h-4 w-4" /></button>
                      <input
                        className="w-12 border-x p-2 text-center outline-none"
                        type="number"
                        min={1}
                        max={99}
                        value={item.qty}
                        onChange={(e) => setQty(item.id, Number(e.target.value))}
                      />
                      <button className="p-2 hover:bg-gray-50" onClick={() => setQty(item.id, item.qty + 1)} aria-label="Aumentar"><Plus className="h-4 w-4" /></button>
                    </div>
                    <button onClick={() => remove(item.id)} className="text-sm text-red-600 hover:text-red-700 inline-flex items-center gap-1"><Trash2 className="h-4 w-4" /> Quitar</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Summary */}
          <aside className="lg:col-span-1 rounded-2xl border p-6 h-fit">
            <h2 className="text-lg font-semibold">Resumen</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{fmtEUR(subtotal)}</span></div>
              <div className="flex justify-between text-gray-600"><span>Envío</span><span>Se calcula al pagar</span></div>
            </div>
            <button className="mt-6 w-full rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800">Finalizar compra</button>
            <button onClick={() => navigate("/")} className="mt-3 w-full rounded-xl border px-5 py-3 text-sm font-medium hover:bg-gray-50">Seguir comprando</button>
          </aside>
        </div>
      )}
    </main>
  );
}

// ------------------------------
// Footer
// ------------------------------
function Footer() {
  return (
    <footer className="py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-gray-600">© {new Date().getFullYear()} Grainz. Todos los derechos reservados.</p>
          <div className="flex gap-4 text-sm">
            <a href="#" className="hover:text-green-700">Privacidad</a>
            <a href="#" className="hover:text-green-700">Términos</a>
            <a href="#" className="hover:text-green-700">Contacto</a>
          </div>
        </div>
      </div>
    </footer>
  );
}