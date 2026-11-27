import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const { count } = useCart();
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  const link = ({ isActive }) =>
    `text-sm ${isActive ? 'font-semibold text-accent' : 'text-stone-700 hover:text-stone-900'}`;

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="font-display text-2xl font-bold tracking-tight">Kapor<span className="text-accent">.</span></Link>

        <nav className="ml-6 hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={link}>Home</NavLink>
          <NavLink to="/products" end className={link}>Shop</NavLink>
          <NavLink to="/products?category=Men" className={link}>Men</NavLink>
          <NavLink to="/products?category=Women" className={link}>Women</NavLink>
          <NavLink to="/products?category=Kids" className={link}>Kids</NavLink>
        </nav>

        <form onSubmit={search} className="ml-auto hidden max-w-xs flex-1 md:block">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="input" />
        </form>

        <Link to="/cart" className="relative ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-800 transition hover:border-stone-400 hover:bg-stone-100 md:ml-0" aria-label={`Cart with ${count} item${count === 1 ? '' : 's'}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
            <path d="M5 7h14l-1 12H6L5 7Z" strokeLinejoin="round" />
            <path d="M9 7V5a3 3 0 0 1 6 0v2" strokeLinecap="round" />
          </svg>
          {count > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">{count}</span>
          )}
        </Link>
        <button className="rounded-md p-2 text-xl hover:bg-stone-100 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>

      {open && (
        <div className="space-y-3 border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={search}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="input" />
          </form>
          {[['/', 'Home'], ['/products', 'Shop'], ['/products?category=Men', 'Men'], ['/products?category=Women', 'Women'], ['/products?category=Kids', 'Kids']].map(([to, label]) => (
            <Link key={label} to={to} onClick={() => setOpen(false)} className="block text-sm">{label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
