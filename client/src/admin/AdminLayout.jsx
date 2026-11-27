import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/products', label: 'Products' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="flex min-h-screen bg-stone-100">
      <aside className="hidden w-60 shrink-0 bg-stone-900 p-5 text-stone-300 md:block">
        <div className="font-display text-2xl font-bold text-white">Kapor<span className="text-accent">.</span> <span className="text-xs font-sans font-normal">Admin</span></div>
        <nav className="mt-8 space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) => `block rounded-md px-3 py-2 text-sm ${isActive ? 'bg-stone-700 text-white' : 'hover:bg-stone-800'}`}>
              {l.label}
            </NavLink>
          ))}
          <span className="block px-3 py-2 text-sm text-stone-600">Customers (later)</span>
          <span className="block px-3 py-2 text-sm text-stone-600">Inventory (later)</span>
        </nav>
        <div className="mt-10 space-y-3">
          <p className="text-xs text-stone-400">{user?.name}</p>
          <button onClick={logout} className="block text-sm text-stone-400 hover:text-white">Sign out</button>
          <Link to="/" className="block text-sm text-stone-400 hover:text-white">← View store</Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex gap-4 overflow-x-auto bg-stone-900 px-4 py-3 text-sm text-stone-200 md:hidden">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          <Link to="/">Store</Link>
        </div>
        <div className="p-4 sm:p-8"><Outlet /></div>
      </div>
    </div>
  );
}
