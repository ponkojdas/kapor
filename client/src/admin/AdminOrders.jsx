import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { STATUSES } from '../data/orders.js';
import { formatDate, formatTaka } from '../utils/format.js';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  useEffect(() => {
    fetch('/api/admin/orders', { credentials: 'include' })
      .then((response) => response.ok ? response.json() : { orders: [] })
      .then((data) => setOrders(data.orders))
      .catch(() => setOrders([]));
  }, []);

  const filtered = orders.filter((o) =>
    (!search || o.orderNumber.toLowerCase().includes(search.toLowerCase()) || (o.customer?.phone || o.customerPhone).includes(search)) &&
    (!status || o.status === status) &&
    (!date || o.createdAt.slice(0, 10) === date)
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Orders</h1>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Search Order ID or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Total</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-stone-500">No orders found.</td></tr>}
            {filtered.map((o) => (
              <tr key={o.orderNumber} className="border-b border-stone-100 hover:bg-stone-50">
                <td className="p-3"><Link to={`/admin/orders/${o.orderNumber}`} className="font-mono text-xs text-accent hover:underline">{o.orderNumber}</Link></td>
                <td className="p-3">{o.customer?.name || o.customerName}<br /><span className="text-xs text-stone-500">{o.customer?.phone || o.customerPhone}</span></td>
                <td className="p-3">{formatDate(o.createdAt)}</td>
                <td className="p-3 font-medium">{formatTaka(o.total)}</td>
                <td className="p-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
