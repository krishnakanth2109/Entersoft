const express = require('express');
const {
  getBugs,
  createBug,
  updateBug,
} = require('../controllers/bugController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, getBugs).post(protect, createBug);
router.route('/:id').put(protect, updateBug);

module.exports = router;