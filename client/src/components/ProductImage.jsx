// Placeholder garment drawing. Later, real photos from Cloudinary replace this:
// if a product has an `image` URL, we show <img> instead.
const SHAPES = {
  tee: 'M70 30 L38 58 L56 88 L70 78 L70 172 L130 172 L130 78 L144 88 L162 58 L130 30 Q100 50 70 30 Z',
  dress: 'M80 28 L120 28 L128 82 L158 172 L42 172 L72 82 Z',
};

export default function ProductImage({ product, color, className = '' }) {
  if (product.image) {
    return <img src={product.image} alt={product.name} className={`h-full w-full object-cover ${className}`} />;
  }
  const hex = color || product.colors?.[0]?.hex || '#d6d3d1';
  const shape = product.name.match(/Kurti|Saree/) ? SHAPES.dress : SHAPES.tee;
  return (
    <div className={`flex h-full w-full items-center justify-center bg-stone-100 ${className}`}>
      <svg viewBox="0 0 200 200" className="h-4/5 w-4/5" role="img" aria-label={product.name}>
        <path d={shape} fill={hex} stroke="rgba(0,0,0,0.18)" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
