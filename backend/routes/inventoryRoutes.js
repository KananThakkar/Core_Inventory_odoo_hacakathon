// Inventory operations routes — Receipts, Deliveries, Transfers, Adjustments
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const {
  listOperations,
  getOperation,
  createReceipt,
  validateReceipt,
  createDelivery,
  validateDelivery,
  createTransfer,
  validateTransfer,
  createAdjustment,
  cancelOperation,
} = require('../controllers/inventoryController');

// List & detail
router.get('/', requireAuth, listOperations);
router.get('/:id', requireAuth, getOperation);

// Receipts
router.post('/receipts', requireAuth, createReceipt);
router.post('/receipts/:id/validate', requireAuth, validateReceipt);

// Deliveries
router.post('/deliveries', requireAuth, createDelivery);
router.post('/deliveries/:id/validate', requireAuth, validateDelivery);

// Transfers
router.post('/transfers', requireAuth, createTransfer);
router.post('/transfers/:id/validate', requireAuth, validateTransfer);

// Adjustments
router.post('/adjustments', requireAuth, createAdjustment);

// Cancel any operation
router.post('/:id/cancel', requireAuth, cancelOperation);

module.exports = router;
