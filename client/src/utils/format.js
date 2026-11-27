export const formatTaka = (n) => '৳' + Number(n).toLocaleString('en-US');

// Price after discount, rounded to a whole taka.
export const finalPrice = (p) => Math.round(p.price * (1 - p.discount / 100));

export const totalStock = (p) => p.variants.reduce((sum, v) => sum + v.stock, 0);

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
