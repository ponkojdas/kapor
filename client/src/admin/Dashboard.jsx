import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { useProducts } from '../context/ProductContext.jsx';
import { LOW_STOCK_LIMIT } from '../config.js';
import { formatDate, formatTaka } from '../utils/format.js';

function Card({ label, value, hint }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { products } = useProducts();
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    fetch('/api/admin/orders', { credentials: 'include' })
      .then((response) => response.ok ? response.json() : { orders: [] })
      .then((data) => setOrders(data.orders))
      .catch(() => setOrders([]));
  }, []);
  const count = (s) => orders.filter((o) => o.status === s).length;
  const sales = orders.filter((o) => o.status === 'Delivered').reduce((s, o) => s + o.total, 0);
  const lowStock = products.flatMap((p) =>
    p.variants.filter((v) => v.stock <= LOW_STOCK_LIMIT).map((v) => ({ product: p.name, ...v }))
  );

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card label="Total orders" value={orders.length} />
        <Card label="Pending orders" value={count('Pending')} />
        <Card label="Confirmed orders" value={count('Confirmed')} />
        <Card label="Total products" value={products.length} />
        <Card label="Low-stock variants" value={lowStock.length} hint={`${LOW_STOCK_LIMIT} or fewer left`} />
        <Card label="Sales (delivered)" value={formatTaka(sales)} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-3 flex justify-between"><h2 className="font-semibold">Recent orders</h2><Link to="/admin/orders" className="text-sm text-accent">View all</Link></div>
          <ul className="divide-y divide-stone-100 text-sm">
            {orders.slice(0, 5).map((o) => (
              <li key={o.orderNumber} className="flex items-center justify-between py-2">
                <Link to={`/admin/orders/${o.orderNumber}`} className="hover:underline">
                  <span className="font-mono text-xs">{o.orderNumber}</span><br />
                  <span className="text-stone-500">{o.customer?.name || o.customerName} · {formatDate(o.createdAt)}</span>
                </Link>
                <div className="text-right"><StatusBadge status={o.status} /><div className="mt-1">{formatTaka(o.total)}</div></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold">Low stock warnings</h2>
          {lowStock.length === 0 ? <p className="text-sm text-stone-500">All good.</p> : (
            <ul className="max-h-72 divide-y divide-stone-100 overflow-auto text-sm">
              {lowStock.map((v, i) => (
                <li key={i} className="flex justify-between py-2">
                  <span>{v.product} <span className="text-stone-500">({v.size}, {v.color})</span></span>
                  <span className={v.stock === 0 ? 'font-medium text-red-600' : 'text-amber-700'}>{v.stock === 0 ? 'Out' : `${v.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
