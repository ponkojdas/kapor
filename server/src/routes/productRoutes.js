import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, done) => {
    if (!/^image\/(jpeg|png|webp)$/.test(file.mimetype)) {
      return done(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
    done(null, true);
  },
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function loadProductShape(productId) {
  const [productRows] = await pool.execute(
    'SELECT id, name, slug, description, category, price, discount_percent AS discount, status, created_at AS createdAt FROM products WHERE id = ?',
    [productId]
  );
  if (!productRows[0]) return null;
  const [imageRows] = await pool.execute(
    'SELECT id, image_url AS imageUrl, public_id AS publicId, sort_order AS sortOrder, is_primary AS isPrimary FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC',
    [productId]
  );
  const [sizeRows] = await pool.execute('SELECT name FROM product_sizes WHERE product_id = ? ORDER BY id', [productId]);
  const [colorRows] = await pool.execute('SELECT name, hex_code AS hex FROM product_colors WHERE product_id = ? ORDER BY id', [productId]);
  const [variantRows] = await pool.execute(
    'SELECT size, color, stock FROM product_variants WHERE product_id = ? ORDER BY id',
    [productId]
  );
  const product = productRows[0];
  return {
    ...product,
    featured: false,
    bestSeller: false,
    image: imageRows.find((image) => image.isPrimary)?.imageUrl || imageRows[0]?.imageUrl || null,
    images: imageRows,
    sizes: sizeRows.map((row) => row.name),
    colors: colorRows.map((row) => ({ name: row.name, hex: row.hex || '#9ca3af' })),
    variants: variantRows,
  };
}

router.get('/products', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id FROM products
       WHERE status = 'active'
       ORDER BY created_at DESC`
    );
    const products = (await Promise.all(rows.map((row) => loadProductShape(row.id)))).filter(Boolean);
    res.json({ products });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load products.' });
  }
});

router.get('/products/:slug', async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT id FROM products WHERE slug = ? AND status = 'active' LIMIT 1", [req.params.slug]);
    if (!rows[0]) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product: await loadProductShape(rows[0].id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load product.' });
  }
});

router.get('/admin/products', requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id FROM products ORDER BY created_at DESC');
    const products = (await Promise.all(rows.map((row) => loadProductShape(row.id)))).filter(Boolean);
    res.json({ products });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load products.' });
  }
});

router.post('/admin/products', requireAdmin, async (req, res) => {
  const data = req.body;
  const name = String(data.name || '').trim();
  const description = String(data.description || '').trim();
  const category = String(data.category || '').trim();
  const price = Number(data.price);
  const discount = data.discountPercent === undefined ? 0 : Number(data.discountPercent);
  const status = data.status === 'inactive' ? 'inactive' : 'active';
  const sizes = Array.isArray(data.sizes) ? [...new Set(data.sizes.map(String).map((value) => value.trim()).filter(Boolean))] : [];
  const colors = Array.isArray(data.colors) ? data.colors : [];
  const variants = Array.isArray(data.variants) ? data.variants : [];

  if (!name || !description || !category || !Number.isFinite(price) || price <= 0 || sizes.length === 0 || colors.length === 0) {
    return res.status(400).json({ message: 'Name, description, category, price, sizes, and colors are required.' });
  }
  if (!Number.isFinite(discount) || discount < 0 || discount > 90) {
    return res.status(400).json({ message: 'Discount must be between 0 and 90.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'product';
    let slug = baseSlug;
    for (let suffix = 2; suffix < 10000; suffix += 1) {
      const [existing] = await connection.execute('SELECT id FROM products WHERE slug = ? LIMIT 1', [slug]);
      if (!existing.length) break;
      slug = `${baseSlug}-${suffix}`;
    }
    const [result] = await connection.execute(
      `INSERT INTO products (name, slug, description, category, price, discount_percent, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, slug, description, category, price.toFixed(2), discount.toFixed(2), status]
    );
    const productId = result.insertId;
    for (const size of sizes) await connection.execute('INSERT INTO product_sizes (product_id, name) VALUES (?, ?)', [productId, size]);
    for (const color of colors) {
      const colorName = String(color.name || '').trim();
      if (!colorName) continue;
      await connection.execute(
        'INSERT INTO product_colors (product_id, name, hex_code) VALUES (?, ?, ?)',
        [productId, colorName, /^#[0-9a-f]{6}$/i.test(color.hex || '') ? color.hex : null]
      );
    }
    for (const variant of variants) {
      const size = String(variant.size || '').trim();
      const color = String(variant.color || '').trim();
      const stock = Number(variant.stock);
      if (!sizes.includes(size) || !colors.some((item) => String(item.name).trim() === color) || !Number.isInteger(stock) || stock < 0) continue;
      await connection.execute(
        'INSERT INTO product_variants (product_id, size, color, stock) VALUES (?, ?, ?, ?)',
        [productId, size, color, stock]
      );
    }
    await connection.commit();
    res.status(201).json({ product: await loadProductShape(productId) });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Unable to create product.' });
  } finally {
    connection.release();
  }
});

