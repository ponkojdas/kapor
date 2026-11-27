import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { DISTRICTS, calcDelivery } from '../config.js';
import { formatTaka } from '../utils/format.js';

const PHONE_RE = /^01[3-9]\d{8}$/; // Bangladeshi mobile number

function Field({ label, optional, error, children }) {
  return (
    <div>
      <label className="label">{label}{optional && <span className="font-normal text-stone-400"> (optional)</span>}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', district: '', upazila: '', address: '', notes: '' });
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const delivery = form.district ? calcDelivery(form.district) : 0;
  const total = subtotal + delivery;

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p>Your cart is empty.</p>
        <Link to="/products" className="btn-primary mt-4">Go shopping</Link>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = 'Enter your full name.';
    if (!PHONE_RE.test(form.phone)) e.phone = 'Enter a valid mobile number like 01712345678.';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email or leave it blank.';
    if (!form.district) e.district = 'Select your district.';
    if (!form.upazila.trim()) e.upazila = 'Enter your upazila or area.';
    if (form.address.trim().length < 10) e.address = 'Enter your complete delivery address.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
      customer: { name: form.name.trim(), phone: form.phone, email: form.email.trim() },
      district: form.district, upazila: form.upazila.trim(), address: form.address.trim(), notes: form.notes.trim(),
      items: items.map((i) => ({ productId: i.productId, size: i.size, color: i.color, quantity: i.qty })),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setErrors({ submit: data.message || 'Unable to place order.' });
      return;
    }
    sessionStorage.setItem('track_phone', form.phone);
    clearCart();
    navigate(`/order-confirmation/${data.order.orderNumber}`);
  };



  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Checkout</h1>
      <form onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]" noValidate>
        <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold">Delivery information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field error={errors.name} label="Full name"><input className="input" value={form.name} onChange={set('name')} /></Field>
            <Field error={errors.phone} label="Phone number"><input className="input" inputMode="numeric" maxLength={11} value={form.phone} onChange={set('phone')} /></Field>
          </div>
          <Field error={errors.email} label="Email" optional><input className="input" type="email" value={form.email} onChange={set('email')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field error={errors.district} label="District">
              <select className="input" value={form.district} onChange={set('district')}>
                <option value="">Select district</option>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
            <Field error={errors.upazila} label="Upazila / Area"><input className="input" value={form.upazila} onChange={set('upazila')} /></Field>
          </div>
          <Field error={errors.address} label="Complete delivery address">
            <textarea className="input" rows={3} value={form.address} onChange={set('address')} />
          </Field>
          <Field error={errors.notes} label="Order notes" optional>
            <textarea className="input" rows={2} value={form.notes} onChange={set('notes')} />
          </Field>

          <div>
            <h2 className="mb-2 font-semibold">Payment method</h2>
            <label className="flex items-center gap-3 rounded-md border border-stone-900 p-3 text-sm">
              <input type="radio" checked readOnly /> Cash on Delivery
            </label>
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {items.map((i) => (
              <li key={i.key} className="flex justify-between gap-3">
                <span>{i.name}<br /><span className="text-stone-500">{i.size} · {i.color} × {i.qty}</span></span>
                <span>{formatTaka(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatTaka(subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{form.district ? formatTaka(delivery) : 'Select district'}</span></div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-semibold"><span>Total</span><span>{formatTaka(total)}</span></div>
          </div>
          <button type="submit" className="btn-accent mt-5 w-full">Place Order</button>
          {errors.submit && <p className="mt-3 text-sm text-red-600">{errors.submit}</p>}
        </aside>
      </form>
    </div>
  );
}
