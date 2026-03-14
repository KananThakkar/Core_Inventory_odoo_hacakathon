// Unit of Measure routes
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const { listUom, createUom } = require('../controllers/uomController');

router.get('/', requireAuth, listUom);
router.post('/', requireAuth, createUom);

module.exports = router;
