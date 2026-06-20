// scripts/utils/retry.js
// Retry wrapper for async operations that may fail transiently.

/**
 * Retry an async function up to `maxAttempts` times with exponential backoff.
 *
 * @template T
 * @param {() => Promise<T>} fn         - Async function to retry
 * @param {object}           [options]
 * @param {number}           [options.maxAttempts=3]    - Maximum number of attempts
 * @param {number}           [options.initialDelayMs=500] - Initial retry delay in ms
 * @param {number}           [options.backoffFactor=2]  - Exponential backoff multiplier
 * @param {string}           [options.label='operation'] - Label for log messages
 * @returns {Promise<T>}
 * @throws {Error} The last error if all attempts fail
 */
export async function withRetry(fn, options = {}) {
  const {
    maxAttempts   = 3,
    initialDelayMs = 500,
    backoffFactor  = 2,
    label          = 'operation',
  } = options;

  let lastError;
  let delay = initialDelayMs;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        console.warn(
          `[retry] ${label} failed (attempt ${attempt}/${maxAttempts}): ${err.message}. ` +
          `Retrying in ${delay}ms…`
        );
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= backoffFactor;
      }
    }
  }

  throw new Error(`${label} failed after ${maxAttempts} attempts: ${lastError?.message}`);
}
