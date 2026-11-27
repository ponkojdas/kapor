# Kapor Clothing Store

## Database setup

1. Install MySQL and create or use a MySQL account that can create databases.
2. Copy `server/.env.example` to `server/.env`.
3. Set `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and a long random `JWT_SECRET`.
4. Set Cloudinary values only if product image upload will be used.
5. Run:

```powershell
npm install --prefix clothing-store/server
npm install --prefix clothing-store/client
npm run db:setup --prefix clothing-store/server
npm run db:seed-kids --prefix clothing-store/server
npm run db:seed-women --prefix clothing-store/server
npm run db:seed-men --prefix clothing-store/server
npm run db:create-admin --prefix clothing-store/server -- "Store Admin" "admin@example.com" "StrongPassword123"
```

The setup command creates the schema and tables in MySQL. The Kids, Women, and Men seed commands add the images from their `client/public/images/categories` folders as editable sample products; update their sample prices and stock in the admin panel before taking orders. Admins can edit product prices and discounts, or reset a discount to 0%.

## Run locally

Start the API in one terminal:

```powershell
npm run dev --prefix clothing-store/server
```

Start the React app in another terminal:

```powershell
npm run dev --prefix clothing-store/client
```

Open `http://localhost:5173`. The admin login is `http://localhost:5173/admin/login`.

## Security model

- Admin routes require a valid HTTP-only `auth_token` cookie.
- Server admin APIs verify the JWT role as `admin`; hiding frontend links is not enough.
- Passwords are stored with bcrypt hashes.
- Checkout totals and item prices are calculated from MySQL in a transaction.
- Order items store product name, size, color, and price snapshots.
- Public order tracking requires both the order number and the matching customer phone number.
