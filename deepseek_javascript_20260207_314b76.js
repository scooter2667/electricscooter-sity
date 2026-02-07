// Constants
const API_BASE_URL = 'http://localhost:5000/api';
const USD_TO_EUR_RATE = 0.92;

// State
let products = [];
let cart = [];
let currentProduct = null;
let selectedColor = "black";
let orders = [];
let editingProductId = null;
let selectedColors = [];
let isAdminLoggedIn = false;
let authToken = null;

// API Helper Functions
const api = {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const config = {
      ...options,
      headers
    };
    
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }
      
      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
  
  // Products
  async getProducts() {
    const data = await this.request('/products');
    return data.data;
  },
  
  async getProduct(id) {
    const data = await this.request(`/products/${id}`);
    return data.data;
  },
  
  async createProduct(productData) {
    const data = await this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
    return data.data;
  },
  
  async updateProduct(id, productData) {
    const data = await this.request(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(productData)
    });
    return data.data;
  },
  
  async deleteProduct(id) {
    await this.request(`/products/${id}`, {
      method: 'DELETE'
    });
  },
  
  // Orders
  async createOrder(orderData) {
    const data = await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
    return data.data;
  },
  
  async getOrders() {
    const data = await this.request('/orders');
    return data.data;
  },
  
  async updateOrderStatus(id, status) {
    const data = await this.request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return data.data;
  },
  
  async deleteOrder(id) {
    await this.request(`/orders/${id}`, {
      method: 'DELETE'
    });
  },
  
  // Auth
  async adminLogin(email, password) {
    const data = await this.request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    return data;
  },
  
  // Email
  async getEmailConfig() {
    const data = await this.request('/email/config');
    return data.data;
  },
  
  async updateEmailConfig(config) {
    const data = await this.request('/email/config', {
      method: 'PATCH',
      body: JSON.stringify(config)
    });
    return data.data;
  },
  
  async sendTestEmail() {
    const data = await this.request('/email/test', {
      method: 'POST'
    });
    return data;
  }
};

// Rest of your frontend functions remain similar but use the API calls
// For example, update your login function:
async function loginToAdmin() {
  const email = document.getElementById('adminEmail').value;
  const password = document.getElementById('adminPassword').value;
  
  try {
    const result = await api.adminLogin(email, password);
    isAdminLoggedIn = true;
    authToken = result.token;
    document.getElementById('adminPanel').style.display = 'block';
    closeLoginModal();
    showNotification("Admin login successful!");
  } catch (error) {
    document.getElementById('loginMessage').textContent = error.message;
    document.getElementById('loginMessage').className = 'login-message error';
  }
}

// Update your product loading:
async function loadProducts() {
  try {
    products = await api.getProducts();
    renderProducts();
  } catch (error) {
    console.error('Failed to load products:', error);
    showNotification('Failed to load products');
  }
}

// Update your order creation:
async function processOrder() {
  const customerName = document.getElementById('customerName').value.trim();
  const customerEmail = document.getElementById('customerEmail').value.trim();
  
  if (!customerName || !customerEmail) {
    showNotification('Please fill in all required fields!');
    return;
  }
  
  const orderItems = cart.map(item => ({
    productId: item.id,
    quantity: item.quantity,
    color: item.color,
    size: item.size
  }));
  
  try {
    const order = await api.createOrder({
      customerName,
      email: customerEmail,
      items: orderItems
    });
    
    // Clear cart
    cart = [];
    updateCartCount();
    updateCartDisplay();
    closeCheckoutModal();
    closeCart();
    
    showNotification(`Order #${order.orderId} placed successfully!`);
  } catch (error) {
    showNotification(`Failed to place order: ${error.message}`);
  }
}