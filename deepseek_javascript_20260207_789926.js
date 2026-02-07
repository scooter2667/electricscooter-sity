const express = require('express');
const productController = require('../controllers/productController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', productController.getAllProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/search/:query', productController.searchProducts);
router.get('/:id', productController.getProduct);

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', productController.createProduct);
router.patch('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.get('/stats', productController.getProductStats);

module.exports = router;