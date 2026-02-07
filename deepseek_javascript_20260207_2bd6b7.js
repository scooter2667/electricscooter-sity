const express = require('express');
const emailController = require('../controllers/emailController');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Protected admin routes
router.use(protect);
router.use(restrictTo('admin'));

router.get('/config', emailController.getEmailConfig);
router.patch('/config', emailController.updateEmailConfig);
router.post('/test', emailController.sendTestEmail);
router.get('/templates', emailController.getEmailTemplates);
router.patch('/templates', emailController.updateEmailTemplates);

module.exports = router;