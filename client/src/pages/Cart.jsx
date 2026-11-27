import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductContext.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { formatTaka } from '../utils/format.js';

export default function Cart() {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const { products } = useProducts();

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg">Your cart is empty.</p>
        <Link to="/products" className="btn-primary mt-5">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Shopping Cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {items.map((i) => (
            <li key={i.key} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
                <ProductImage
                  product={{
                    ...(products.find((product) => product.id === i.productId || product.slug === i.slug) || {
                      name: i.name,
                      colors: [{ name: i.color, hex: i.hex }],
                    }),
                    image: i.image || products.find((product) => product.id === i.productId || product.slug === i.slug)?.image,
                  }}
                  color={i.hex}
                />
              </div>
              <div className="min-w-0 flex-1">
                <Link to={`/products/${i.slug}`} className="font-medium hover:underline">{i.name}</Link>
                <p className="text-sm text-stone-500">Size: {i.size} · Color: {i.color}</p>
                <p className="text-sm">{formatTaka(i.price)}</p>
              </div>
              <div className="flex items-center rounded-md border border-stone-300">
                <button className="px-3 py-1.5" onClick={() => updateQty(i.key, i.qty - 1)}>−</button>
                <span className="w-8 text-center text-sm">{i.qty}</span>
                <button className="px-3 py-1.5" onClick={() => updateQty(i.key, i.qty + 1)} disabled={i.qty >= i.maxStock}>+</button>
              </div>
              <div className="w-24 text-right font-semibold">{formatTaka(i.price * i.qty)}</div>
              <button className="text-sm text-red-600 hover:underline" onClick={() => removeItem(i.key)}>Remove</button>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-semibold">Order Summary</h2>
          <div className="mt-4 flex justify-between text-sm"><span>Subtotal</span><span>{formatTaka(subtotal)}</span></div>
          <p className="mt-1 text-xs text-stone-500">Delivery charge is calculated at checkout.</p>
          <Link to="/checkout" className="btn-accent mt-5 w-full">Proceed to Checkout</Link>
        </aside>
      </div>
    </div>
  );
}
