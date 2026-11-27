import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductImage from '../components/ProductImage.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useProducts } from '../context/ProductContext.jsx';
import { finalPrice, formatTaka } from '../utils/format.js';
import { LOW_STOCK_LIMIT } from '../config.js';

export default function ProductDetails() {
  const { slug } = useParams();
  const { products, loading, error } = useProducts();
  const product = products.find((p) => p.slug === slug);
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [color, setColor] = useState(product?.colors[0].name);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!product) return;
    setColor((current) => product.colors.some((item) => item.name === current)
      ? current
      : product.colors[0]?.name || '');
  }, [product]);

  const variant = useMemo(
    () => product?.variants.find((v) => v.size === size && v.color === color),
    [product, size, color]
  );

  if (!product && loading) return <p className="py-20 text-center">Loading product...</p>;

  if (!product) {
    return (
      <div className="py-20 text-center">
        <p>{error || 'Product not found.'}</p>
        <Link to="/products" className="btn-primary mt-4">Back to shop</Link>
      </div>
    );
  }

  const colorObj = product.colors.find((c) => c.name === color) || product.colors[0];
  const stock = variant ? variant.stock : 0;
  const price = finalPrice(product);

  const sizeStock = (s) => product.variants.find((v) => v.size === s && v.color === color)?.stock ?? 0;

  const add = () => {
    if (!size) { setMessage('Please select a size.'); return false; }
    if (stock < 1) { setMessage('This size and color is out of stock.'); return false; }
    addItem({
      productId: product.id, slug: product.slug, name: product.name, image: product.image, price,
      size, color, hex: colorObj?.hex || '#d6d3d1', qty, maxStock: stock,
    });
    return true;
  };

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div>
        <div className="aspect-[4/5] overflow-hidden rounded-xl">
          <ProductImage product={product} color={colorObj?.hex} />
        </div>
        <div className="mt-3 flex gap-3">
          {product.colors.map((c) => (
            <button key={c.name} onClick={() => { setColor(c.name); setSize(''); setQty(1); setMessage(''); }}
              className={`h-20 w-16 overflow-hidden rounded-lg border-2 ${c.name === color ? 'border-stone-900' : 'border-transparent'}`}>
              <ProductImage product={product} color={c.hex} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-stone-500">{product.category}</p>
        <h1 className="mt-1 font-display text-3xl font-bold">{product.name}</h1>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-2xl font-semibold">{formatTaka(price)}</span>
          {product.discount > 0 && (
            <>
              <span className="text-stone-400 line-through">{formatTaka(product.price)}</span>
              <span className="rounded bg-accent px-2 py-0.5 text-xs font-semibold text-white">-{product.discount}%</span>
            </>
          )}
        </div>
        <p className="mt-4 text-stone-600">{product.description}</p>

        <div className="mt-6">
          <div className="label">Color: <span className="font-normal">{color}</span></div>
          <div className="flex gap-2">
            {product.colors.map((c) => (
              <button key={c.name} title={c.name} onClick={() => { setColor(c.name); setSize(''); setQty(1); setMessage(''); }}
                className={`h-9 w-9 rounded-full border-2 ${c.name === color ? 'border-stone-900 ring-2 ring-stone-300' : 'border-stone-300'}`}
                style={{ background: c.hex || '#d6d3d1' }} />
            ))}
          </div>
        </div>

        <div className="mt-6">
          <div className="label">Size</div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => {
              const out = sizeStock(s) < 1;
              return (
                <button key={s} disabled={out} onClick={() => { setSize(s); setQty(1); setMessage(''); }}
                  className={`min-w-12 rounded-md border px-3 py-2 text-sm ${s === size ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white'} ${out ? 'cursor-not-allowed text-stone-300 line-through' : 'hover:border-stone-900'}`}>
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-sm">
          {!size ? <span className="text-stone-500">Select a size to see availability.</span>
            : stock === 0 ? <span className="text-red-600">Out of stock</span>
            : stock <= LOW_STOCK_LIMIT ? <span className="text-amber-700">Only {stock} left!</span>
            : <span className="text-green-700">In stock ({stock} available)</span>}
        </p>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center rounded-md border border-stone-300 bg-white">
            <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span className="w-8 text-center text-sm">{qty}</span>
            <button className="px-3 py-2" onClick={() => setQty(Math.min(stock || 1, qty + 1))}>+</button>
          </div>
        </div>

        {message && <p className="mt-3 text-sm text-red-600">{message}</p>}

        <div className="mt-6 flex gap-3">
          <button className="btn-outline flex-1" onClick={() => { if (add()) setMessage('Added to cart ✓'); }}>Add to Cart</button>
          <button className="btn-accent flex-1" onClick={() => { if (add()) navigate('/checkout'); }}>Buy Now</button>
        </div>
        {message.startsWith('Added') && <Link to="/cart" className="mt-3 inline-block text-sm text-accent hover:underline">View cart →</Link>}
      </div>
    </div>
  );
}
