/**
 * WooCommerce REST API Client
 * Handles all WooCommerce API operations using Consumer Key/Secret authentication
 */

import axios from 'axios';

export class WooCommerceClient {
  constructor(config) {
    if (!config.woocommerce?.enabled) {
      this.enabled = false;
      return;
    }

    this.enabled = true;
    this.baseUrl = config.site_url.replace(/\/$/, '');
    this.consumerKey = config.woocommerce.consumer_key;
    this.consumerSecret = config.woocommerce.consumer_secret;

    // Create axios instance with WooCommerce auth
    this.client = axios.create({
      baseURL: `${this.baseUrl}/wp-json/wc/v3`,
      auth: {
        username: this.consumerKey,
        password: this.consumerSecret
      },
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Generic method to fetch all pages of a paginated endpoint
   */
  async fetchAll(endpoint, params = {}) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled in configuration');
    }

    const allItems = [];
    let page = 1;
    const perPage = 100;

    while (true) {
      const response = await this.client.get(endpoint, {
        params: { ...params, per_page: perPage, page }
      });

      allItems.push(...response.data);

      // Check X-WP-TotalPages header
      const totalPages = parseInt(response.headers['x-wp-totalpages'], 10);
      if (page >= totalPages || response.data.length === 0) {
        break;
      }

      page++;
    }

    return allItems;
  }

  // --- Products ---

  async getProducts(params = {}) {
    return this.fetchAll('/products', params);
  }

  async getProduct(id) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.get(`/products/${id}`);
    return response.data;
  }

  async createProduct(data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.post('/products', data);
    return response.data;
  }

  async updateProduct(id, data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.put(`/products/${id}`, data);
    return response.data;
  }

  async deleteProduct(id, force = false) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.delete(`/products/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Orders ---

  async getOrders(params = {}) {
    return this.fetchAll('/orders', params);
  }

  async getOrder(id) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.get(`/orders/${id}`);
    return response.data;
  }

  async createOrder(data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.post('/orders', data);
    return response.data;
  }

  async updateOrder(id, data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.put(`/orders/${id}`, data);
    return response.data;
  }

  async deleteOrder(id, force = false) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.delete(`/orders/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Customers ---

  async getCustomers(params = {}) {
    return this.fetchAll('/customers', params);
  }

  async getCustomer(id) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.get(`/customers/${id}`);
    return response.data;
  }

  async createCustomer(data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.post('/customers', data);
    return response.data;
  }

  async updateCustomer(id, data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.put(`/customers/${id}`, data);
    return response.data;
  }

  async deleteCustomer(id, force = false) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.delete(`/customers/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Coupons ---

  async getCoupons(params = {}) {
    return this.fetchAll('/coupons', params);
  }

  async getCoupon(id) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.get(`/coupons/${id}`);
    return response.data;
  }

  async createCoupon(data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.post('/coupons', data);
    return response.data;
  }

  async updateCoupon(id, data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.put(`/coupons/${id}`, data);
    return response.data;
  }

  async deleteCoupon(id, force = false) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.delete(`/coupons/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Product Categories ---

  async getProductCategories(params = {}) {
    return this.fetchAll('/products/categories', params);
  }

  async getProductCategory(id) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.get(`/products/categories/${id}`);
    return response.data;
  }

  async createProductCategory(data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.post('/products/categories', data);
    return response.data;
  }

  async updateProductCategory(id, data) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.put(`/products/categories/${id}`, data);
    return response.data;
  }

  async deleteProductCategory(id, force = false) {
    if (!this.enabled) {
      throw new Error('WooCommerce is not enabled');
    }
    const response = await this.client.delete(`/products/categories/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Connection Test ---

  async testConnection() {
    if (!this.enabled) {
      return {
        success: false,
        enabled: false,
        message: 'WooCommerce is not enabled in configuration'
      };
    }

    try {
      // Test by fetching system status or a simple endpoint
      const response = await this.client.get('/system_status');
      return {
        success: true,
        enabled: true,
        version: response.data.environment?.version || 'unknown',
        message: `WooCommerce connected (v${response.data.environment?.version || 'unknown'})`
      };
    } catch (error) {
      // If system_status fails, try a simpler endpoint
      try {
        await this.client.get('/products', { params: { per_page: 1 } });
        return {
          success: true,
          enabled: true,
          message: 'WooCommerce connected'
        };
      } catch (fallbackError) {
        return {
          success: false,
          enabled: true,
          error: fallbackError.message,
          status: fallbackError.response?.status,
          message: 'WooCommerce connection failed'
        };
      }
    }
  }
}
