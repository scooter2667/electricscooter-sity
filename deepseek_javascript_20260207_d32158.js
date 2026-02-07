const mongoose = require('mongoose');

const emailConfigSchema = new mongoose.Schema({
  adminEmail: {
    type: String,
    required: [true, 'Admin email is required'],
    default: 'electricscooters984@gmail.com'
  },
  sendNotifications: {
    type: Boolean,
    default: true
  },
  sendCustomerConfirmation: {
    type: Boolean,
    default: true
  },
  emailTemplate: {
    orderSubject: {
      type: String,
      default: 'New Order Received - Order #[OrderID]'
    },
    orderBody: {
      type: String,
      default: `New order received from [Customer Name]

Order Details:
- Order ID: #[OrderID]
- Customer: [Customer Name]
- Email: [Customer Email]
- Date: [Order Date]
- Total Amount: $[Total] (€[EuroTotal])

Items Ordered:
[Product List]

Order Status: Pending`
    },
    customerSubject: {
      type: String,
      default: 'Order Confirmation - Order #[OrderID]'
    },
    customerBody: {
      type: String,
      default: `Dear [Customer Name],

Thank you for your order! We have received your order and it is being processed.

Order Details:
- Order ID: #[OrderID]
- Date: [Order Date]
- Total Amount: $[Total] (€[EuroTotal])

Items Ordered:
[Product List]

Your order status: Pending

We will notify you once your order has been shipped. If you have any questions, please contact us.

Best regards,
Cara Store Team`
    }
  },
  smtpConfig: {
    host: String,
    port: Number,
    secure: Boolean,
    user: String,
    pass: String
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Ensure only one configuration exists
emailConfigSchema.statics.getConfig = async function() {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

const EmailConfig = mongoose.model('EmailConfig', emailConfigSchema);

module.exports = EmailConfig;