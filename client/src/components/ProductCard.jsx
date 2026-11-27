import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage.jsx';
import { useCart } from '../context/CartContext.jsx';
import { finalPrice, formatTaka, totalStock } from '../utils/format.js';

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 9H6" />
      <circle cx="10" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
      <path d="M14 5v6m-3-3h6" />
    </svg>
  );
}

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [message, setMessage] = useState('');
  const price = finalPrice(product);
  const stock = totalStock(product);
  const out = stock === 0;
  const savings = Math.round(product.price - price);
  const availableColors = product.colors.filter((color) =>
    product.variants.some((variant) => variant.color === color.name && variant.stock > 0)
  );
  const colors = availableColors.length ? availableColors : product.colors;
  const currentColor = colors.find((color) => color.name === selectedColor) || colors[0];
  const openQuickAdd = () => {
    setSelectedColor(currentColor?.name || '');
    setSelectedSize('');
    setMessage('');
    setQuickAddOpen(true);
  };
  const addSelectedVariant = () => {
    const variant = product.variants.find(
      (item) => item.size === selectedSize && item.color === currentColor?.name && item.stock > 0
    );
    if (!variant) {
      setMessage('Please choose an available size and color.');
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      price,
      size: variant.size,
      color: variant.color,
      hex: currentColor.hex || '#d6d3d1',
      qty: 1,
      maxStock: variant.stock,
    });
    setQuickAddOpen(false);
  };

  return (
    <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <Link to={`/products/${product.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-stone-100">
        <ProductImage product={product} className="transition duration-300 group-hover:scale-105" />
        {product.discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-accent px-2 py-0.5 text-xs font-semibold text-white">
            -{product.discount}%
          </span>
        )}
        {out && (
          <span className="absolute inset-x-0 bottom-0 bg-stone-900/80 py-1 text-center text-xs text-white">
            Out of stock
          </span>
        )}
      </Link>

      <div className="p-2.5">
        <Link to={`/products/${product.slug}`} className="line-clamp-2 min-h-10 text-sm font-medium hover:underline">
          {product.name}
        </Link>
        {product.discount > 0 && (
          <div className="mt-1.5">
            <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white">
              <span aria-hidden="true">◆</span> Save {formatTaka(savings)}
            </span>
          </div>
        )}
        <div className="mt-2 flex min-h-10 items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 text-sm">
            <span className="font-semibold">{formatTaka(price)}</span>
            {product.discount > 0 && (
              <>
                <span className="text-xs text-stone-400 line-through">{formatTaka(product.price)}</span>
                <span className="text-xs text-accent">-{product.discount}%</span>
              </>
            )}
          </div>
          <button
            type="button"
            disabled={out}
            onClick={openQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            title={out ? 'Out of stock' : 'Add to cart'}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-stone-900 text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <CartIcon />
          </button>
        </div>
      </div>

      {quickAddOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-stone-950/50 p-4"
          onClick={() => setQuickAddOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`quick-add-title-${product.id}`}
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={`quick-add-title-${product.id}`} className="font-semibold">{product.name}</h2>
                <p className="mt-1 text-sm text-stone-600">{formatTaka(price)}</p>
              </div>
              <button type="button" className="text-xl leading-none text-stone-500" aria-label="Close" onClick={() => setQuickAddOpen(false)}>×</button>
            </div>

            {colors.length > 1 && (
              <label className="label mt-4 block">
                Color
                <select
                  className="input mt-1"
                  value={currentColor?.name || ''}
                  onChange={(event) => { setSelectedColor(event.target.value); setSelectedSize(''); }}
                >
                  {colors.map((color) => <option key={color.name} value={color.name}>{color.name}</option>)}
                </select>
              </label>
            )}

            <div className="mt-4">
              <span className="label">Size</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const available = product.variants.some(
                    (variant) => variant.size === size && variant.color === currentColor?.name && variant.stock > 0
                  );
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-md border px-3 py-2 text-sm ${selectedSize === size ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300'} disabled:cursor-not-allowed disabled:text-stone-300 disabled:line-through`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
            {message && <p className="mt-3 text-sm text-red-600" role="alert">{message}</p>}
            <button type="button" className="btn-primary mt-5 w-full" onClick={addSelectedVariant}>
              Add to cart
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
