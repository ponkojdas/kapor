import { useEffect, useState } from 'react';
import ProductImage from '../components/ProductImage.jsx';
import { categories, STANDARD_SIZES } from '../data/products.js';
import { useProducts } from '../context/ProductContext.jsx';
import { finalPrice, formatTaka, totalStock } from '../utils/format.js';

const EMPTY_FORM = {
  name: '', category: 'Men', price: '', discount: '0',
  colors: '', sizes: '', initialStock: '0', description: '',
};

const COLOR_HEX = {
  red: '#dc2626', green: '#16a34a', yellow: '#eab308', blue: '#2563eb',
  black: '#1f1f1f', white: '#f5f5f4', navy: '#1e3a5f', olive: '#6b705c',
  beige: '#d6c3a5', maroon: '#7f1d1d', 'sky blue': '#7cb4d8', grey: '#9ca3af',
  pink: '#e8a0b4', mustard: '#d4a017', purple: '#9333ea', orange: '#ea580c',
  brown: '#92400e',
};

const COLOR_PRESETS = ['Red', 'Green', 'Yellow', 'Grey', 'Black', 'White', 'Blue', 'Navy', 'Pink', 'Purple', 'Orange', 'Brown'];
const parseList = (value) => [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function MultiValueField({ label, value, options, onChange, placeholder }) {
  const [customValue, setCustomValue] = useState('');
  const selected = parseList(value);
  const isSelected = (option) => selected.some((item) => item.toLowerCase() === option.toLowerCase());
  const setSelected = (next) => onChange([...new Set(next)].join(', '));

  const toggle = (option) => {
    setSelected(isSelected(option)
      ? selected.filter((item) => item.toLowerCase() !== option.toLowerCase())
      : [...selected, option]);
  };

  const addCustom = () => {
    const valueToAdd = customValue.trim();
    if (!valueToAdd || isSelected(valueToAdd)) return;
    setSelected([...selected, valueToAdd]);
    setCustomValue('');
  };

  return (
    <div className="sm:col-span-2">
      <span className="label">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = isSelected(option);
          const swatch = COLOR_HEX[option.toLowerCase()];
          return (
            <button key={option} type="button" aria-pressed={active} onClick={() => toggle(option)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${active ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white hover:border-stone-700'}`}>
              {swatch && <span className="h-3 w-3 rounded-full border border-stone-300" style={{ backgroundColor: swatch }} />}
              {option}
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label={`Selected ${label.toLowerCase()}`}>
          {selected.map((item) => (
            <button key={item} type="button" onClick={() => toggle(item)}
              className="rounded bg-stone-100 px-2.5 py-1 text-xs text-stone-700 hover:bg-stone-200">
              {item} ×
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <input className="input" value={customValue} onChange={(event) => setCustomValue(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addCustom(); } }}
          placeholder={placeholder} />
        <button type="button" className="btn-outline shrink-0" onClick={addCustom}>Add custom</button>
      </div>
    </div>
  );
}

export default function AdminProducts() {
  const { saveProduct, deleteProduct, updateVariantStock } = useProducts();
  const [adminProducts, setAdminProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [stockProductId, setStockProductId] = useState(null);
  const [message, setMessage] = useState('');

  const refreshAdminProducts = async () => {
    const response = await fetch('/api/admin/products', { credentials: 'include' });
    if (!response.ok) throw new Error('Unable to load products.');
    const data = await response.json();
    setAdminProducts(data.products);
  };

  useEffect(() => {
    refreshAdminProducts()
      .catch((reason) => setMessage(reason.message))
      .finally(() => setLoading(false));
  }, []);

  const updateForm = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      discount: String(product.discount),
      colors: product.colors.map((color) => color.name).join(', '),
      sizes: product.sizes.join(', '),
      initialStock: '0',
      description: product.description,
    });
    setMessage('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setMessage('');
  };

  const submit = (event) => {
    event.preventDefault();
    const sizes = parseList(form.sizes);
    const colorNames = parseList(form.colors);
    if (!sizes.length || !colorNames.length) {
      setMessage('Add at least one size and one color.');
      return;
    }

    const current = adminProducts.find((product) => product.id === editingId);
    const id = current?.id ?? Math.max(0, ...adminProducts.map((product) => product.id)) + 1;
    const baseSlug = slugify(form.name);
    const slugTaken = (slug) => adminProducts.some((product) => product.id !== id && product.slug === slug);
    const slug = slugTaken(baseSlug) ? `${baseSlug}-${id}` : baseSlug;
    const colors = colorNames.map((name) => ({
      name,
      hex: current?.colors.find((color) => color.name.toLowerCase() === name.toLowerCase())?.hex
        ?? COLOR_HEX[name.toLowerCase()] ?? '#9ca3af',
    }));
    const variants = sizes.flatMap((size) => colors.map((color) => {
      const previous = current?.variants.find((variant) => variant.size === size && variant.color === color.name);
      return { size, color: color.name, stock: previous?.stock ?? Number(form.initialStock) };
    }));

    saveProduct({
      id,
      slug,
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      discount: Number(form.discount),
      colors,
      sizes,
      variants,
      featured: current?.featured ?? false,
      bestSeller: current?.bestSeller ?? false,
      createdAt: current?.createdAt ?? new Date().toISOString().slice(0, 10),
      description: form.description.trim(),
      status: current?.status || 'active',
    }).then(async () => {
      await refreshAdminProducts();
      setMessage(current ? 'Product updated.' : 'Product added.');
      setEditingId(null);
      setForm(EMPTY_FORM);
    }).catch((reason) => setMessage(reason.message));
  };

  const removeProduct = (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalog?`)) return;
    deleteProduct(product.id);
    if (stockProductId === product.id) setStockProductId(null);
    setMessage('Product deleted.');
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-stone-500">Manage your catalog, pricing, variants and stock.</p>
        </div>
        {!editingId && <button className="btn-primary" onClick={() => { setEditingId('new'); setForm(EMPTY_FORM); setMessage(''); }}>Add product</button>}
      </div>

      {message && <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-800" role="status">{message}</p>}

      {editingId && (
        <form onSubmit={submit} className="mt-5 grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2">
          <label className="label">Product name<input className="input mt-1" required maxLength={100} value={form.name} onChange={updateForm('name')} /></label>
          <label className="label">Category
            <select className="input mt-1" value={form.category} onChange={updateForm('category')}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="label">Price (৳)<input className="input mt-1" type="number" min="1" step="1" required value={form.price} onChange={updateForm('price')} /></label>
          <label className="label">Discount (%)
            <div className="mt-1 flex gap-2">
              <input className="input" type="number" min="0" max="90" step="1" required value={form.discount} onChange={updateForm('discount')} />
              <button type="button" className="btn-outline shrink-0" onClick={() => setForm((current) => ({ ...current, discount: '0' }))}>Reset</button>
            </div>
          </label>
          <MultiValueField label="Available sizes" value={form.sizes} options={STANDARD_SIZES}
            onChange={(sizes) => setForm((current) => ({ ...current, sizes }))} placeholder="Custom size, e.g. 4-5Y" />
          <MultiValueField label="Available colors" value={form.colors} options={COLOR_PRESETS}
            onChange={(colors) => setForm((current) => ({ ...current, colors }))} placeholder="Custom color, e.g. Sky Blue" />
          <label className="label">Starting stock for new variants
            <input className="input mt-1" type="number" min="0" step="1" required value={form.initialStock} onChange={updateForm('initialStock')} />
          </label>
          <label className="label sm:col-span-2">Description<textarea className="input mt-1" rows={3} required value={form.description} onChange={updateForm('description')} /></label>
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="btn-accent">{editingId === 'new' ? 'Create product' : 'Save changes'}</button>
            <button type="button" className="btn-outline" onClick={cancelEdit}>Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-5 overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody>
            {adminProducts.map((product) => (
              <tr key={product.id} className="border-b border-stone-100 align-middle">
                <td className="p-3"><div className="flex items-center gap-3"><div className="h-12 w-10 overflow-hidden rounded"><ProductImage product={product} /></div>{product.name}</div></td>
                <td className="p-3">{product.category}</td>
                <td className="p-3">{formatTaka(finalPrice(product))}{product.discount > 0 && <span className="ml-1 text-xs text-stone-400 line-through">{formatTaka(product.price)}</span>}</td>
                <td className="p-3">{totalStock(product)} <span className={product.status === 'inactive' ? 'ml-2 text-red-600' : 'ml-2 text-green-700'}>{product.status === 'inactive' ? 'Inactive' : 'Active'}</span></td>
                <td className="p-3"><div className="flex gap-3">
                  <button className="text-accent hover:underline" onClick={() => editProduct(product)}>Edit</button>
                  <button className="text-accent hover:underline" onClick={() => setStockProductId(stockProductId === product.id ? null : product.id)}>Stock</button>
                  <button className="text-accent hover:underline" onClick={async () => {
                    const response = await fetch(`/api/admin/products/${product.id}/status`, {
                      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
                      body: JSON.stringify({ status: product.status === 'inactive' ? 'active' : 'inactive' }),
                    });
                    if (response.ok) { await refreshAdminProducts(); setMessage('Product status updated.'); }
                  }}>{product.status === 'inactive' ? 'Activate' : 'Deactivate'}</button>
                  <button className="text-red-700 hover:underline" onClick={() => removeProduct(product)}>Delete</button>
                </div></td>
              </tr>
            ))}
            {loading && <tr><td colSpan={5} className="p-8 text-center text-stone-500">Loading products...</td></tr>}
            {!loading && adminProducts.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-stone-500">No products in the catalog.</td></tr>}
          </tbody>
        </table>
      </div>

      {adminProducts.filter((product) => product.id === stockProductId).map((product) => (
        <section key={product.id} className="mt-5 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Inventory: {product.name}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {product.variants.map((variant) => (
              <label key={`${variant.size}-${variant.color}`} className="flex items-center justify-between gap-3 rounded-md border border-stone-200 p-3 text-sm">
                <span>{variant.size} · {variant.color}</span>
                <input aria-label={`${variant.size} ${variant.color} stock`} className="input w-24" type="number" min="0" step="1" value={variant.stock}
                  onChange={(event) => updateVariantStock(product.id, variant.size, variant.color, Math.max(0, Number(event.target.value) || 0))} />
              </label>
            ))}
          </div>
          <div className="mt-6 border-t border-stone-200 pt-5">
            <h3 className="font-semibold">Product images</h3>
            <label className="mt-3 block text-sm">Upload images
              <input className="input mt-1" type="file" accept="image/jpeg,image/png,image/webp" multiple
                onChange={async (event) => {
                  if (!event.target.files?.length) return;
                  const formData = new FormData();
                  [...event.target.files].forEach((file) => formData.append('images', file));
                  const response = await fetch(`/api/admin/products/${product.id}/images`, {
                    method: 'POST', credentials: 'include', body: formData,
                  });
                  const data = await response.json();
                  if (!response.ok) { setMessage(data.message || 'Image upload failed.'); return; }
                  await refreshAdminProducts();
                  setMessage('Images uploaded.');
                  event.target.value = '';
                }} />
            </label>
            {product.images?.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {product.images.map((image) => (
                  <div key={image.id} className="overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
                    <img src={image.imageUrl} alt={product.name} className="aspect-[4/5] w-full object-cover" />
                    <div className="flex items-center justify-between gap-2 p-2 text-xs">
                      <button className={image.isPrimary ? 'font-semibold text-green-700' : 'text-accent'}
                        onClick={async () => {
                          const response = await fetch(`/api/admin/products/${product.id}/images/${image.id}/primary`, { method: 'PATCH', credentials: 'include' });
                          if (response.ok) { await refreshAdminProducts(); setMessage('Primary image updated.'); }
                        }}>{image.isPrimary ? 'Primary' : 'Make primary'}</button>
                      <button className="text-red-700"
                        onClick={async () => {
                          if (!window.confirm('Remove this image?')) return;
                          const response = await fetch(`/api/admin/products/${product.id}/images/${image.id}`, { method: 'DELETE', credentials: 'include' });
                          if (response.ok) { await refreshAdminProducts(); setMessage('Image removed.'); }
                        }}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
