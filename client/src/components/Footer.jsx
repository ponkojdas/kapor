import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 bg-stone-900 text-stone-300">
      <div className="container-page grid gap-8 py-12 sm:grid-cols-3">
        <div>
          <div className="font-display text-2xl font-bold text-white">Kapor<span className="text-accent">.</span></div>
          <p className="mt-3 text-sm">Everyday and festive clothing for the whole family, delivered across Bangladesh.</p>
        </div>
        <div className="text-sm">
          <h4 className="mb-3 font-semibold text-white">Shop</h4>
          <ul className="space-y-2">
            <li><Link to="/products?category=Men" className="hover:text-white">Men</Link></li>
            <li><Link to="/products?category=Women" className="hover:text-white">Women</Link></li>
            <li><Link to="/products?category=Kids" className="hover:text-white">Kids</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <h4 className="mb-3 font-semibold text-white">Contact</h4>
          <ul className="space-y-2">
            <li>Phone: 01XXXXXXXXX</li>
            <li>Email: hello@example.com</li>
            <li>Facebook · Instagram · WhatsApp</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs">© 2026 Kapor. All rights reserved.</div>
    </footer>
  );
}
