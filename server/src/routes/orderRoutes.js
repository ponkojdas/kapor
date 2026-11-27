import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const PHONE_RE = /^01[3-9]\d{8}$/;

function generateOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `ORD-${date}-${random}`;
}

async function getOrderDetails(connection, orderId) {
  const [orderRows] = await connection.execute(
    `SELECT id, order_number AS orderNumber, customer_name AS customerName, customer_phone AS customerPhone,
            customer_email AS customerEmail, district, upazila, address, notes, payment_method AS paymentMethod,
            payment_status AS paymentStatus, subtotal, delivery_charge AS deliveryCharge, total, status,
            created_at AS createdAt, updated_at AS updatedAt
     FROM orders WHERE id = ?`,
    [orderId]
  );
  if (!orderRows[0]) return null;
  const [itemRows] = await connection.execute(
    `SELECT product_id AS productId, product_name_snapshot AS productName, size_snapshot AS size,
            color_snapshot AS color, unit_price_snapshot AS unitPrice, quantity,
            line_total AS lineTotal
     FROM order_items WHERE order_id = ?`,
    [orderId]
  );
  const [historyRows] = await connection.execute(
    'SELECT status, created_at AS at FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC',
    [orderId]
  );
  return {
    ...orderRows[0],
    customer: { name: orderRows[0].customerName, phone: orderRows[0].customerPhone, email: orderRows[0].customerEmail },
    items: itemRows,
    history: historyRows,
  };
}

router.post('/orders', async (req, res) => {
  const customer = req.body.customer || {};
  const name = String(customer.name || '').trim();
  const phone = String(customer.phone || '').trim();
  const email = String(customer.email || '').trim();
  const district = String(req.body.district || '').trim();
  const upazila = String(req.body.upazila || '').trim();
  const address = String(req.body.address || '').trim();
  const notes = String(req.body.notes || '').trim();
  const items = Array.isArray(req.body.items) ? req.body.items : [];

  if (name.length < 3 || !PHONE_RE.test(phone) || !district || upazila.length < 1 || address.length < 10 || items.length === 0) {
    return res.status(400).json({ message: 'Valid customer information and at least one item are required.' });
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Email address is invalid.' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let subtotal = 0;
    const snapshots = [];

    for (const item of items) {
      const productId = Number(item.productId);
      const size = String(item.size || '').trim();
      const color = String(item.color || '').trim();
      const quantity = Number(item.quantity);
      if (!Number.isInteger(productId) || productId <= 0 || !size || !color || !Number.isInteger(quantity) || quantity <= 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'One or more order items are invalid.' });
      }

      const [productRows] = await connection.execute(
        `SELECT id, name, price, discount_percent
         FROM products
         WHERE id = ? AND status = 'active'
         LIMIT 1
         FOR UPDATE`,
        [productId]
      );
      if (!productRows[0]) {
        await connection.rollback();
        return res.status(400).json({ message: 'An item is no longer available.' });
      }

      const [variantRows] = await connection.execute(
        `SELECT stock FROM product_variants
         WHERE product_id = ? AND size = ? AND color = ?
         LIMIT 1
         FOR UPDATE`,
        [productId, size, color]
      );
      if (!variantRows[0] || variantRows[0].stock < quantity) {
        await connection.rollback();
        return res.status(409).json({ message: `Not enough stock for ${productRows[0].name}.` });
      }

      const unitPrice = Number(productRows[0].price) * (1 - Number(productRows[0].discount_percent) / 100);
      const roundedPrice = Math.round(unitPrice * 100) / 100;
      const lineTotal = Math.round(roundedPrice * quantity * 100) / 100;
      subtotal += lineTotal;
      snapshots.push({
        productId,
        productName: productRows[0].name,
        size,
        color,
        unitPrice: roundedPrice,
        quantity,
        lineTotal,
      });

      await connection.execute(
        'UPDATE product_variants SET stock = stock - ? WHERE product_id = ? AND size = ? AND color = ?',
        [quantity, productId, size, color]
      );
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const deliveryCharge = ['Dhaka', 'Dhaka City'].includes(district) ? 60 : 120;
    const total = Math.round((subtotal + deliveryCharge) * 100) / 100;
    const orderNumber = generateOrderNumber();
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (order_number, customer_name, customer_phone, customer_email, district, upazila, address, notes,
        payment_method, payment_status, subtotal, delivery_charge, total, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery', 'Pending', ?, ?, ?, 'Pending')`,
      [orderNumber, name, phone, email || null, district, upazila, address, notes || null, subtotal.toFixed(2), deliveryCharge.toFixed(2), total.toFixed(2)]
    );
    const orderId = orderResult.insertId;

    for (const item of snapshots) {
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, product_name_snapshot, size_snapshot, color_snapshot, unit_price_snapshot, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.productName, item.size, item.color, item.unitPrice.toFixed(2), item.quantity, item.lineTotal.toFixed(2)]
      );
    }
    await connection.execute(
      "INSERT INTO order_status_history (order_id, status, changed_by) VALUES (?, 'Pending', NULL)",
      [orderId]
    );
    await connection.commit();
    res.status(201).json({ order: await getOrderDetails(pool, orderId) });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Unable to place order.' });
  } finally {
    connection.release();
  }
});

router.get('/orders/:orderNumber/track', async (req, res) => {
  const phone = String(req.query.phone || '').trim();
  if (!PHONE_RE.test(phone)) return res.status(400).json({ message: 'Enter a valid phone number.' });
  try {
    const [orderRows] = await pool.execute(
      'SELECT id FROM orders WHERE order_number = ? AND customer_phone = ? LIMIT 1',
      [req.params.orderNumber, phone]
    );
    if (!orderRows[0]) return res.status(404).json({ message: 'Order not found for this phone number.' });
    res.json({ order: await getOrderDetails(pool, orderRows[0].id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to track order.' });
  }
});

router.get('/admin/orders', requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, order_number AS orderNumber, customer_name AS customerName, customer_phone AS customerPhone,
              district, upazila, address, payment_method AS paymentMethod, payment_status AS paymentStatus,
              subtotal, delivery_charge AS deliveryCharge, total, status, created_at AS createdAt
       FROM orders ORDER BY created_at DESC`
    );
    res.json({ orders: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load orders.' });
  }
});

router.get('/admin/orders/:orderNumber', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id FROM orders WHERE order_number = ? LIMIT 1', [req.params.orderNumber]);
    if (!rows[0]) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order: await getOrderDetails(pool, rows[0].id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load order.' });
  }
});

router.patch('/admin/orders/:orderNumber/status', requireAdmin, async (req, res) => {
  const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];
  const status = String(req.body.status || '');
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid order status.' });

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT id FROM orders WHERE order_number = ? LIMIT 1 FOR UPDATE', [req.params.orderNumber]);
    if (!rows[0]) {
      await connection.rollback();
      return res.status(404).json({ message: 'Order not found.' });
    }
    await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, rows[0].id]);
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, changed_by) VALUES (?, ?, ?)',
      [rows[0].id, status, req.user.sub]
    );
    await connection.commit();
    res.json({ order: await getOrderDetails(pool, rows[0].id) });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Unable to update order status.' });
  } finally {
    connection.release();
  }
});

export default router;
