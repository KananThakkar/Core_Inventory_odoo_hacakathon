const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const db = require('./db');
const warehouseRoutes = require('./routes/warehouse');
const locationsRoutes = require('./routes/locations');
const stockRoutes = require('./routes/stock');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/stock', stockRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  db.get('SELECT COUNT(*) as c FROM products', (err, row) => {
    if (!err && row && row.c === 0) {
      db.run("INSERT INTO products (name, per_unit_cost, on_hand, free_to_use) VALUES ('Desk', 3000, 50, 45)");
      db.run("INSERT INTO products (name, per_unit_cost, on_hand, free_to_use) VALUES ('Table', 3000, 50, 50)");
      console.log('Seeded sample products (Desk, Table)');
    }
  });
});
