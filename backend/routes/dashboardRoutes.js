// Dashboard routes
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const { getSummary, getFilteredOperations, getAnalytics } = require('../controllers/dashboardController');

router.get('/summary', requireAuth, getSummary);
router.get('/operations', requireAuth, getFilteredOperations);
router.get('/analytics', requireAuth, getAnalytics);

module.exports = router;