router.put('/admin/products/:id', requireAdmin, async (req, res) => {
  const productId = Number(req.params.id);
  const data = req.body;
  const name = String(data.name || '').trim();
  const description = String(data.description || '').trim();
  const category = String(data.category || '').trim();
  const price = Number(data.price);
  const discount = data.discountPercent === undefined ? 0 : Number(data.discountPercent);
  const status = data.status === 'inactive' ? 'inactive' : 'active';
  const sizes = Array.isArray(data.sizes) ? [...new Set(data.sizes.map(String).map((value) => value.trim()).filter(Boolean))] : [];
  const colors = Array.isArray(data.colors) ? data.colors : [];
  const variants = Array.isArray(data.variants) ? data.variants : [];

  if (!name || !description || !category || !Number.isFinite(price) || price <= 0 || sizes.length === 0 || colors.length === 0) {
    return res.status(400).json({ message: 'Name, description, category, price, sizes, and colors are required.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      `UPDATE products SET name = ?, description = ?, category = ?, price = ?, discount_percent = ?, status = ? WHERE id = ?`,
      [name, description, category, price.toFixed(2), discount.toFixed(2), status, productId]
    );
    await connection.execute('DELETE FROM product_sizes WHERE product_id = ?', [productId]);
    await connection.execute('DELETE FROM product_colors WHERE product_id = ?', [productId]);
    await connection.execute('DELETE FROM product_variants WHERE product_id = ?', [productId]);
    for (const size of sizes) await connection.execute('INSERT INTO product_sizes (product_id, name) VALUES (?, ?)', [productId, size]);
    for (const color of colors) {
      const colorName = String(color.name || '').trim();
      if (!colorName) continue;
      await connection.execute(
        'INSERT INTO product_colors (product_id, name, hex_code) VALUES (?, ?, ?)',
        [productId, colorName, /^#[0-9a-f]{6}$/i.test(color.hex || '') ? color.hex : null]
      );
    }
    for (const variant of variants) {
      const size = String(variant.size || '').trim();
      const color = String(variant.color || '').trim();
      const stock = Number(variant.stock);
      if (!sizes.includes(size) || !colors.some((item) => String(item.name).trim() === color) || !Number.isInteger(stock) || stock < 0) continue;
      await connection.execute(
        'INSERT INTO product_variants (product_id, size, color, stock) VALUES (?, ?, ?, ?)',
        [productId, size, color, stock]
      );
    }
    await connection.commit();
    res.json({ product: await loadProductShape(productId) });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Unable to update product.' });
  } finally {
    connection.release();
  }
});

router.patch('/admin/products/:id/status', requireAdmin, async (req, res) => {
  const status = req.body.status === 'active' ? 'active' : 'inactive';
  await pool.execute('UPDATE products SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
  res.json({ ok: true });
});

router.patch('/admin/products/:id/variants', requireAdmin, async (req, res) => {
  const productId = Number(req.params.id);
  const size = String(req.body.size || '').trim();
  const color = String(req.body.color || '').trim();
  const stock = Number(req.body.stock);
  if (!size || !color || !Number.isInteger(stock) || stock < 0) {
    return res.status(400).json({ message: 'Valid size, color, and stock are required.' });
  }
  await pool.execute(
    `UPDATE product_variants SET stock = ?
     WHERE product_id = ? AND size = ? AND color = ?`,
    [stock, productId, size, color]
  );
  res.json({ ok: true });
});

router.delete('/admin/products/:id', requireAdmin, async (req, res) => {
  await pool.execute("UPDATE products SET status = 'inactive' WHERE id = ?", [Number(req.params.id)]);
  res.json({ ok: true });
});

router.post('/admin/products/:id/images', requireAdmin, upload.array('images', 8), async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: 'No valid images supplied.' });
  if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ message: 'Cloudinary is not configured.' });

  const productId = Number(req.params.id);
  const [productRows] = await pool.execute('SELECT id FROM products WHERE id = ? LIMIT 1', [productId]);
  if (!productRows[0]) return res.status(404).json({ message: 'Product not found.' });
  try {
    const uploads = [];
    for (const file of req.files) {
      const uploaded = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'kapor-products', resource_type: 'image', transformation: [{ width: 1600, height: 2000, crop: 'limit' }] },
          (error, result) => error ? reject(error) : resolve(result)
        );
        stream.end(file.buffer);
      });
      uploads.push(uploaded);
    }
    for (let index = 0; index < uploads.length; index += 1) {
      await pool.execute(
        'INSERT INTO product_images (product_id, image_url, public_id, sort_order, is_primary) VALUES (?, ?, ?, ?, ?)',
        [productId, uploads[index].secure_url, uploads[index].public_id, index, index === 0]
      );
    }
    res.status(201).json({ product: await loadProductShape(productId) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Image upload failed.' });
  }
});

