import { seedCatalogProducts } from './seedCatalogProducts.js';

const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
const products = [
  { slug: 'mens-charcoal-premium-tshirt', name: "Men's Charcoal Premium T-Shirt", image: 'men-1.jpg', price: 790, discount: 15, color: 'Grey', hex: '#57534e' },
  { slug: 'mens-black-sport-tshirt', name: "Men's Black Sport T-Shirt", image: 'men-2.jpg', price: 850, discount: 18, color: 'Black', hex: '#1f1f1f' },
  { slug: 'mens-move-graphic-tshirt', name: "Men's Move Graphic T-Shirt", image: 'men-3.jpg', price: 790, discount: 15, color: 'Black', hex: '#1f1f1f' },
  { slug: 'mens-teal-premium-tshirt', name: "Men's Teal Premium T-Shirt", image: 'men-4.jpg', price: 690, discount: 15, color: 'Teal', hex: '#5f9ea0' },
  { slug: 'mens-maroon-navy-hoodie', name: "Men's Maroon & Navy Hoodie", image: 'men-5.jpg', price: 1890, discount: 18, color: 'Maroon', hex: '#7f1d1d' },
  { slug: 'mens-olive-half-zip-hoodie', name: "Men's Olive Half-Zip Hoodie", image: 'men-6.jpg', price: 1590, discount: 15, color: 'Olive', hex: '#6b705c' },
  { slug: 'mens-navy-graphic-hoodie', name: "Men's Navy Graphic Hoodie", image: 'men-7.jpg', price: 1790, discount: 18, color: 'Navy', hex: '#1e3a5f' },
  { slug: 'mens-check-casual-shirt', name: "Men's Check Casual Shirt", image: 'men-8.jpg', price: 1290, discount: 15, color: 'Navy', hex: '#1e3a5f' },
  { slug: 'mens-dark-olive-shirt', name: "Men's Dark Olive Shirt", image: 'men-9.jpg', price: 1490, discount: 17, color: 'Olive', hex: '#4b4a3f' },
  { slug: 'mens-blue-short-sleeve-shirt', name: "Men's Blue Short-Sleeve Shirt", image: 'men-10.jpg', price: 1290, discount: 15, color: 'Blue', hex: '#2563eb' },
];

await seedCatalogProducts('Men', sizes, products);
