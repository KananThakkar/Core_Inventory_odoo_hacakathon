const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  db.all(
    `SELECT l.*, w.name as warehouse_name, w.short_code as warehouse_code 
     FROM locations l 
     LEFT JOIN warehouses w ON l.warehouse_id = w.id 
     ORDER BY l.name`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch locations' });
      res.json(rows);
    }
  );
});

router.post('/', (req, res) => {
  const { name, short_code, warehouse_id } = req.body;
  if (!name || !short_code || !warehouse_id) {
    return res.status(400).json({ error: 'Name, Short Code and Warehouse are required' });
  }
  db.run('INSERT INTO locations (name, short_code, warehouse_id) VALUES (?, ?, ?)',
    [name, short_code, warehouse_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, name, short_code, warehouse_id });
    }
  );
});

router.put('/:id', (req, res) => {
  const { name, short_code, warehouse_id } = req.body;
  const id = req.params.id;
  if (!name || !short_code || !warehouse_id) {
    return res.status(400).json({ error: 'Name, Short Code and Warehouse are required' });
  }
  db.run('UPDATE locations SET name = ?, short_code = ?, warehouse_id = ? WHERE id = ?',
    [name, short_code, warehouse_id, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Location not found' });
      res.json({ id, name, short_code, warehouse_id });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM locations WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Location not found' });
    res.json({ success: true });
  });
});

module.exports = router;
