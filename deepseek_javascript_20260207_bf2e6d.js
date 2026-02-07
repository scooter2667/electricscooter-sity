const EmailConfig = require('../models/EmailConfig');
const { sendTestEmail } = require('../utils/emailService');

// @desc    Get email configuration
// @route   GET /api/email/config
// @access  Private/Admin
exports.getEmailConfig = async (req, res, next) => {
  try {
    const config = await EmailConfig.getConfig();
    
    res.status(200).json({
      status: 'success',
      data: config
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update email configuration
// @route   PATCH /api/email/config
// @access  Private/Admin
exports.updateEmailConfig = async (req, res, next) => {
  try {
    let config = await EmailConfig.findOne();
    
    if (!config) {
      config = await EmailConfig.create(req.body);
    } else {
      config = await EmailConfig.findByIdAndUpdate(
        config._id,
        req.body,
        {
          new: true,
          runValidators: true
        }
      );
    }
    
    res.status(200).json({
      status: 'success',
      data: config
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send test email
// @route   POST /api/email/test
// @access  Private/Admin
exports.sendTestEmail = async (req, res, next) => {
  try {
    const config = await EmailConfig.getConfig();
    
    await sendTestEmail(config);
    
    res.status(200).json({
      status: 'success',
      message: 'Test email sent successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to send test email',
      error: error.message
    });
  }
};

// @desc    Get email templates
// @route   GET /api/email/templates
// @access  Private/Admin
exports.getEmailTemplates = async (req, res, next) => {
  try {
    const config = await EmailConfig.getConfig();
    
    res.status(200).json({
      status: 'success',
      data: config.emailTemplate
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update email templates
// @route   PATCH /api/email/templates
// @access  Private/Admin
exports.updateEmailTemplates = async (req, res, next) => {
  try {
    const config = await EmailConfig.findOneAndUpdate(
      {},
      { $set: { emailTemplate: req.body } },
      {
        new: true,
        runValidators: true
      }
    );
    
    res.status(200).json({
      status: 'success',
      data: config.emailTemplate
    });
  } catch (error) {
    next(error);
  }
};