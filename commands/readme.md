---
name: wc-wp-readme
description: Generate project-specific README with WordPress/WooCommerce setup instructions
argument-hint: ""
allowed-tools: [Read, Write]
---

# Generate Project README

Create a comprehensive project-specific README file documenting the WordPress/WooCommerce configuration, available tools, and usage instructions for this project.

## Steps

1. **Read current configuration**
   - Read `.claude/woocommerce-wordpress.local.md` to get project settings
   - If file doesn't exist, inform user to run `/wc-wp:init` first and exit
   - Extract: site URL, WooCommerce enabled status, backup settings

2. **Generate README content**
   - Create filename: `README-woocommerce-wordpress.md` in project root
   - Include comprehensive documentation customized for this project
   - Use the following structure:

```markdown
# WordPress/WooCommerce Integration - [Project Name]

This project uses the WooCommerce & WordPress Claude Code plugin for direct site management without the dashboard.

## Site Configuration

- **Site URL**: [site-url]
- **WooCommerce**: [Enabled/Disabled]
- **Backup Storage**: [backup-path]
- **Backup Retention**: [retention-days] days

## Quick Start

### Available Commands

- `/wc-wp:backup` - Create manual backup
- `/wc-wp:restore` - Restore from backup
- `/wc-wp:init` - Reconfigure credentials (if needed)

### Direct API Access

You can directly interact with WordPress and WooCommerce using natural language. Examples:

**WordPress Operations**:
- "Show me all published posts"
- "Create a new blog post titled '[Title]' with content '[Content]'"
- "Update post #123 with new content"
- "Delete draft page #456"
- "Upload this image to the media library"
- "List all categories"
- "Show recent comments"

**WooCommerce Operations** (if enabled):
- "List all products"
- "Create a new product named '[Name]' priced at [Price]"
- "Update product #789 stock to 50 units"
- "Show all pending orders"
- "Update order #123 status to 'completed'"
- "List customers who purchased in the last 30 days"
- "Create a coupon code '[CODE]' for 20% off"

**Content Workflows**:
- "Bulk update all products in category '[Category]' with new description"
- "Migrate all posts from category A to category B"
- "Find and fix broken image links in posts"
- "Export all products to CSV format"

## Backup System

### Automatic Backups

The plugin automatically creates backups before:
- Any deletion operation (posts, products, pages, etc.)
- Bulk update operations (multiple items at once)

Backups are stored in `[backup-path]/` with both:
- **JSON format** - For plugin restoration
- **WXR format** - WordPress-compatible export

### Manual Backups

```bash
# Backup entire site
/wc-wp:backup

# Backup specific content types
"Create a backup of all products"
"Backup only my blog posts"

# Backup individual items
"Backup product #123 before I modify it"
```

### Restoring Backups

```bash
# List and restore
/wc-wp:restore

