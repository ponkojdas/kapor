import { seedCatalogProducts } from './seedCatalogProducts.js';

const sizes = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];
const products = [
  { slug: 'kids-check-hoodie', name: 'Kids Check Hoodie', image: 'kids-1.jpg', price: 1290, discount: 15, color: 'Navy', hex: '#1e293b' },
  { slug: 'girls-premium-frock-floral', name: 'Girls Premium Frock - Floral', image: 'kids-2.jpg', price: 990, discount: 15, color: 'White', hex: '#f5f5f4' },
  { slug: 'girls-long-sleeve-top-set', name: 'Girls Long Sleeve Top & Shorts Set', image: 'kids-3.jpg', price: 895, discount: 15, color: 'Lavender', hex: '#c4b5fd' },
  { slug: 'boys-premium-tshirt-colorblock', name: 'Boys Premium Colorblock T-Shirt', image: 'kids-4.jpg', price: 790, discount: 15, color: 'Navy', hex: '#1e3a5f' },
  { slug: 'kids-premium-tshirt-green', name: 'Kids Premium T-Shirt - Green', image: 'kids-5.jpg', price: 720, discount: 17, color: 'Green', hex: '#166534' },
  { slug: 'girls-premium-frock-blue', name: 'Girls Premium Frock - Blue', image: 'kids-6.jpg', price: 1090, discount: 18, color: 'Blue', hex: '#7cb4d8' },
  { slug: 'kids-combo-set', name: 'Kids Jacket Combo Set', image: 'kids-7.jpg', price: 1190, discount: 18, color: 'Maroon', hex: '#7f1d1d' },
  { slug: 'girls-premium-frock-pattern', name: 'Girls Premium Frock - Pattern', image: 'kids-8.jpg', price: 1190, discount: 17, color: 'Black', hex: '#1f1f1f' },
  { slug: 'boys-premium-polo-shirt', name: 'Boys Premium Polo Shirt', image: 'kids-9.jpg', price: 850, discount: 18, color: 'Navy', hex: '#1e3a5f' },
  { slug: 'kids-shark-print-tshirt', name: 'Kids Shark Print T-Shirt', image: 'kids-10.jpg', price: 900, discount: 17, color: 'Blue', hex: '#2563eb' },
];

await seedCatalogProducts('Kids', sizes, products);
