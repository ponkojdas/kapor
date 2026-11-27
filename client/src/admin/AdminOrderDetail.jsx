import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { STATUSES } from '../data/orders.js';
import { formatDate, formatTaka } from '../utils/format.js';

export default function AdminOrderDetail() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  useEffect(() => {
    fetch(`/api/admin/orders/${encodeURIComponent(orderNumber)}`, { credentials: 'include' })
      .then((response) => response.ok ? response.json() : { order: null })
      .then((data) => setOrder(data.order))
      .catch(() => setOrder(null));
  }, [orderNumber]);

  if (!order) return <p>Order not found. <Link to="/admin/orders" className="text-accent">Back</Link></p>;

  return (
    <div className="max-w-4xl">
      <Link to="/admin/orders" className="text-sm text-accent">← All orders</Link>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-mono text-xl font-semibold">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm text-stone-500">Placed {formatDate(order.createdAt)} · {order.paymentMethod}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl bg-white p-5 text-sm shadow-sm">
          <h2 className="mb-2 font-semibold">Customer</h2>
          <p>{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          {order.customer.email && <p>{order.customer.email}</p>}
          <h2 className="mb-1 mt-4 font-semibold">Delivery address</h2>
          <p>{order.address}</p>
          <p>{order.upazila}, {order.district}</p>
          {order.notes && <p className="mt-3 rounded bg-amber-50 p-2 text-amber-900">Note: {order.notes}</p>}
        </section>

        <section className="rounded-xl bg-white p-5 text-sm shadow-sm">
          <h2 className="mb-2 font-semibold">Update status</h2>
          <select className="input" value={order.status} onChange={async (e) => {
            const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.orderNumber)}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ status: e.target.value }),
            });
            if (response.ok) {
              const data = await response.json();
              setOrder(data.order);
            }
          }}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <h2 className="mb-2 mt-4 font-semibold">History</h2>
          <ul className="space-y-1">
            {order.history.map((h, i) => <li key={i} className="flex justify-between"><span>{h.status}</span><span className="text-stone-500">{formatDate(h.at)}</span></li>)}
          </ul>
        </section>
      </div>

      <section className="mt-6 overflow-x-auto rounded-xl bg-white p-5 text-sm shadow-sm">
        <h2 className="mb-3 font-semibold">Items</h2>
        <table className="w-full min-w-[500px] text-left">
          <thead className="text-xs uppercase text-stone-500"><tr><th className="py-2">Product</th><th>Size</th><th>Color</th><th>Qty</th><th className="text-right">Price</th></tr></thead>
          <tbody>
            {order.items.map((i, idx) => (
              <tr key={idx} className="border-t border-stone-100">
                <td className="py-2">{i.productName}</td><td>{i.size}</td><td>{i.color}</td><td>{i.quantity}</td>
                <td className="text-right">{formatTaka(i.unitPrice * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="ml-auto mt-4 w-64 space-y-1">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatTaka(order.subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{formatTaka(order.deliveryCharge)}</span></div>
          <div className="flex justify-between border-t border-stone-200 pt-1 text-base font-semibold"><span>Total</span><span>{formatTaka(order.total)}</span></div>
        </div>
      </section>
    </div>
  );
}
