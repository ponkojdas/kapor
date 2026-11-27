import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const { pathname } = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshProducts = useCallback(async () => {
    setError('');
    const response = await fetch('/api/products');
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Unable to load products.');
    }
    const data = await response.json();
    setProducts(data.products);
  }, []);

  useEffect(() => {
    refreshProducts()
      .catch((reason) => setError(reason.message))
      .finally(() => setLoading(false));
  }, [pathname, refreshProducts]);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshProducts().catch((reason) => setError(reason.message));
      }
    };
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [refreshProducts]);

  const value = useMemo(() => ({
    products,
    loading,
    error,
    refreshProducts,
    async saveProduct(product) {
      const exists = products.some((item) => item.id === product.id);
      const body = {
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        discountPercent: product.discount,
        status: product.status || 'active',
        sizes: product.sizes,
        colors: product.colors,
        variants: product.variants,
      };
      const response = await fetch(exists ? `/api/admin/products/${product.id}` : '/api/admin/products', {
        method: exists ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to save product.');
      await refreshProducts();
      return data.product;
    },
    async deleteProduct(id) {
      const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error('Unable to deactivate product.');
      await refreshProducts();
    },
    async updateVariantStock(id, size, color, stock) {
      const response = await fetch(`/api/admin/products/${id}/variants`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ size, color, stock }),
      });
      if (!response.ok) throw new Error('Unable to update stock.');
      await refreshProducts();
    },
  }), [products, loading, error, refreshProducts]);

  return <ProductContext.Provider value={value}>{children}</ProductContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) throw new Error('useProducts must be used within ProductProvider.');
  return context;
}
