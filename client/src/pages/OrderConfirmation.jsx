import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatTaka } from '../utils/format.js';

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const phone = sessionStorage.getItem('track_phone');
    if (!phone) {
      setError('Enter the phone number used for this order to view it.');
      setLoading(false);
      return;
    }
    fetch(`/api/orders/${encodeURIComponent(orderNumber)}/track?phone=${encodeURIComponent(phone)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Order not found.');
        setOrder(data.order);
      })
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return <p className="py-20 text-center">Loading order details...</p>;
  if (error) return <p className="py-20 text-center text-red-700">{error}</p>;

  if (!order) return <p className="py-20 text-center">Order not found.</p>;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <div className="text-3xl">✅</div>
        <h1 className="mt-2 font-display text-2xl font-bold">Thank you! Your order is placed.</h1>
        <p className="mt-2 text-sm">Order ID: <span className="font-mono font-semibold">{order.orderNumber}</span></p>
        <p className="text-xs text-stone-500">Save this ID and your phone number to track your order.</p>
      </div>

      <div className="mt-6 space-y-5 rounded-xl border border-stone-200 bg-white p-6 text-sm">
        <div className="flex justify-between"><span>Status</span><StatusBadge status={order.status} /></div>
        <div className="flex justify-between"><span>Payment</span><span>{order.paymentMethod}</span></div>

        <div>
          <h2 className="mb-2 font-semibold">Customer</h2>
          <p>{order.customer.name} · {order.customer.phone}</p>
          <p className="text-stone-600">{order.address}, {order.upazila}, {order.district}</p>
        </div>

        <div>
          <h2 className="mb-2 font-semibold">Items</h2>
          <ul className="space-y-2">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex justify-between">
                <span>{i.productName} <span className="text-stone-500">({i.size}, {i.color}) × {i.quantity}</span></span>
                <span>{formatTaka(i.unitPrice * i.quantity)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1 border-t border-stone-200 pt-3">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatTaka(order.subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{formatTaka(order.deliveryCharge)}</span></div>
          <div className="flex justify-between text-base font-semibold"><span>Total (pay on delivery)</span><span>{formatTaka(order.total)}</span></div>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Link to="/products" className="btn-primary">Continue shopping</Link>
      </div>
    </div>
  );
}
