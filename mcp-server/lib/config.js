/**
 * Configuration loader for WordPress/WooCommerce credentials
 * Reads from .claude/woocommerce-wordpress.local.md in project directory
 */

import { readFile } from 'fs/promises';
import { join } from 'path';
import { parse as parseYaml } from 'yaml';

/**
 * Load configuration from .local.md file
 * @param {string} projectDir - Project directory path (defaults to cwd)
 * @returns {Promise<Object>} Configuration object
 */
export async function loadConfig(projectDir = process.cwd()) {
  const configPath = join(projectDir, '.claude', 'woocommerce-wordpress.local.md');

  try {
    const content = await readFile(configPath, 'utf-8');

    // Extract YAML frontmatter
    const yamlMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!yamlMatch) {
      throw new Error('No YAML frontmatter found in configuration file');
    }

    const config = parseYaml(yamlMatch[1]);

    // Expand environment variables
    expandEnvVars(config);

    // Validate required fields
    validateConfig(config);

    return config;
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(
        `Configuration file not found at ${configPath}.\n` +
        'Run /wc-wp:init to create configuration.'
      );
    }
    throw error;
  }
}

/**
 * Recursively expand environment variables in config
 * Supports ${VAR_NAME} syntax
 */
function expandEnvVars(obj) {
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].replace(/\$\{(\w+)\}/g, (match, varName) => {
        return process.env[varName] || match;
      });
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      expandEnvVars(obj[key]);
    }
  }
}

/**
 * Validate required configuration fields
 */
function validateConfig(config) {
  if (!config.site_url) {
    throw new Error('site_url is required in configuration');
  }

  if (!config.site_url.startsWith('https://')) {
    throw new Error('site_url must use HTTPS (not HTTP) for security');
  }

  if (!config.wordpress) {
    throw new Error('wordpress configuration is required');
  }

  if (!config.wordpress.username || !config.wordpress.app_password) {
    throw new Error('wordpress.username and wordpress.app_password are required');
  }

  // WooCommerce is optional
  if (config.woocommerce?.enabled) {
    if (!config.woocommerce.consumer_key || !config.woocommerce.consumer_secret) {
      throw new Error(
        'woocommerce.consumer_key and woocommerce.consumer_secret are required when WooCommerce is enabled'
      );
    }
  }

  // Set defaults for backup config
  config.backup = config.backup || {};
  config.backup.auto_backup = config.backup.auto_backup ?? true;
  config.backup.storage = config.backup.storage || './backups';
  config.backup.format = config.backup.format || 'both';
  config.backup.retention_days = config.backup.retention_days || 30;
}

/**
 * Get backup directory path
 */
export function getBackupDir(config, projectDir = process.cwd()) {
  const storage = config.backup.storage;

  // If relative path, resolve from project directory
  if (!storage.startsWith('/')) {
    return join(projectDir, storage);
  }

  return storage;
}