router.delete('/admin/products/:id/images/:imageId', requireAdmin, async (req, res) => {
  const productId = Number(req.params.id);
  const imageId = Number(req.params.imageId);
  const [rows] = await pool.execute(
    'SELECT public_id AS publicId, is_primary AS isPrimary FROM product_images WHERE id = ? AND product_id = ? LIMIT 1',
    [imageId, productId]
  );
  if (!rows[0]) return res.status(404).json({ message: 'Image not found.' });
  if (rows[0].publicId && process.env.CLOUDINARY_CLOUD_NAME) {
    await cloudinary.uploader.destroy(rows[0].publicId);
  }
  await pool.execute('DELETE FROM product_images WHERE id = ? AND product_id = ?', [imageId, productId]);
  if (rows[0].isPrimary) {
    await pool.execute(
      `UPDATE product_images SET is_primary = TRUE
       WHERE product_id = ? AND id = (
         SELECT id FROM (SELECT id FROM product_images WHERE product_id = ? ORDER BY sort_order ASC LIMIT 1) AS first_image
       )`,
      [productId, productId]
    );
  }
  res.json({ product: await loadProductShape(productId) });
});

router.patch('/admin/products/:id/images/:imageId/primary', requireAdmin, async (req, res) => {
  const productId = Number(req.params.id);
  const imageId = Number(req.params.imageId);
  const [rows] = await pool.execute('SELECT id FROM product_images WHERE id = ? AND product_id = ? LIMIT 1', [imageId, productId]);
  if (!rows[0]) return res.status(404).json({ message: 'Image not found.' });
  await pool.execute('UPDATE product_images SET is_primary = FALSE WHERE product_id = ?', [productId]);
  await pool.execute('UPDATE product_images SET is_primary = TRUE WHERE id = ? AND product_id = ?', [imageId, productId]);
  res.json({ product: await loadProductShape(productId) });
});

export default router;
