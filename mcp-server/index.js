#!/usr/bin/env node

/**
 * WooCommerce & WordPress MCP Server
 * Provides comprehensive API access to WordPress and WooCommerce sites
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { loadConfig } from './lib/config.js';
import { WordPressClient } from './lib/wordpress.js';
import { WooCommerceClient } from './lib/woocommerce.js';
import { MetaBoxClient } from './lib/metabox.js';
import { BackupManager } from './lib/backup.js';

// Initialize server
const server = new Server(
  {
    name: 'woocommerce-wordpress',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Global clients (initialized on first tool call)
let config = null;
let wpClient = null;
let wcClient = null;
let mbClient = null;
let backupManager = null;
let initialized = false;

/**
 * Initialize clients from configuration
 */
async function initialize() {
  if (initialized) return;

  try {
    config = await loadConfig();
    wpClient = new WordPressClient(config);
    wcClient = new WooCommerceClient(config);
    mbClient = new MetaBoxClient(config);
    backupManager = new BackupManager(config, wpClient, wcClient);
    initialized = true;
    console.error('[MCP] Initialized with site:', config.site_url);
  } catch (error) {
    console.error('[MCP] Initialization error:', error.message);
    throw error;
  }
}

/**
 * List available tools
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  await initialize();

  const tools = [
    // Connection testing
    {
      name: 'check_connection',
      description: 'Test connectivity to WordPress and WooCommerce APIs',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },

    // WordPress - Posts
    {
      name: 'wordpress_get_posts',
      description: 'Get all WordPress posts with optional filters',
      inputSchema: {
        type: 'object',
        properties: {
          search: { type: 'string', description: 'Search term' },
          status: { type: 'string', description: 'Post status (publish, draft, etc.)' },
          author: { type: 'number', description: 'Author ID' },
          categories: { type: 'string', description: 'Comma-separated category IDs' },
        },
      },
    },
    {
      name: 'wordpress_get_post',
      description: 'Get a single WordPress post by ID',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Post ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_create_post',
      description: 'Create a new WordPress post',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Post title' },
          content: { type: 'string', description: 'Post content (HTML)' },
          status: { type: 'string', description: 'Post status (draft, publish, etc.)' },
          excerpt: { type: 'string', description: 'Post excerpt' },
          categories: { type: 'array', items: { type: 'number' }, description: 'Category IDs' },
          tags: { type: 'array', items: { type: 'number' }, description: 'Tag IDs' },
        },
        required: ['title', 'content'],
      },
    },
    {
      name: 'wordpress_update_post',
      description: 'Update an existing WordPress post',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Post ID' },
          title: { type: 'string', description: 'Post title' },
          content: { type: 'string', description: 'Post content (HTML)' },
          status: { type: 'string', description: 'Post status' },
          excerpt: { type: 'string', description: 'Post excerpt' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_delete_post',
      description: 'Delete a WordPress post',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Post ID' },
          force: { type: 'boolean', description: 'Force delete (bypass trash)' },
        },
        required: ['id'],
      },
    },

    // WordPress - Pages
    {
      name: 'wordpress_get_pages',
      description: 'Get all WordPress pages',
      inputSchema: {
        type: 'object',
        properties: {
          search: { type: 'string', description: 'Search term' },
          status: { type: 'string', description: 'Page status' },
        },
      },
    },
    {
      name: 'wordpress_get_page',
      description: 'Get a single WordPress page by ID',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Page ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_create_page',
      description: 'Create a new WordPress page',
      inputSchema: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Page title' },
          content: { type: 'string', description: 'Page content (HTML)' },
          status: { type: 'string', description: 'Page status' },
          parent: { type: 'number', description: 'Parent page ID' },
        },
        required: ['title', 'content'],
      },
    },
    {
      name: 'wordpress_update_page',
      description: 'Update an existing WordPress page',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Page ID' },
          title: { type: 'string', description: 'Page title' },
          content: { type: 'string', description: 'Page content' },
          status: { type: 'string', description: 'Page status' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_delete_page',
      description: 'Delete a WordPress page',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Page ID' },
          force: { type: 'boolean', description: 'Force delete' },
        },
        required: ['id'],
      },
    },

    // WordPress - Media
    {
      name: 'wordpress_get_media',
      description: 'Get media library items',
      inputSchema: {
        type: 'object',
        properties: {
          search: { type: 'string', description: 'Search term' },
          media_type: { type: 'string', description: 'Media type (image, video, etc.)' },
        },
      },
    },
    {
      name: 'wordpress_get_media_item',
      description: 'Get a single media item by ID',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Media ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_update_media',
      description: 'Update media item metadata',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Media ID' },
          title: { type: 'string', description: 'Media title' },
          caption: { type: 'string', description: 'Media caption' },
          alt_text: { type: 'string', description: 'Alt text' },
        },
        required: ['id'],
      },
    },
    {
      name: 'wordpress_delete_media',
      description: 'Delete a media item',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Media ID' },
          force: { type: 'boolean', description: 'Force delete' },
        },
        required: ['id'],
      },
    },

    // WordPress - Categories & Tags
    {
      name: 'wordpress_get_categories',
      description: 'Get all post categories',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'wordpress_create_category',
      description: 'Create a new category',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Category name' },
          description: { type: 'string', description: 'Category description' },
          parent: { type: 'number', description: 'Parent category ID' },
        },
        required: ['name'],
      },
    },
    {
      name: 'wordpress_get_tags',
      description: 'Get all post tags',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'wordpress_create_tag',
      description: 'Create a new tag',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Tag name' },
          description: { type: 'string', description: 'Tag description' },
        },
        required: ['name'],
      },
    },

    // WordPress - Users & Comments
    {
      name: 'wordpress_get_users',
      description: 'Get WordPress users',
      inputSchema: {
        type: 'object',
        properties: {
          search: { type: 'string', description: 'Search term' },
          roles: { type: 'string', description: 'Comma-separated roles' },
        },
      },
    },
    {
      name: 'wordpress_get_comments',
      description: 'Get comments',
      inputSchema: {
        type: 'object',
        properties: {
          post: { type: 'number', description: 'Post ID' },
          status: { type: 'string', description: 'Comment status' },
        },
      },
    },
    {
      name: 'wordpress_update_comment',
      description: 'Update a comment',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Comment ID' },
          status: { type: 'string', description: 'Comment status (approved, spam, trash)' },
          content: { type: 'string', description: 'Comment content' },
        },
        required: ['id'],
      },
    },
  ];

  // Add WooCommerce tools if enabled
  if (config.woocommerce?.enabled) {
    tools.push(
      // WooCommerce - Products
      {
        name: 'woocommerce_get_products',
        description: 'Get all WooCommerce products',
        inputSchema: {
          type: 'object',
          properties: {
            search: { type: 'string', description: 'Search term' },
            status: { type: 'string', description: 'Product status' },
            category: { type: 'string', description: 'Category ID' },
            sku: { type: 'string', description: 'Product SKU' },
          },
        },
      },
      {
        name: 'woocommerce_get_product',
        description: 'Get a single product by ID',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Product ID' },
          },
          required: ['id'],
        },
      },
      {
        name: 'woocommerce_create_product',
        description: 'Create a new product',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string', description: 'Product name' },
            type: { type: 'string', description: 'Product type (simple, variable, etc.)' },
            regular_price: { type: 'string', description: 'Regular price' },
            description: { type: 'string', description: 'Product description' },
            short_description: { type: 'string', description: 'Short description' },
            sku: { type: 'string', description: 'Product SKU' },
            stock_quantity: { type: 'number', description: 'Stock quantity' },
          },
          required: ['name'],
        },
      },
      {
        name: 'woocommerce_update_product',
        description: 'Update an existing product',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Product ID' },
            name: { type: 'string', description: 'Product name' },
            regular_price: { type: 'string', description: 'Regular price' },
            stock_quantity: { type: 'number', description: 'Stock quantity' },
            status: { type: 'string', description: 'Product status' },
          },
          required: ['id'],
        },
      },
      {
        name: 'woocommerce_delete_product',
        description: 'Delete a product',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Product ID' },
            force: { type: 'boolean', description: 'Force delete' },
          },
          required: ['id'],
        },
      },

      // WooCommerce - Orders
      {
        name: 'woocommerce_get_orders',
        description: 'Get all orders',
        inputSchema: {
          type: 'object',
          properties: {
            status: { type: 'string', description: 'Order status' },
            customer: { type: 'number', description: 'Customer ID' },
          },
        },
      },
      {
        name: 'woocommerce_get_order',
        description: 'Get a single order by ID',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Order ID' },
          },
          required: ['id'],
        },
      },
      {
        name: 'woocommerce_update_order',
        description: 'Update an order',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Order ID' },
            status: { type: 'string', description: 'Order status (processing, completed, etc.)' },
          },
          required: ['id'],
        },
      },

      // WooCommerce - Customers
      {
        name: 'woocommerce_get_customers',
        description: 'Get all customers',
        inputSchema: {
          type: 'object',
          properties: {
            search: { type: 'string', description: 'Search term' },
            email: { type: 'string', description: 'Customer email' },
          },
        },
      },
      {
        name: 'woocommerce_get_customer',
        description: 'Get a single customer by ID',
        inputSchema: {
          type: 'object',
          properties: {
            id: { type: 'number', description: 'Customer ID' },
          },
          required: ['id'],
        },
      },

      // WooCommerce - Coupons
      {
        name: 'woocommerce_get_coupons',
        description: 'Get all coupons',
        inputSchema: { type: 'object', properties: {} },
      },
      {
        name: 'woocommerce_create_coupon',
        description: 'Create a new coupon',
        inputSchema: {
          type: 'object',
          properties: {
            code: { type: 'string', description: 'Coupon code' },
            discount_type: { type: 'string', description: 'Discount type (percent, fixed_cart, etc.)' },
            amount: { type: 'string', description: 'Discount amount' },
            description: { type: 'string', description: 'Coupon description' },
          },
          required: ['code', 'discount_type', 'amount'],
        },
      }
    );
  }

  // MetaBox - Custom Fields
  tools.push(
    {
      name: 'metabox_get_post_fields',
      description: 'Get MetaBox custom fields for a post, page, or custom post type',
      inputSchema: {
        type: 'object',
        properties: {
          post_type: { type: 'string', description: 'Post type (posts, pages, or custom post type slug)' },
          id: { type: 'number', description: 'Post ID' },
        },
        required: ['post_type', 'id'],
      },
    },
    {
      name: 'metabox_update_post_fields',
      description: 'Update MetaBox custom fields for a post, page, or custom post type',
      inputSchema: {
        type: 'object',
        properties: {
          post_type: { type: 'string', description: 'Post type (posts, pages, or custom post type slug)' },
          id: { type: 'number', description: 'Post ID' },
          fields: { type: 'object', description: 'Object with field_id: value pairs' },
        },
        required: ['post_type', 'id', 'fields'],
      },
    },
    {
      name: 'metabox_get_term_fields',
      description: 'Get MetaBox custom fields for a taxonomy term (category, tag, or custom taxonomy)',
      inputSchema: {
        type: 'object',
        properties: {
          taxonomy: { type: 'string', description: 'Taxonomy slug (categories, tags, or custom taxonomy)' },
          id: { type: 'number', description: 'Term ID' },
        },
        required: ['taxonomy', 'id'],
      },
    },
    {
      name: 'metabox_update_term_fields',
      description: 'Update MetaBox custom fields for a taxonomy term',
      inputSchema: {
        type: 'object',
        properties: {
          taxonomy: { type: 'string', description: 'Taxonomy slug' },
          id: { type: 'number', description: 'Term ID' },
          fields: { type: 'object', description: 'Object with field_id: value pairs' },
        },
        required: ['taxonomy', 'id', 'fields'],
      },
    },
    {
      name: 'metabox_get_user_fields',
      description: 'Get MetaBox custom fields for a user',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'User ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'metabox_update_user_fields',
      description: 'Update MetaBox custom fields for a user',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'User ID' },
          fields: { type: 'object', description: 'Object with field_id: value pairs' },
        },
        required: ['id', 'fields'],
      },
    },
    {
      name: 'metabox_get_comment_fields',
      description: 'Get MetaBox custom fields for a comment',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Comment ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'metabox_update_comment_fields',
      description: 'Update MetaBox custom fields for a comment',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'number', description: 'Comment ID' },
          fields: { type: 'object', description: 'Object with field_id: value pairs' },
        },
        required: ['id', 'fields'],
      },
    },
    {
      name: 'metabox_get_settings_page',
      description: 'Get MetaBox settings page data (requires authentication and capability)',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Settings page ID' },
        },
        required: ['id'],
      },
    },
    {
      name: 'metabox_update_settings_page',
      description: 'Update MetaBox settings page data (requires authentication and capability)',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Settings page ID' },
          fields: { type: 'object', description: 'Object with field_id: value pairs' },
        },
        required: ['id', 'fields'],
      },
    }
  );

  // Backup tools
  tools.push(
    {
      name: 'backup_create',
      description: 'Create a backup of WordPress/WooCommerce content',
      inputSchema: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            description: 'Backup type: full, posts, pages, products, orders, or specific item type (post, page, product)',
          },
          id: {
            type: 'number',
            description: 'Specific item ID for individual backups (optional)',
          },
          format: {
            type: 'string',
            description: 'Backup format: json, wxr, or both',
          },
        },
      },
    },
    {
      name: 'backup_list',
      description: 'List all available backups',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'backup_restore',
      description: 'Restore from a backup file',
      inputSchema: {
        type: 'object',
        properties: {
          filename: { type: 'string', description: 'Backup filename to restore' },
        },
        required: ['filename'],
      },
    },
    {
      name: 'backup_delete',
      description: 'Delete a specific backup file',
      inputSchema: {
        type: 'object',
        properties: {
          filename: { type: 'string', description: 'Backup filename to delete' },
        },
        required: ['filename'],
      },
    }
  );

  return { tools };
});

/**
 * Handle tool calls
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  await initialize();

  const { name, arguments: args } = request.params;

  try {
    let result;

    // Connection testing
    if (name === 'check_connection') {
      const wpStatus = await wpClient.testConnection();
      const wcStatus = await wcClient.testConnection();
      const mbStatus = await mbClient.testConnection();
      result = { wordpress: wpStatus, woocommerce: wcStatus, metabox: mbStatus };
    }

    // WordPress - Posts
    else if (name === 'wordpress_get_posts') {
      result = await wpClient.getPosts(args);
    } else if (name === 'wordpress_get_post') {
      result = await wpClient.getPost(args.id);
    } else if (name === 'wordpress_create_post') {
      result = await wpClient.createPost(args);
    } else if (name === 'wordpress_update_post') {
      result = await wpClient.updatePost(args.id, args);
    } else if (name === 'wordpress_delete_post') {
      result = await wpClient.deletePost(args.id, args.force);
    }

    // WordPress - Pages
    else if (name === 'wordpress_get_pages') {
      result = await wpClient.getPages(args);
    } else if (name === 'wordpress_get_page') {
      result = await wpClient.getPage(args.id);
    } else if (name === 'wordpress_create_page') {
      result = await wpClient.createPage(args);
    } else if (name === 'wordpress_update_page') {
      result = await wpClient.updatePage(args.id, args);
    } else if (name === 'wordpress_delete_page') {
      result = await wpClient.deletePage(args.id, args.force);
    }

    // WordPress - Media
    else if (name === 'wordpress_get_media') {
      result = await wpClient.getMedia(args);
    } else if (name === 'wordpress_get_media_item') {
      result = await wpClient.getMediaItem(args.id);
    } else if (name === 'wordpress_update_media') {
      result = await wpClient.updateMedia(args.id, args);
    } else if (name === 'wordpress_delete_media') {
      result = await wpClient.deleteMedia(args.id, args.force);
    }

    // WordPress - Categories & Tags
    else if (name === 'wordpress_get_categories') {
      result = await wpClient.getCategories();
    } else if (name === 'wordpress_create_category') {
      result = await wpClient.createCategory(args);
    } else if (name === 'wordpress_get_tags') {
      result = await wpClient.getTags();
    } else if (name === 'wordpress_create_tag') {
      result = await wpClient.createTag(args);
    }

    // WordPress - Users & Comments
    else if (name === 'wordpress_get_users') {
      result = await wpClient.getUsers(args);
    } else if (name === 'wordpress_get_comments') {
      result = await wpClient.getComments(args);
    } else if (name === 'wordpress_update_comment') {
      result = await wpClient.updateComment(args.id, args);
    }

    // WooCommerce - Products
    else if (name === 'woocommerce_get_products') {
      result = await wcClient.getProducts(args);
    } else if (name === 'woocommerce_get_product') {
      result = await wcClient.getProduct(args.id);
    } else if (name === 'woocommerce_create_product') {
      result = await wcClient.createProduct(args);
    } else if (name === 'woocommerce_update_product') {
      result = await wcClient.updateProduct(args.id, args);
    } else if (name === 'woocommerce_delete_product') {
      result = await wcClient.deleteProduct(args.id, args.force);
    }

    // WooCommerce - Orders
    else if (name === 'woocommerce_get_orders') {
      result = await wcClient.getOrders(args);
    } else if (name === 'woocommerce_get_order') {
      result = await wcClient.getOrder(args.id);
    } else if (name === 'woocommerce_update_order') {
      result = await wcClient.updateOrder(args.id, args);
    }

    // WooCommerce - Customers
    else if (name === 'woocommerce_get_customers') {
      result = await wcClient.getCustomers(args);
    } else if (name === 'woocommerce_get_customer') {
      result = await wcClient.getCustomer(args.id);
    }

    // WooCommerce - Coupons
    else if (name === 'woocommerce_get_coupons') {
      result = await wcClient.getCoupons();
    } else if (name === 'woocommerce_create_coupon') {
      result = await wcClient.createCoupon(args);
    }

    // MetaBox - Custom Fields
    else if (name === 'metabox_get_post_fields') {
      result = await mbClient.getPostFields(args.post_type, args.id);
    } else if (name === 'metabox_update_post_fields') {
      result = await mbClient.updatePostFields(args.post_type, args.id, args.fields);
    } else if (name === 'metabox_get_term_fields') {
      result = await mbClient.getTermFields(args.taxonomy, args.id);
    } else if (name === 'metabox_update_term_fields') {
      result = await mbClient.updateTermFields(args.taxonomy, args.id, args.fields);
    } else if (name === 'metabox_get_user_fields') {
      result = await mbClient.getUserFields(args.id);
    } else if (name === 'metabox_update_user_fields') {
      result = await mbClient.updateUserFields(args.id, args.fields);
    } else if (name === 'metabox_get_comment_fields') {
      result = await mbClient.getCommentFields(args.id);
    } else if (name === 'metabox_update_comment_fields') {
      result = await mbClient.updateCommentFields(args.id, args.fields);
    } else if (name === 'metabox_get_settings_page') {
      result = await mbClient.getSettingsPage(args.id);
    } else if (name === 'metabox_update_settings_page') {
      result = await mbClient.updateSettingsPage(args.id, args.fields);
    }

    // Backup tools
    else if (name === 'backup_create') {
      result = await backupManager.create(args);
    } else if (name === 'backup_list') {
      result = await backupManager.list();
    } else if (name === 'backup_restore') {
      result = await backupManager.restore(args.filename);
    } else if (name === 'backup_delete') {
      result = await backupManager.delete(args.filename);
    }

    else {
      throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * Start the server
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[MCP] WooCommerce & WordPress server running on stdio');
}

main().catch((error) => {
  console.error('[MCP] Fatal error:', error);
  process.exit(1);
});
