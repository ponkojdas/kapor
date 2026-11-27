import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { categories, STANDARD_SIZES } from '../data/products.js';
import { useProducts } from '../context/ProductContext.jsx';
import { finalPrice } from '../utils/format.js';

export default function Products() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const size = params.get('size') || '';
  const color = params.get('color') || '';
  const max = Number(params.get('max')) || 0;
  const sort = params.get('sort') || 'newest';
  const allSizes = [...new Set([...STANDARD_SIZES, ...products.flatMap((p) => p.sizes)])];
  const allColors = [...new Set(products.flatMap((p) => p.colors.map((c) => c.name)))];

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const showcaseCategory = category || '';
  const showcaseImages = showcaseCategory
    ? Array.from({ length: 10 }, (_, index) =>
      `/images/categories/${showcaseCategory.toLowerCase()}/${showcaseCategory.toLowerCase()}-${index + 1}.jpg`
    )
    : ['/images/new-arrivals/new-arrival-1.jpeg', '/images/new-arrivals/new-arrival-2.jpeg', '/images/new-arrivals/new-arrival-3.jpeg',
      '/images/new-arrivals/new-arrival-4.jpeg', '/images/new-arrivals/new-arrival-5.jpeg', '/images/new-arrivals/new-arrival-6.jpeg'];
  const showcaseTitle = showcaseCategory ? `${showcaseCategory} Collection` : 'Kapor Collection';

  const list = useMemo(() => {
    let r = products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q.toLowerCase())) &&
      (!category || p.category === category) &&
      (!size || p.sizes.includes(size)) &&
      (!color || p.colors.some((c) => c.name === color)) &&
      (!max || finalPrice(p) <= max)
    );
    if (sort === 'price-asc') r = [...r].sort((a, b) => finalPrice(a) - finalPrice(b));
    else if (sort === 'price-desc') r = [...r].sort((a, b) => finalPrice(b) - finalPrice(a));
    else r = [...r].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return r;
  }, [products, q, category, size, color, max, sort]);

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-5">
        <div>
          <label className="label">Search</label>
          <input className="input" value={q} onChange={(e) => setParam('q', e.target.value)} placeholder="Product name" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={category} onChange={(e) => setParam('category', e.target.value)}>
            <option value="">All</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Size</label>
          <select className="input" value={size} onChange={(e) => setParam('size', e.target.value)}>
            <option value="">All</option>
            {allSizes.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Color</label>
          <select className="input" value={color} onChange={(e) => setParam('color', e.target.value)}>
            <option value="">All</option>
            {allColors.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Max price</label>
          <select className="input" value={max || ''} onChange={(e) => setParam('max', e.target.value)}>
            <option value="">Any</option>
            {[500, 1000, 1500, 2000, 3000].map((n) => <option key={n} value={n}>Up to ৳{n}</option>)}
          </select>
        </div>
        <button className="btn-outline w-full" onClick={() => setParams({})}>Clear filters</button>
      </aside>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-stone-600">{list.length} product{list.length !== 1 && 's'}</p>
          <select className="input w-auto" value={sort} onChange={(e) => setParam('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 py-8 text-center text-red-700">{error}</div>
        ) : loading ? (
          <div className="rounded-xl border border-dashed border-stone-300 py-20 text-center text-stone-500">Loading products...</div>
        ) : list.length === 0 ? (
          <div>
            <div className="mb-5">
              <h2 className="font-display text-2xl font-semibold">{showcaseTitle}</h2>
              <p className="mt-1 text-sm text-stone-500">These preview images will be replaced automatically when products are added.</p>
            </div>
            <div className={`grid grid-cols-2 gap-4 sm:gap-6 ${showcaseCategory ? 'md:grid-cols-3' : 'md:grid-cols-3'}`}>
              {showcaseImages.map((image, index) => (
                <div key={image} className="group overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                  <div className="relative aspect-[4/5] overflow-hidden bg-stone-100">
                    <img src={image} alt={`${showcaseTitle} preview ${index + 1}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/45 via-transparent to-transparent" />
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-stone-900 backdrop-blur-sm">
                      Coming soon
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
