const express = require('express');
const orderController = require('../controllers/orderController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public route for creating orders
router.post('/', orderController.createOrder);

// Get orders by email
router.get('/email/:email', orderController.getOrdersByEmail);

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.get('/', orderController.getAllOrders);
router.get('/stats', orderController.getOrderStats);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', orderController.updateOrderStatus);

module.exports = router;