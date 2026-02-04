/**
 * MetaBox REST API Client
 * Handles all MetaBox custom field operations using MB REST API extension
 *
 * MetaBox extends WordPress REST API endpoints to include custom fields.
 * Instead of creating new endpoints, it adds meta_box data to existing WordPress endpoints.
 *
 * Reference: https://docs.metabox.io/extensions/mb-rest-api/
 */

import axios from 'axios';

export class MetaBoxClient {
  constructor(config) {
    this.baseUrl = config.site_url.replace(/\/$/, '');
    this.username = config.wordpress.username;
    this.appPassword = config.wordpress.app_password.replace(/\s/g, ''); // Remove spaces

    // Create axios instance with auth for WordPress endpoints
    this.wpClient = axios.create({
      baseURL: `${this.baseUrl}/wp-json/wp/v2`,
      auth: {
        username: this.username,
        password: this.appPassword
      },
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Create axios instance for MetaBox-specific endpoints
    this.mbClient = axios.create({
      baseURL: `${this.baseUrl}/wp-json/meta-box/v1`,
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
   * Get custom fields for a post/page/CPT
   * MetaBox data is included in the meta_box key of the standard WordPress response
   *
   * @param {string} postType - Post type (posts, pages, or custom post type slug)
   * @param {number} id - Post ID
   * @returns {object} - Post data including meta_box custom fields
   */
  async getPostFields(postType, id) {
    try {
      const response = await this.wpClient.get(`/${postType}/${id}`);
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Retrieved custom fields for ${postType} ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to retrieve custom fields for ${postType} ${id}`
      };
    }
  }

  /**
   * Update custom fields for a post/page/CPT
   * Send field data in the meta_box key
   *
   * @param {string} postType - Post type (posts, pages, or custom post type slug)
   * @param {number} id - Post ID
   * @param {object} fields - Object with field_id: value pairs
   * @returns {object} - Updated post data
   */
  async updatePostFields(postType, id, fields) {
    try {
      const response = await this.wpClient.post(`/${postType}/${id}`, {
        meta_box: fields
      });
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Updated custom fields for ${postType} ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to update custom fields for ${postType} ${id}`
      };
    }
  }

  /**
   * Get custom fields for a term (category, tag, or custom taxonomy)
   *
   * @param {string} taxonomy - Taxonomy slug (categories, tags, or custom taxonomy)
   * @param {number} id - Term ID
   * @returns {object} - Term data including meta_box custom fields
   */
  async getTermFields(taxonomy, id) {
    try {
      const response = await this.wpClient.get(`/${taxonomy}/${id}`);
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Retrieved custom fields for ${taxonomy} term ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to retrieve custom fields for ${taxonomy} term ${id}`
      };
    }
  }

  /**
   * Update custom fields for a term
   *
   * @param {string} taxonomy - Taxonomy slug
   * @param {number} id - Term ID
   * @param {object} fields - Object with field_id: value pairs
   * @returns {object} - Updated term data
   */
  async updateTermFields(taxonomy, id, fields) {
    try {
      const response = await this.wpClient.post(`/${taxonomy}/${id}`, {
        meta_box: fields
      });
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Updated custom fields for ${taxonomy} term ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to update custom fields for ${taxonomy} term ${id}`
      };
    }
  }

  /**
   * Get custom fields for a user
   *
   * @param {number} id - User ID
   * @returns {object} - User data including meta_box custom fields
   */
  async getUserFields(id) {
    try {
      const response = await this.wpClient.get(`/users/${id}`);
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Retrieved custom fields for user ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to retrieve custom fields for user ${id}`
      };
    }
  }

  /**
   * Update custom fields for a user
   *
   * @param {number} id - User ID
   * @param {object} fields - Object with field_id: value pairs
   * @returns {object} - Updated user data
   */
  async updateUserFields(id, fields) {
    try {
      const response = await this.wpClient.post(`/users/${id}`, {
        meta_box: fields
      });
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Updated custom fields for user ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to update custom fields for user ${id}`
      };
    }
  }

  /**
   * Get custom fields for a comment
   *
   * @param {number} id - Comment ID
   * @returns {object} - Comment data including meta_box custom fields
   */
  async getCommentFields(id) {
    try {
      const response = await this.wpClient.get(`/comments/${id}`);
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Retrieved custom fields for comment ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to retrieve custom fields for comment ${id}`
      };
    }
  }

  /**
   * Update custom fields for a comment
   *
   * @param {number} id - Comment ID
   * @param {object} fields - Object with field_id: value pairs
   * @returns {object} - Updated comment data
   */
  async updateCommentFields(id, fields) {
    try {
      const response = await this.wpClient.post(`/comments/${id}`, {
        meta_box: fields
      });
      return {
        success: true,
        data: response.data,
        meta_box: response.data.meta_box || {},
        message: `Updated custom fields for comment ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to update custom fields for comment ${id}`
      };
    }
  }

  /**
   * Get settings page data
   * Settings pages require authentication and a mandatory 'id' parameter
   * User must have the capability specified when creating the settings page
   *
   * @param {string} id - Settings page ID
   * @returns {object} - Settings page data with custom fields
   */
  async getSettingsPage(id) {
    try {
      const response = await this.mbClient.get('/settings-page', {
        params: { id }
      });
      return {
        success: true,
        data: response.data,
        message: `Retrieved settings page: ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to retrieve settings page: ${id}. Ensure you have the required capability.`
      };
    }
  }

  /**
   * Update settings page data
   * Requires authentication and appropriate user capability
   *
   * @param {string} id - Settings page ID
   * @param {object} fields - Object with field_id: value pairs
   * @returns {object} - Updated settings page data
   */
  async updateSettingsPage(id, fields) {
    try {
      const response = await this.mbClient.post('/settings-page', {
        id,
        ...fields
      });
      return {
        success: true,
        data: response.data,
        message: `Updated settings page: ${id}`
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: `Failed to update settings page: ${id}. Ensure you have the required capability.`
      };
    }
  }

  /**
   * Test MetaBox connection and availability
   * Attempts to retrieve a post to check if meta_box data is present
   */
  async testConnection() {
    try {
      // Try to get the latest post to check for meta_box support
      const response = await this.wpClient.get('/posts', {
        params: { per_page: 1 }
      });

      if (response.data && response.data.length > 0) {
        const hasMetaBox = 'meta_box' in response.data[0];
        return {
          success: true,
          hasMetaBox,
          message: hasMetaBox
            ? 'MetaBox REST API is active and working'
            : 'MetaBox REST API extension may not be installed or activated'
        };
      }

      return {
        success: true,
        hasMetaBox: false,
        message: 'No posts found to test MetaBox integration'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        status: error.response?.status,
        message: 'Failed to test MetaBox connection'
      };
    }
  }
}
