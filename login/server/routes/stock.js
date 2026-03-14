const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  db.all('SELECT * FROM products ORDER BY name', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch stock' });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { name, per_unit_cost, on_hand, free_to_use } = req.body;
  if (!name || per_unit_cost == null) {
    return res.status(400).json({ error: 'Product name and per unit cost are required' });
  }
  const onHand = on_hand ?? 0;
  const freeToUse = free_to_use ?? onHand;
  db.run(
    'INSERT INTO products (name, per_unit_cost, on_hand, free_to_use) VALUES (?, ?, ?, ?)',
    [name, Number(per_unit_cost), onHand, freeToUse],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        name,
        per_unit_cost: Number(per_unit_cost),
        on_hand: onHand,
        free_to_use: freeToUse,
      });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, per_unit_cost, on_hand, free_to_use } = req.body;
  const id = req.params.id;
  if (!name || per_unit_cost == null) {
    return res.status(400).json({ error: 'Product name and per unit cost are required' });
  }
  const onHand = parseInt(on_hand, 10) ?? 0;
  const freeToUse = parseInt(free_to_use, 10) ?? onHand;
  db.run(
    'UPDATE products SET name = ?, per_unit_cost = ?, on_hand = ?, free_to_use = ? WHERE id = ?',
    [name, Number(per_unit_cost), onHand, freeToUse, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Product not found' });
      res.json({ id, name, per_unit_cost: Number(per_unit_cost), on_hand: onHand, free_to_use: freeToUse });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ success: true });
  });
});

module.exports = router;
