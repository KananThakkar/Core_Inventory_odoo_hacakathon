const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  db.all('SELECT * FROM warehouses ORDER BY name', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch warehouses' });
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { name, short_code, address } = req.body;
  if (!name || !short_code) {
    return res.status(400).json({ error: 'Name and Short Code are required' });
  }
  db.run('INSERT INTO warehouses (name, short_code, address) VALUES (?, ?, ?)',
    [name, short_code, address || ''],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, name, short_code, address: address || '' });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, short_code, address } = req.body;
  const id = req.params.id;
  if (!name || !short_code) {
    return res.status(400).json({ error: 'Name and Short Code are required' });
  }
  db.run('UPDATE warehouses SET name = ?, short_code = ?, address = ? WHERE id = ?',
    [name, short_code, address || '', id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Warehouse not found' });
      res.json({ id, name, short_code, address: address || '' });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM warehouses WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Warehouse not found' });
    res.json({ success: true });
  });
});

module.exports = router;