# Or ask directly
"Show me available backups"
"Restore the backup from this morning"
```

### Backup Location

All backups are stored in:
```
[backup-path]/
├── backup-log.md          # Activity log
├── full_2025-12-25....json
├── full_2025-12-25....xml
├── products_2025-12-24....json
└── ...
```

## Available MCP Tools

The plugin provides comprehensive API access through MCP tools:

### WordPress Tools

**Posts & Pages**:
- `wordpress_get_posts`, `wordpress_create_post`, `wordpress_update_post`, `wordpress_delete_post`
- `wordpress_get_pages`, `wordpress_create_page`, `wordpress_update_page`, `wordpress_delete_page`

**Media**:
- `wordpress_get_media`, `wordpress_get_media_item`, `wordpress_update_media`, `wordpress_delete_media`

**Organization**:
- `wordpress_get_categories`, `wordpress_create_category`
- `wordpress_get_tags`, `wordpress_create_tag`

**Users & Comments**:
- `wordpress_get_users`, `wordpress_get_comments`, `wordpress_update_comment`

[Include WooCommerce section if enabled]:

### WooCommerce Tools

**Products**:
- `woocommerce_get_products`, `woocommerce_create_product`, `woocommerce_update_product`, `woocommerce_delete_product`

**Orders & Customers**:
- `woocommerce_get_orders`, `woocommerce_update_order`
- `woocommerce_get_customers`

**Coupons**:
- `woocommerce_get_coupons`, `woocommerce_create_coupon`

### Backup Tools

- `backup_create` - Create backups (full/filtered/individual)
- `backup_list` - List available backups
- `backup_restore` - Restore from backup
- `backup_delete` - Delete old backups
- `check_connection` - Test API connectivity

## Security Features

### Automatic Security Auditing

The security-auditor agent proactively scans for:
- SQL injection attempts
- Cross-site scripting (XSS) vulnerabilities
- Insecure patterns in content
- Dangerous user operations

Operations are **blocked** if critical security issues are detected.

### Authentication

- **WordPress**: Application Passwords (no plugins required)
- **WooCommerce**: Consumer Key/Secret (OAuth 1.0a)
- **HTTPS Required**: All API communication requires HTTPS
- **Gitignored**: Credentials never committed to version control

## Agents

The plugin includes specialized agents for complex workflows:

### content-workflow-manager
Handles bulk operations, content migrations, and multi-step workflows. Automatically activated for:
- Bulk product updates
- Content reorganization
- Category migrations
- Large-scale operations

Always asks for confirmation before executing bulk changes.

### security-auditor
Proactively reviews content before publishing for security issues. Automatically activated before:
- Publishing posts/pages
- Creating users
- Installing plugins
- High-risk operations

Blocks operations with critical security vulnerabilities.

### backup-manager
Advisory agent for backup strategy and orchestration. Use for:
- "What should I backup before this operation?"
- "How should I structure my backup strategy?"
- "Help me plan a content migration with backups"

## Troubleshooting

### "Authentication failed"
- Verify Application Password is correct (no extra spaces)
- Ensure HTTPS is enabled on your site
- Check username matches WordPress admin username
- Regenerate Application Password if needed

### "WooCommerce not found"
- Verify WooCommerce plugin is active
- Check API keys are correct (Consumer Key/Secret)
- Ensure keys have Read/Write permissions
- If site doesn't have WooCommerce, run `/wc-wp:init` and disable WooCommerce

### "Backup failed"
- Ensure `[backup-path]/` directory exists and is writable
- Check available disk space
- Review `[backup-path]/backup-log.md` for details
- Verify API connectivity with "check connection"

### "Connection timeout"
- Verify site URL is correct and accessible
- Check site is reachable from your network
- Ensure WordPress REST API is enabled (Permalinks not set to "Plain")
- Check for firewall or security plugin blocking REST API

## Configuration File

Your configuration is stored in `.claude/woocommerce-wordpress.local.md`:

```yaml
---
site_url: [site-url]
wordpress:
  username: [username]
  app_password: [password]
woocommerce:
  enabled: [true/false]
  consumer_key: [key]
  consumer_secret: [secret]
backup:
  auto_backup: true
  storage: [backup-path]
  format: [format]
  retention_days: [retention-days]
---
```

### Updating Configuration

- Edit the file directly, or
- Run `/wc-wp:init` to reconfigure
- Changes take effect immediately (no restart required)

### Environment Variables

You can use environment variables instead of plain text:

```yaml
wordpress:
  app_password: ${WP_APP_PASSWORD}
woocommerce:
  consumer_key: ${WC_CONSUMER_KEY}
  consumer_secret: ${WC_CONSUMER_SECRET}
```

## Examples

### Content Management

```bash
# Create a blog post
"Create a blog post titled 'Getting Started with WordPress' with an introduction paragraph"

# Update product price
"Update product #456 regular price to $29.99"

# Bulk category change
"Move all posts from 'Uncategorized' to 'Blog' category"
```

### Order Processing

```bash
# View pending orders
"Show me all pending WooCommerce orders"

# Update order status
"Mark order #789 as completed and add tracking note"

# Customer lookup
"Find all orders for customer email user@example.com"
```

### Backup & Restore

```bash
# Before major changes
"Create a full backup before I start reorganizing products"

# Restore after mistake
"I accidentally deleted some posts, show me recent backups"
"/wc-wp:restore"
```

---

**Plugin Version**: 0.1.0
**Last Updated**: [current-date]
**Site**: [site-url]
```

3. **Write README file**
   - Write the generated README to `README-woocommerce-wordpress.md`
   - Use current date for "Last Updated"
   - Customize all placeholders with actual project values
   - Include/exclude WooCommerce sections based on configuration

4. **Confirm completion**
   - Show success message: "Project README generated: README-woocommerce-wordpress.md"
   - Suggest user review the file for project-specific documentation
   - Mention they can customize it further as needed

## Important Notes

- Be verbose in explaining what you're doing
- Customize all content based on actual project configuration
- Omit WooCommerce sections entirely if not enabled
- Use actual values from config (no placeholder text in final README)
- Make the README comprehensive but readable
- Include practical examples relevant to this specific site
