// scripts/utils/logger.js
// Lightweight structured logger for the relay scripts.

const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const currentLevel = LEVELS[process.env.LOG_LEVEL?.toLowerCase()] ?? LEVELS.info;

/**
 * Log a message at the specified level.
 * @param {'debug'|'info'|'warn'|'error'} level
 * @param {string} message
 * @param {object} [meta] - Optional structured metadata
 */
function log(level, message, meta) {
  if (LEVELS[level] < currentLevel) return;

  const ts  = new Date().toISOString();
  const pfx = `[${ts}] [${level.toUpperCase().padEnd(5)}]`;
  const msg = meta ? `${message} ${JSON.stringify(meta)}` : message;

  if (level === 'error' || level === 'warn') {
    console.error(`${pfx} ${msg}`);
  } else {
    console.log(`${pfx} ${msg}`);
  }
}

export const logger = {
  debug : (msg, meta) => log('debug', msg, meta),
  info  : (msg, meta) => log('info',  msg, meta),
  warn  : (msg, meta) => log('warn',  msg, meta),
  error : (msg, meta) => log('error', msg, meta),
};
