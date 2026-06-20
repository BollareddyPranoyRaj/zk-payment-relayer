// scripts/utils/validation.js
// Input validation helpers for relay scripts.

import { ethers } from 'ethers';

/**
 * Validate that an Ethereum address is valid (checksummed or lowercase).
 * @param {string} address - Address to validate
 * @param {string} [label='address'] - Label for error messages
 * @throws {Error} If the address is invalid
 */
export function validateAddress(address, label = 'address') {
  if (!address) throw new Error(`${label} is required`);
  if (!ethers.isAddress(address)) {
    throw new Error(`Invalid Ethereum address for ${label}: "${address}"`);
  }
}

/**
 * Validate that a payment intent has all required fields.
 * @param {object} intent - Payment intent object
 * @param {number} index  - Index in the intents array (for error messages)
 * @throws {Error} If the intent is missing required fields
 */
export function validateIntent(intent, index) {
  const required = ['intentId', 'fromAddress', 'toAddress', 'amountWei'];
  for (const field of required) {
    if (!intent[field]) {
      throw new Error(`Intent[${index}] is missing required field: "${field}"`);
    }
  }

  validateAddress(intent.fromAddress, `intent[${index}].fromAddress`);
  validateAddress(intent.toAddress, `intent[${index}].toAddress`);

  if (BigInt(intent.amountWei) <= 0n) {
    throw new Error(`Intent[${index}].amountWei must be > 0, got: ${intent.amountWei}`);
  }
}

/**
 * Validate an entire array of payment intents.
 * @param {object[]} intents
 * @throws {Error} If any intent is invalid
 */
export function validateIntents(intents) {
  if (!Array.isArray(intents) || intents.length === 0) {
    throw new Error('intents must be a non-empty array');
  }
  intents.forEach((intent, i) => validateIntent(intent, i));
  console.log(`✔ Validated ${intents.length} payment intents`);
}
