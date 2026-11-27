import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { categories } from '../data/products.js';
import { useProducts } from '../context/ProductContext.jsx';

function Section({ title, link, items }) {
  return (
    <section className="mt-14">
      <div className="mb-5 flex items-end justify-between">
        <h2 className="font-display text-2xl font-semibold">{title}</h2>
        {link && <Link to={link} className="text-sm text-accent hover:underline">View all →</Link>}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

export default function Home() {
  const { products } = useProducts();
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const newestByCategory = categories.map((category) =>
    products
      .filter((product) => product.category === category)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  );
  const arrivalItems = [0, 1].flatMap((index) =>
    newestByCategory.map((categoryProducts) => categoryProducts[index]).filter(Boolean)
  );
  const best = products.filter((p) => p.bestSeller).slice(0, 4);

  return (
    <div>
      <section className="grid overflow-hidden rounded-2xl bg-accent-soft md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-14">
          <p className="text-sm font-medium uppercase tracking-widest text-accent">Winter &amp; Festive Collection</p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">Dress well, every single day.</h1>
          <p className="mt-4 max-w-md text-stone-600">Quality cotton, honest prices and delivery to every district of Bangladesh. Pay when you receive.</p>
          <div className="mt-8 flex gap-3">
            <Link to="/products" className="btn-primary">Shop now</Link>
            <Link to="/products?sort=newest" className="btn-outline">New arrivals</Link>
          </div>
        </div>
        <div className="group relative min-h-[320px] overflow-hidden bg-stone-200 sm:min-h-[400px]">
          <img
            src="/images/compressed_Gemini_Generated_Image_heaepnheaepnheae.jpeg"
            alt="Rust-colored cotton shirt from the Kapor collection"
            className="absolute inset-0 h-full w-full object-cover object-center transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/65 via-transparent to-stone-950/10" />
          <span className="absolute right-5 top-5 rounded-full border border-white/50 bg-white/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-800 backdrop-blur-sm">
            Kapor collection
          </span>
          <div className="absolute bottom-0 left-0 p-6 text-white sm:p-8">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">Everyday essentials</p>
            <p className="mt-2 font-display text-2xl font-semibold sm:text-3xl">Wear your kind of comfort.</p>
            <Link to="/products" className="mt-4 inline-flex rounded-md bg-white px-4 py-2 text-sm font-medium text-stone-900 transition hover:bg-stone-100">
              Explore collection
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {categories.map((c) => (
          <Link key={c} to={`/products?category=${c}`} className="group relative block aspect-[4/3] overflow-hidden rounded-xl bg-stone-200 shadow-sm">
            <img
              src={`/images/categories/${c.toLowerCase()}/${c.toLowerCase()}-1.jpg`}
              alt={`${c} clothing collection`}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/10 to-transparent transition group-hover:from-stone-950/85" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white sm:p-6">
              <div>
                <div className="font-display text-2xl font-semibold">{c}</div>
                <div className="mt-1 text-sm text-white/80">{products.filter((p) => p.category === c).length} styles</div>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/60 text-lg transition group-hover:bg-white group-hover:text-stone-900" aria-hidden="true">→</span>
            </div>
          </Link>
        ))}
      </section>

      <Section title="Featured" link="/products" items={featured} />
      <Section title="New Arrivals" link="/products?sort=newest" items={arrivalItems} />
      <Section title="Best Sellers" link="/products" items={best} />
    </div>
  );
}
