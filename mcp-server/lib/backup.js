/**
 * Backup Manager
 * Handles creating, listing, restoring, and managing backups
 */

import { mkdir, writeFile, readFile, readdir, unlink, stat, appendFile } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export class BackupManager {
  constructor(config, wordpressClient, woocommerceClient, projectDir = process.cwd()) {
    this.config = config;
    this.wpClient = wordpressClient;
    this.wcClient = woocommerceClient;
    this.projectDir = projectDir;

    // Resolve backup directory
    const storage = config.backup.storage || './backups';
    this.backupDir = storage.startsWith('/')
      ? storage
      : join(projectDir, storage);

    this.logFile = join(this.backupDir, 'backup-log.md');
  }

  /**
   * Ensure backup directory exists
   */
  async ensureBackupDir() {
    if (!existsSync(this.backupDir)) {
      await mkdir(this.backupDir, { recursive: true });

      // Create initial log file
      const header = `# Backup Log\n\nAutomated backup activity log for WordPress/WooCommerce plugin.\n\n---\n\n`;
      await writeFile(this.logFile, header, 'utf-8');
    }
  }

  /**
   * Log backup activity
   */
  async log(message) {
    await this.ensureBackupDir();
    const timestamp = new Date().toISOString();
    const entry = `**${timestamp}** - ${message}\n`;
    await appendFile(this.logFile, entry, 'utf-8');
  }

  /**
   * Create a backup
   * @param {Object} options - Backup options
   * @param {string} options.type - 'full', 'posts', 'pages', 'products', 'orders', etc.
   * @param {number|null} options.id - Specific item ID for individual backups
   * @param {string} options.format - 'json', 'wxr', or 'both'
   * @returns {Promise<Object>} Backup info
   */
  async create(options = {}) {
    await this.ensureBackupDir();

    const {
      type = 'full',
      id = null,
      format = this.config.backup.format || 'both'
    } = options;

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = id
      ? `${type}-${id}_${timestamp}`
      : `${type}_${timestamp}`;

    let data = {};
    let itemCount = 0;

    // Fetch data based on type
    if (type === 'full') {
      await this.log(`Creating full site backup: ${backupName}`);
      data = await this.fetchFullBackup();
      itemCount = this.countItems(data);
    } else if (id) {
      await this.log(`Creating backup for ${type} #${id}: ${backupName}`);
      data = await this.fetchSingleItem(type, id);
      itemCount = 1;
    } else {
      await this.log(`Creating ${type} backup: ${backupName}`);
      data = await this.fetchByType(type);
      itemCount = Array.isArray(data[type]) ? data[type].length : 0;
    }

    const backupInfo = {
      name: backupName,
      type,
      id,
      timestamp: new Date().toISOString(),
      itemCount,
      files: []
    };

    // Save in requested format(s)
    if (format === 'json' || format === 'both') {
      const jsonPath = join(this.backupDir, `${backupName}.json`);
      await writeFile(jsonPath, JSON.stringify(data, null, 2), 'utf-8');
      backupInfo.files.push(`${backupName}.json`);
    }

    if (format === 'wxr' || format === 'both') {
      const wxrPath = join(this.backupDir, `${backupName}.xml`);
      const wxr = this.generateWXR(data);
      await writeFile(wxrPath, wxr, 'utf-8');
      backupInfo.files.push(`${backupName}.xml`);
    }

    await this.log(`Backup created: ${backupInfo.files.join(', ')} (${itemCount} items)`);

    // Clean old backups based on retention
    await this.cleanOldBackups();

    return backupInfo;
  }

  /**
   * Fetch full site backup
   */
  async fetchFullBackup() {
    const data = {
      site_url: this.config.site_url,
      backup_date: new Date().toISOString(),
      wordpress: {},
      woocommerce: {}
    };

    // WordPress content
    try {
      data.wordpress.posts = await this.wpClient.getPosts();
      data.wordpress.pages = await this.wpClient.getPages();
      data.wordpress.media = await this.wpClient.getMedia();
      data.wordpress.categories = await this.wpClient.getCategories();
      data.wordpress.tags = await this.wpClient.getTags();
      data.wordpress.users = await this.wpClient.getUsers();
      data.wordpress.comments = await this.wpClient.getComments();
    } catch (error) {
      console.error('WordPress backup error:', error.message);
    }

    // WooCommerce content (if enabled)
    if (this.wcClient.enabled) {
      try {
        data.woocommerce.products = await this.wcClient.getProducts();
        data.woocommerce.orders = await this.wcClient.getOrders();
        data.woocommerce.customers = await this.wcClient.getCustomers();
        data.woocommerce.coupons = await this.wcClient.getCoupons();
        data.woocommerce.product_categories = await this.wcClient.getProductCategories();
      } catch (error) {
        console.error('WooCommerce backup error:', error.message);
      }
    }

    return data;
  }

  /**
   * Fetch backup by content type
   */
  async fetchByType(type) {
    const data = {
      site_url: this.config.site_url,
      backup_date: new Date().toISOString(),
      type
    };

    switch (type) {
      case 'posts':
        data.posts = await this.wpClient.getPosts();
        break;
      case 'pages':
        data.pages = await this.wpClient.getPages();
        break;
      case 'products':
        data.products = await this.wcClient.getProducts();
        break;
      case 'orders':
        data.orders = await this.wcClient.getOrders();
        break;
      case 'customers':
        data.customers = await this.wcClient.getCustomers();
        break;
      case 'media':
        data.media = await this.wpClient.getMedia();
        break;
      default:
        throw new Error(`Unknown backup type: ${type}`);
    }

    return data;
  }

  /**
   * Fetch single item backup
   */
  async fetchSingleItem(type, id) {
    const data = {
      site_url: this.config.site_url,
      backup_date: new Date().toISOString(),
      type,
      id
    };

    switch (type) {
      case 'post':
        data.item = await this.wpClient.getPost(id);
        break;
      case 'page':
        data.item = await this.wpClient.getPage(id);
        break;
      case 'product':
        data.item = await this.wcClient.getProduct(id);
        break;
      case 'order':
        data.item = await this.wcClient.getOrder(id);
        break;
      default:
        throw new Error(`Unknown item type: ${type}`);
    }

    return data;
  }

  /**
   * Count total items in backup data
   */
  countItems(data) {
    let count = 0;
    const countArray = (obj, key) => {
      if (obj[key] && Array.isArray(obj[key])) {
        count += obj[key].length;
      }
    };

    if (data.wordpress) {
      Object.keys(data.wordpress).forEach(key => countArray(data.wordpress, key));
    }
    if (data.woocommerce) {
      Object.keys(data.woocommerce).forEach(key => countArray(data.woocommerce, key));
    }
    if (data.item) {
      count = 1;
    }

    return count;
  }

  /**
   * Generate WordPress WXR (export) format
   */
  generateWXR(data) {
    // Simplified WXR generation - basic XML structure
    let wxr = '<?xml version="1.0" encoding="UTF-8" ?>\n';
    wxr += '<rss version="2.0"\n';
    wxr += '  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"\n';
    wxr += '  xmlns:content="http://purl.org/rss/1.0/modules/content/"\n';
    wxr += '  xmlns:wfw="http://wellformedweb.org/CommentAPI/"\n';
    wxr += '  xmlns:dc="http://purl.org/dc/elements/1.1/"\n';
    wxr += '  xmlns:wp="http://wordpress.org/export/1.2/">\n\n';
    wxr += '<channel>\n';
    wxr += `  <title>${this.escapeXml(data.site_url || 'WordPress Export')}</title>\n`;
    wxr += `  <link>${this.escapeXml(data.site_url || '')}</link>\n`;
    wxr += `  <wp:wxr_version>1.2</wp:wxr_version>\n`;
    wxr += `  <generator>WooCommerce-WordPress Claude Plugin</generator>\n\n`;

    // Export posts
    if (data.wordpress?.posts) {
      data.wordpress.posts.forEach(post => {
        wxr += this.generatePostXML(post);
      });
    }

    // Export pages
    if (data.wordpress?.pages) {
      data.wordpress.pages.forEach(page => {
        wxr += this.generatePostXML(page, 'page');
      });
    }

    wxr += '</channel>\n</rss>';
    return wxr;
  }

  /**
   * Generate XML for a single post/page
   */
  generatePostXML(item, type = 'post') {
    let xml = '  <item>\n';
    xml += `    <title>${this.escapeXml(item.title?.rendered || '')}</title>\n`;
    xml += `    <link>${this.escapeXml(item.link || '')}</link>\n`;
    xml += `    <wp:post_id>${item.id}</wp:post_id>\n`;
    xml += `    <wp:post_date>${item.date || ''}</wp:post_date>\n`;
    xml += `    <wp:post_type>${type}</wp:post_type>\n`;
    xml += `    <wp:status>${item.status || 'publish'}</wp:status>\n`;
    xml += `    <content:encoded><![CDATA[${item.content?.rendered || ''}]]></content:encoded>\n`;
    xml += `    <excerpt:encoded><![CDATA[${item.excerpt?.rendered || ''}]]></excerpt:encoded>\n`;
    xml += '  </item>\n\n';
    return xml;
  }

  /**
   * Escape XML special characters
   */
  escapeXml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * List available backups
   */
  async list() {
    await this.ensureBackupDir();

    const files = await readdir(this.backupDir);
    const backups = [];

    for (const file of files) {
      if (file === 'backup-log.md') continue;
      if (!file.endsWith('.json') && !file.endsWith('.xml')) continue;

      const filePath = join(this.backupDir, file);
      const stats = await stat(filePath);

      // Parse backup filename
      const match = file.match(/^(.+?)_(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})/);
      const type = match ? match[1] : 'unknown';
      const timestamp = match ? match[2].replace(/-/g, ':').replace('T', ' ').substring(0, 19) : '';

      backups.push({
        filename: file,
        type,
        timestamp,
        size: stats.size,
        created: stats.birthtime.toISOString()
      });
    }

    // Sort by creation date (newest first)
    backups.sort((a, b) => new Date(b.created) - new Date(a.created));

    return backups;
  }

  /**
   * Restore from backup
   */
  async restore(filename) {
    const backupPath = join(this.backupDir, filename);

    if (!existsSync(backupPath)) {
      throw new Error(`Backup file not found: ${filename}`);
    }

    await this.log(`Restoring from backup: ${filename}`);

    const content = await readFile(backupPath, 'utf-8');
    const data = JSON.parse(content);

    // Restore based on backup type
    // This is a simplified version - full implementation would handle conflicts, updates, etc.
    const results = {
      restored: 0,
      skipped: 0,
      errors: []
    };

    // Note: Actual restoration is complex and would need careful handling
    // of existing content, ID conflicts, etc. This is a placeholder.

    await this.log(`Restore completed: ${results.restored} items restored, ${results.skipped} skipped, ${results.errors.length} errors`);

    return results;
  }

  /**
   * Delete old backups based on retention policy
   */
  async cleanOldBackups() {
    const retentionDays = this.config.backup.retention_days || 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    const backups = await this.list();
    let deletedCount = 0;

    for (const backup of backups) {
      const backupDate = new Date(backup.created);
      if (backupDate < cutoffDate) {
        const backupPath = join(this.backupDir, backup.filename);
        await unlink(backupPath);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
      await this.log(`Cleaned ${deletedCount} old backup(s) (retention: ${retentionDays} days)`);
    }
  }

  /**
   * Delete specific backup
   */
  async delete(filename) {
    const backupPath = join(this.backupDir, filename);

    if (!existsSync(backupPath)) {
      throw new Error(`Backup file not found: ${filename}`);
    }

    await unlink(backupPath);
    await this.log(`Deleted backup: ${filename}`);

    return { success: true, filename };
  }
}
