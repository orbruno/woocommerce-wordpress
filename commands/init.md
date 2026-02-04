---
name: wc-wp-init
description: Initialize WooCommerce/WordPress configuration for current project
argument-hint: ""
allowed-tools: [Read, Write, AskUserQuestion, Bash]
---

# Initialize Project Configuration

Create `.claude/woocommerce-wordpress.local.md` configuration file for the current project with WordPress and WooCommerce credentials.

## Steps

1. **Check for existing configuration**
   - Read `.claude/woocommerce-wordpress.local.md` if it exists
   - If exists, ask user if they want to overwrite or update it

2. **Gather WordPress site information**
   - Ask user for site URL (must start with https://)
   - Ask for WordPress admin username
   - Explain how to generate Application Password:
     - Log into WordPress admin dashboard
     - Go to Users → Profile
     - Scroll to "Application Passwords" section
     - Enter name: "Claude Code"
     - Click "Add New Application Password"
     - Copy the generated password (format: `xxxx xxxx xxxx xxxx xxxx xxxx`)
   - Collect the Application Password from user

3. **Ask about WooCommerce**
   - Ask if WooCommerce is installed on this site
   - If yes, explain how to generate WooCommerce API keys:
     - Log into WordPress admin
     - Go to WooCommerce → Settings → Advanced → REST API
     - Click "Add Key"
     - Description: "Claude Code"
     - User: (select admin user)
     - Permissions: Read/Write
     - Copy Consumer Key and Consumer Secret
   - If yes, collect Consumer Key and Consumer Secret

4. **Ask about backup preferences**
   - Ask where to store backups (default: `./backups`)
   - Ask for backup retention days (default: 30)
   - Ask for backup format preference (json, wxr, or both - default: both)

5. **Create configuration file**
   - Ensure `.claude/` directory exists (create if needed)
   - Write `.claude/woocommerce-wordpress.local.md` with the following structure:

```yaml
---
site_url: https://[user-provided-url]
wordpress:
  username: [admin-username]
  app_password: [application-password]
woocommerce:
  enabled: [true/false]
  consumer_key: [consumer-key-if-enabled]
  consumer_secret: [consumer-secret-if-enabled]
backup:
  auto_backup: true
  storage: [backup-path]
  format: [json|wxr|both]
  retention_days: [days]
---

# WooCommerce & WordPress Configuration

This file stores credentials and settings for WordPress/WooCommerce API access.

**Site**: [site-url]
**WooCommerce**: [Enabled/Disabled]

## Credentials

- WordPress credentials use Application Passwords (no plugins required)
- WooCommerce uses Consumer Key/Secret authentication
- Both require HTTPS for security

## Backup Settings

- Auto-backup: Enabled (before deletions and bulk updates)
- Storage: [backup-path]
- Format: [format]
- Retention: [days] days

## Security

This file is automatically excluded from version control (.gitignore).
Never commit credentials to git repositories.
```

6. **Validate credentials immediately**
   - Explain: "Testing connection to verify credentials..."
   - Use the MCP server's `check_connection` tool to test connectivity
   - If WordPress connection fails:
     - Show error message
     - Explain common issues (wrong username, wrong password, HTTPS not enabled)
     - Ask if user wants to re-enter credentials or continue anyway
   - If WooCommerce connection fails (when enabled):
     - Show error message
     - Explain common issues (wrong keys, WooCommerce not active)
     - Ask if user wants to re-enter WooCommerce credentials or disable WooCommerce
   - If both succeed:
     - Show success message with connected user info
     - Confirm WooCommerce version if enabled

7. **Provide next steps**
   - Tell user: "Configuration complete! Next steps:"
   - Suggest running `/wc-wp:readme` to generate project-specific documentation
   - Explain that they can now use WordPress/WooCommerce tools directly
   - Mention that backups will automatically run before deletions and bulk updates

## Important Notes

- Be verbose and explanatory throughout the process
- Show each step clearly (e.g., "Creating .claude directory...")
- Use clear formatting for code blocks and examples
- Handle errors gracefully and provide helpful troubleshooting guidance
- Always validate credentials immediately to catch errors early
- Emphasize security (HTTPS required, credentials not committed to git)
