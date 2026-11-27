import 'dotenv/config';
import mysql from 'mysql2/promise';

export async function seedCatalogProducts(category, sizes, products) {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    await connection.beginTransaction();
    for (const product of products) {
      const [result] = await connection.execute(
        `INSERT INTO products (name, slug, description, category, price, discount_percent, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [
          product.name,
          product.slug,
          `${product.name}. Sample price and discount can be changed by an administrator.`,
          category,
          product.price,
          product.discount,
        ]
      );
      const productId = result.insertId;
      const [images] = await connection.execute(
        'SELECT id FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, sort_order ASC LIMIT 1',
        [productId]
      );
      if (!images.length) {
        await connection.execute(
          'INSERT INTO product_images (product_id, image_url, sort_order, is_primary) VALUES (?, ?, 0, TRUE)',
          [productId, `/images/categories/${category.toLowerCase()}/${product.image}`]
        );
      }

      await connection.execute(
        'INSERT IGNORE INTO product_colors (product_id, name, hex_code) VALUES (?, ?, ?)',
        [productId, product.color, product.hex]
      );
      for (const size of sizes) {
        await connection.execute('INSERT IGNORE INTO product_sizes (product_id, name) VALUES (?, ?)', [productId, size]);
        await connection.execute(
          'INSERT IGNORE INTO product_variants (product_id, size, color, stock) VALUES (?, ?, ?, 10)',
          [productId, size, product.color]
        );
      }
    }
    await connection.commit();
    console.log(`Seeded ${products.length} ${category} products. Prices and discounts can be edited in Admin.`);
  } catch (error) {
    await connection.rollback();
    console.error(`Unable to seed ${category} products.`, error);
    process.exitCode = 1;
  } finally {
    await connection.end();
  }
}
