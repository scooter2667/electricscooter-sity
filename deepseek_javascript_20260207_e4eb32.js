const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = async (config) => {
  const transporter = nodemailer.createTransport({
    host: config.smtpConfig?.host || process.env.EMAIL_HOST,
    port: config.smtpConfig?.port || process.env.EMAIL_PORT,
    secure: config.smtpConfig?.secure || false,
    auth: {
      user: config.smtpConfig?.user || process.env.EMAIL_USER,
      pass: config.smtpConfig?.pass || process.env.EMAIL_PASS
    }
  });
  
  // Verify connection
  await transporter.verify();
  return transporter;
};

// Format currency
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

// Convert USD to EUR
const usdToEur = (usd) => {
  return (usd * 0.92).toFixed(2);
};

// Send order email to admin
exports.sendOrderEmail = async (order, config) => {
  try {
    const transporter = await createTransporter(config);
    
    // Format order items
    const itemsList = order.items.map(item => 
      `  • ${item.title} (${item.color}, Size: ${item.size}) x${item.quantity} = ${formatCurrency(item.price * item.quantity)} (€${usdToEur(item.price * item.quantity)})`
    ).join('\n');
    
    const emailBody = config.emailTemplate.orderBody
      .replace('[Customer Name]', order.customerName)
      .replace('[OrderID]', order.orderId)
      .replace('[Customer Email]', order.email)
      .replace('[Order Date]', new Date(order.createdAt).toLocaleString())
      .replace('[Total]', formatCurrency(order.total))
      .replace('[EuroTotal]', usdToEur(order.total))
      .replace('[Product List]', itemsList);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: config.adminEmail,
      subject: config.emailTemplate.orderSubject.replace('[OrderID]', order.orderId),
      text: emailBody,
      html: `<pre>${emailBody}</pre>`
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`📧 Order email sent to ${config.adminEmail}`);
  } catch (error) {
    console.error('❌ Failed to send order email:', error);
    throw error;
  }
};

// Send confirmation email to customer
exports.sendCustomerConfirmation = async (order, config) => {
  try {
    if (!config.sendCustomerConfirmation) return;
    
    const transporter = await createTransporter(config);
    
    // Format order items
    const itemsList = order.items.map(item => 
      `  • ${item.title} (${item.color}, Size: ${item.size}) x${item.quantity} = ${formatCurrency(item.price * item.quantity)} (€${usdToEur(item.price * item.quantity)})`
    ).join('\n');
    
    const emailBody = config.emailTemplate.customerBody
      .replace('[Customer Name]', order.customerName)
      .replace('[OrderID]', order.orderId)
      .replace('[Order Date]', new Date(order.createdAt).toLocaleString())
      .replace('[Total]', formatCurrency(order.total))
      .replace('[EuroTotal]', usdToEur(order.total))
      .replace('[Product List]', itemsList);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: order.email,
      subject: config.emailTemplate.customerSubject.replace('[OrderID]', order.orderId),
      text: emailBody,
      html: `<pre>${emailBody}</pre>`
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`📧 Confirmation email sent to ${order.email}`);
  } catch (error) {
    console.error('❌ Failed to send customer confirmation email:', error);
    throw error;
  }
};

// Send test email
exports.sendTestEmail = async (config) => {
  try {
    const transporter = await createTransporter(config);
    
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: config.adminEmail,
      subject: 'Test Email - Cara Store Configuration',
      text: `This is a test email from Cara Store.

If you receive this email, your email configuration is working correctly.

Configuration Details:
- Admin Email: ${config.adminEmail}
- Send Notifications: ${config.sendNotifications}
- Send Customer Confirmations: ${config.sendCustomerConfirmation}

All order notifications will be sent to: ${config.adminEmail}

Best regards,
Cara Store System
      `,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #088178;">Test Email - Cara Store Configuration</h2>
          <p>This is a test email from Cara Store.</p>
          <p>If you receive this email, your email configuration is working correctly.</p>
          
          <div style="background-color: #f4f4f4; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #333;">Configuration Details:</h3>
            <ul>
              <li><strong>Admin Email:</strong> ${config.adminEmail}</li>
              <li><strong>Send Notifications:</strong> ${config.sendNotifications}</li>
              <li><strong>Send Customer Confirmations:</strong> ${config.sendCustomerConfirmation}</li>
            </ul>
          </div>
          
          <p><strong>Note:</strong> All order notifications will be sent to: ${config.adminEmail}</p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #666; font-size: 12px;">Best regards,<br>Cara Store System</p>
        </div>
      `
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`📧 Test email sent to ${config.adminEmail}`);
  } catch (error) {
    console.error('❌ Failed to send test email:', error);
    throw error;
  }
};