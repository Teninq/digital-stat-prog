import path from 'path';

export const ASSISTANT_NAME = process.env.ASSISTANT_NAME || 'DSP';
export const LOCAL_MODE = process.env.LOCAL_MODE === 'true';

// API Configuration - Support both Anthropic and OpenRouter
export const API_PROVIDER = (process.env.API_PROVIDER || 'openrouter').toLowerCase();
export const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';
export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
export const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet';

// Get the effective API key based on provider
export function getApiKey(): string {
  if (API_PROVIDER === 'openrouter') {
    return OPENROUTER_API_KEY;
  }
  return ANTHROPIC_API_KEY;
}

// Get API base URL
export function getApiBaseUrl(): string | undefined {
  if (API_PROVIDER === 'openrouter') {
    return 'https://openrouter.ai/api/v1';
  }
  return undefined; // Anthropic uses default
}

export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
export const TELEGRAM_ONLY = process.env.TELEGRAM_ONLY === 'true';
export const TELEGRAM_BOT_POOL = (process.env.TELEGRAM_BOT_POOL || '')
  .split(',')
  .map((t) => t.trim())
  .filter(Boolean);
export const POLL_INTERVAL = 2000;
export const SCHEDULER_POLL_INTERVAL = 60000;

// Absolute paths needed for container mounts
const PROJECT_ROOT = process.cwd();
const HOME_DIR = process.env.HOME || '/Users/user';

// Mount security: allowlist stored OUTSIDE project root, never mounted into containers
export const MOUNT_ALLOWLIST_PATH = path.join(
  HOME_DIR,
  '.config',
  'nanoclaw',
  'mount-allowlist.json',
);
export const STORE_DIR = path.resolve(PROJECT_ROOT, 'store');
export const GROUPS_DIR = path.resolve(PROJECT_ROOT, 'groups');
export const DATA_DIR = path.resolve(PROJECT_ROOT, 'data');
export const KNOWLEDGE_DIR = path.resolve(PROJECT_ROOT, 'knowledge');
export const KNOWLEDGE_CONFIG_PATH = path.join(KNOWLEDGE_DIR, 'config.yaml');
export const MAIN_GROUP_FOLDER = 'main';

export const CONTAINER_IMAGE =
  process.env.CONTAINER_IMAGE || 'nanoclaw-agent:latest';
export const CONTAINER_TIMEOUT = parseInt(
  process.env.CONTAINER_TIMEOUT || '1800000',
  10,
);
export const CONTAINER_MAX_OUTPUT_SIZE = parseInt(
  process.env.CONTAINER_MAX_OUTPUT_SIZE || '10485760',
  10,
); // 10MB default
export const IPC_POLL_INTERVAL = 1000;
export const IDLE_TIMEOUT = parseInt(
  process.env.IDLE_TIMEOUT || '1800000',
  10,
); // 30min default — how long to keep container alive after last result
export const MAX_CONCURRENT_CONTAINERS = Math.max(
  1,
  parseInt(process.env.MAX_CONCURRENT_CONTAINERS || '5', 10) || 5,
);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const TRIGGER_PATTERN = new RegExp(
  `^@${escapeRegex(ASSISTANT_NAME)}\\b`,
  'i',
);

// Timezone for scheduled tasks (cron expressions, etc.)
// Uses system timezone by default
export const TIMEZONE =
  process.env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone;

import fs from 'fs';

/**
 * Get the active domain from knowledge/config.yaml
 * Returns 'clinical-stats' as default if config doesn't exist or can't be parsed
 */
export function getActiveDomain(): string {
  try {
    if (!fs.existsSync(KNOWLEDGE_CONFIG_PATH)) {
      return 'clinical-stats';
    }
    const content = fs.readFileSync(KNOWLEDGE_CONFIG_PATH, 'utf-8');
    // Simple yaml parsing for active_domain field
    const match = content.match(/^active_domain:\s*['"]?([^'"\n]+)['"]?/m);
    return match ? match[1].trim() : 'clinical-stats';
  } catch {
    return 'clinical-stats';
  }
}
