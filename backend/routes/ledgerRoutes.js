// Ledger / Stock move history routes
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const { getMoveHistory } = require('../controllers/ledgerController');

router.get('/moves', requireAuth, getMoveHistory);

module.exports = router;
