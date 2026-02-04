---
name: wc-wp-backup
description: Create manual backup of WordPress/WooCommerce content
argument-hint: "[--type <full|posts|pages|products|orders>] [--id <item-id>]"
allowed-tools: ["mcp__plugin_woocommerce-wordpress_woocommerce-wordpress__backup_create", "mcp__plugin_woocommerce-wordpress_woocommerce-wordpress__backup_list", Read, AskUserQuestion]
---

# Create Manual Backup

Create a backup of WordPress and/or WooCommerce content with flexible filtering options.

## Steps

1. **Parse command arguments** (if provided)
   - Check for `--type` flag (full, posts, pages, products, orders, media, etc.)
   - Check for `--id` flag (specific item ID)
   - If no arguments, proceed to interactive mode

2. **Determine backup scope** (if not specified in arguments)
   - Ask user what they want to backup:
     - "Full site backup (all content)"
     - "Posts only"
     - "Pages only"
     - "Products only" (if WooCommerce enabled)
     - "Orders only" (if WooCommerce enabled)
     - "Media library metadata"
     - "Specific item by ID"
   - If "Specific item", ask for:
     - Item type (post, page, product, order)
     - Item ID

3. **Explain what will be backed up**
   - Based on scope, explain clearly what content will be backed up
   - Examples:
     - "Creating full site backup including all posts, pages, media, categories, tags, users, comments" (+ WooCommerce if enabled)
     - "Creating backup of all 45 published posts"
     - "Creating backup of product #123"
   - Show backup location (from config)

4. **Create the backup**
   - Show progress: "Creating backup..."
   - Call `backup_create` MCP tool with appropriate parameters:
     - type: full, posts, pages, products, orders, post, page, product, order
     - id: item ID (if specific item)
     - format: from config (json, wxr, or both)
   - Handle any errors gracefully

5. **Report results**
   - Show success message with details:
     - "Backup created successfully!"
     - Backup name/timestamp
     - Number of items backed up
     - Files created (JSON and/or WXR)
     - File location
   - Example output:
     ```
     ✓ Backup created: full_2025-12-25T10-30-45

     Items backed up: 127
     - Posts: 45
     - Pages: 12
     - Products: 38
     - Orders: 32

     Files created:
     - ./backups/full_2025-12-25T10-30-45.json (2.4 MB)
     - ./backups/full_2025-12-25T10-30-45.xml (1.8 MB)

     The backup is stored in ./backups/ and will be retained for 30 days.
     ```

6. **Offer additional actions**
   - Ask if user wants to:
     - Create another backup
     - View all backups (`backup_list`)
     - Return to normal operation

## Example Usage

```bash
# Interactive mode - asks what to backup
/wc-wp:backup

# Backup full site
/wc-wp:backup --type full

# Backup only posts
/wc-wp:backup --type posts

# Backup specific product
/wc-wp:backup --type product --id 123
```

## Important Notes

- Be verbose and clear about what's being backed up
- Show file sizes and item counts when available
- Explain backup retention policy (from config)
- Handle errors gracefully (e.g., item not found, API errors)
- Confirm backup was successful before finishing
- Remind user that automatic backups also run before deletions/bulk updates
