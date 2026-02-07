const express = require('express');
const authController = require('../controllers/authController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/admin/login', authController.adminLogin);
router.post('/register', authController.register);

// One-time admin setup (protected with a setup token or first-time only)
router.post('/init-admin', authController.initAdmin);

// Protected routes
router.use(protect);
router.get('/me', authController.getMe);

module.exports = router;