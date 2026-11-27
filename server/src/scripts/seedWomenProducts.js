import { seedCatalogProducts } from './seedCatalogProducts.js';

const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
const products = [
  { slug: 'ladies-premium-sweatshirt', name: 'Ladies Premium Sweatshirt', image: 'women-1.jpg', price: 1290, discount: 17, color: 'Pink', hex: '#e8a0b4' },
  { slug: 'women-olive-embroidered-tunic', name: 'Women Olive Embroidered Tunic', image: 'women-2.jpg', price: 1590, discount: 15, color: 'Olive', hex: '#6b705c' },
  { slug: 'women-teal-printed-kurti-set', name: 'Women Teal Printed Kurti Set', image: 'women-3.jpg', price: 2290, discount: 20, color: 'Teal', hex: '#0f766e' },
  { slug: 'women-peach-embroidered-kurti', name: 'Women Peach Embroidered Kurti', image: 'women-4.jpg', price: 2490, discount: 20, color: 'Orange', hex: '#ea8a62' },
  { slug: 'women-beige-embroidered-tunic', name: 'Women Beige Embroidered Tunic', image: 'women-5.jpg', price: 1890, discount: 15, color: 'Beige', hex: '#d6c3a5' },
  { slug: 'women-maroon-embroidered-kurti', name: 'Women Maroon Embroidered Kurti', image: 'women-6.jpg', price: 1790, discount: 17, color: 'Maroon', hex: '#7f1d1d' },
  { slug: 'women-plum-kurti-set', name: 'Women Plum Kurti Set with Dupatta', image: 'women-7.jpg', price: 2890, discount: 20, color: 'Purple', hex: '#6b315d' },
  { slug: 'women-charcoal-printed-suit', name: 'Women Charcoal Printed Suit Set', image: 'women-8.jpg', price: 2690, discount: 18, color: 'Grey', hex: '#52525b' },
  { slug: 'women-plum-embroidered-suit', name: 'Women Plum Embroidered Suit', image: 'women-9.jpg', price: 2890, discount: 20, color: 'Purple', hex: '#6b315d' },
  { slug: 'women-premium-plum-suit', name: 'Women Premium Plum Suit Set', image: 'women-10.jpg', price: 2890, discount: 17, color: 'Purple', hex: '#6b315d' },
];

await seedCatalogProducts('Women', sizes, products);
