// Warehouse & Location routes
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const { listWarehouses, createWarehouse, updateWarehouse, deleteWarehouse, listLocations } = require('../controllers/warehouseController');

router.get('/', requireAuth, listWarehouses);
router.post('/', requireAuth, createWarehouse);
router.put('/:id', requireAuth, updateWarehouse);
router.delete('/:id', requireAuth, deleteWarehouse);

// Locations sub-route
router.get('/locations', requireAuth, listLocations);

module.exports = router;
