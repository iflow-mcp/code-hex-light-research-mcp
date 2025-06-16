import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { Config, RCConfig } from './types.js';

dotenv.config();

// Load .llmresearcherrc from home directory if exists
let rcConfig: RCConfig = {};
try {
  const rcPath = join(homedir(), '.llmresearcherrc');
  const rcContent = readFileSync(rcPath, 'utf8');
  rcConfig = JSON.parse(rcContent) as RCConfig;
} catch (error) {
  // Ignore if file doesn't exist
}

export const config: Config = {
  verbose: false,
  userAgent: process.env.USER_AGENT || rcConfig.userAgent || 'Mozilla/5.0 (compatible; LLMResearcher/1.0)',
  timeout: parseInt(process.env.TIMEOUT || '') || rcConfig.timeout || 30000,
  maxRetries: parseInt(process.env.MAX_RETRIES || '') || rcConfig.maxRetries || 3,
  rateLimitDelay: parseInt(process.env.RATE_LIMIT_DELAY || '') || rcConfig.rateLimitDelay || 1000,
  cacheEnabled: process.env.CACHE_ENABLED !== 'false' && rcConfig.cacheEnabled !== false,
  maxResults: parseInt(process.env.MAX_RESULTS || '') || rcConfig.maxResults || 5,
  
  log: (...args: any[]) => {
    if (config.verbose) {
      console.error('[VERBOSE]', ...args);
    }
  }
};