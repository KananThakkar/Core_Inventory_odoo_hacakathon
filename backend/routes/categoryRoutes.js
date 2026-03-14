// Category routes
const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/authMiddleware');
const { listCategories, createCategory } = require('../controllers/categoryController');

router.get('/', requireAuth, listCategories);
router.post('/', requireAuth, createCategory);

module.exports = router;
