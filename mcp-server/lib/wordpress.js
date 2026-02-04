/**
 * WordPress REST API Client
 * Handles all WordPress API operations using Application Passwords authentication
 */

import axios from 'axios';

export class WordPressClient {
  constructor(config) {
    this.baseUrl = config.site_url.replace(/\/$/, '');
    this.username = config.wordpress.username;
    this.appPassword = config.wordpress.app_password.replace(/\s/g, ''); // Remove spaces

    // Create axios instance with auth
    this.client = axios.create({
      baseURL: `${this.baseUrl}/wp-json/wp/v2`,
      auth: {
        username: this.username,
        password: this.appPassword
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
    const allItems = [];
    let page = 1;
    const perPage = 100; // Max allowed by WordPress

    while (true) {
      const response = await this.client.get(endpoint, {
        params: { ...params, per_page: perPage, page }
      });

      allItems.push(...response.data);

      // Check if there are more pages
      const totalPages = parseInt(response.headers['x-wp-totalpages'], 10);
      if (page >= totalPages) {
        break;
      }

      page++;
    }

    return allItems;
  }

  // --- Posts ---

  async getPosts(params = {}) {
    return this.fetchAll('/posts', params);
  }

  async getPost(id) {
    const response = await this.client.get(`/posts/${id}`);
    return response.data;
  }

  async createPost(data) {
    const response = await this.client.post('/posts', data);
    return response.data;
  }

  async updatePost(id, data) {
    const response = await this.client.post(`/posts/${id}`, data);
    return response.data;
  }

  async deletePost(id, force = false) {
    const response = await this.client.delete(`/posts/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Pages ---

  async getPages(params = {}) {
    return this.fetchAll('/pages', params);
  }

  async getPage(id) {
    const response = await this.client.get(`/pages/${id}`);
    return response.data;
  }

  async createPage(data) {
    const response = await this.client.post('/pages', data);
    return response.data;
  }

  async updatePage(id, data) {
    const response = await this.client.post(`/pages/${id}`, data);
    return response.data;
  }

  async deletePage(id, force = false) {
    const response = await this.client.delete(`/pages/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Media ---

  async getMedia(params = {}) {
    return this.fetchAll('/media', params);
  }

  async getMediaItem(id) {
    const response = await this.client.get(`/media/${id}`);
    return response.data;
  }

  async updateMedia(id, data) {
    const response = await this.client.post(`/media/${id}`, data);
    return response.data;
  }

  async deleteMedia(id, force = false) {
    const response = await this.client.delete(`/media/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // Note: File uploads require multipart/form-data and are more complex
  // Will be handled separately in upload tool

  // --- Users ---

  async getUsers(params = {}) {
    return this.fetchAll('/users', params);
  }

  async getUser(id) {
    const response = await this.client.get(`/users/${id}`);
    return response.data;
  }

  async createUser(data) {
    const response = await this.client.post('/users', data);
    return response.data;
  }

  async updateUser(id, data) {
    const response = await this.client.post(`/users/${id}`, data);
    return response.data;
  }

  async deleteUser(id, reassign = null) {
    const params = { force: true };
    if (reassign) {
      params.reassign = reassign;
    }
    const response = await this.client.delete(`/users/${id}`, { params });
    return response.data;
  }

  // --- Comments ---

  async getComments(params = {}) {
    return this.fetchAll('/comments', params);
  }

  async getComment(id) {
    const response = await this.client.get(`/comments/${id}`);
    return response.data;
  }

  async createComment(data) {
    const response = await this.client.post('/comments', data);
    return response.data;
  }

  async updateComment(id, data) {
    const response = await this.client.post(`/comments/${id}`, data);
    return response.data;
  }

  async deleteComment(id, force = false) {
    const response = await this.client.delete(`/comments/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Categories ---

  async getCategories(params = {}) {
    return this.fetchAll('/categories', params);
  }

  async getCategory(id) {
    const response = await this.client.get(`/categories/${id}`);
    return response.data;
  }

  async createCategory(data) {
    const response = await this.client.post('/categories', data);
    return response.data;
  }

  async updateCategory(id, data) {
    const response = await this.client.post(`/categories/${id}`, data);
    return response.data;
  }

  async deleteCategory(id, force = false) {
    const response = await this.client.delete(`/categories/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Tags ---

  async getTags(params = {}) {
    return this.fetchAll('/tags', params);
  }

  async getTag(id) {
    const response = await this.client.get(`/tags/${id}`);
    return response.data;
  }

  async createTag(data) {
    const response = await this.client.post('/tags', data);
    return response.data;
  }

  async updateTag(id, data) {
    const response = await this.client.post(`/tags/${id}`, data);
    return response.data;
  }

  async deleteTag(id, force = false) {
    const response = await this.client.delete(`/tags/${id}`, {
      params: { force }
    });
    return response.data;
  }

  // --- Connection Test ---

  async testConnection() {
    try {
      // Test basic connectivity and auth
      const response = await this.client.get('/users/me');
      return {
        success: true,
        user: response.data,
        message: `Connected as ${response.data.name} (${response.data.username})`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: 'WordPress connection failed'
      };
    }
  }
}
