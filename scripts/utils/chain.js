// scripts/utils/chain.js
// Shared helper module — imported by deploy.js, setup.js, relay.js, verify.js

import { ethers } from 'ethers';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Resolve the project root (two levels up from scripts/utils/)
const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

/** Absolute path to the project root directory. */
export const ROOT = join(__dirname, '../..');

// ─────────────────────────────────────────────────────────────────────────────
// getProvider()
// Returns a JSON-RPC provider connected to the Hardhat node.
// Uses RPC_URL env var if set, otherwise defaults to the Docker service hostname.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create an ethers.js JSON-RPC provider.
 *
 * @returns {ethers.JsonRpcProvider} Provider connected to RPC_URL or http://hardhat:8545
 */
export function getProvider() {
  const url = process.env.RPC_URL ?? 'http://hardhat:8545';
  return new ethers.JsonRpcProvider(url);
}

// ─────────────────────────────────────────────────────────────────────────────
// getContract(name, signerOrProvider)
// Loads a deployed contract instance by name.
//   name             — contract name, e.g. "ZKRollupPayments"
//   signerOrProvider — a Wallet (for writes) or Provider (for reads)
//
// Reads:
//   deployments/addresses.json           → contract address
//   artifacts/contracts/<name>.sol/<name>.json → ABI
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Load a deployed contract by name.
 *
 * @param {string} name - Contract name (must match artifact and addresses.json key)
 * @param {ethers.Signer|ethers.Provider} signerOrProvider - Signer for writes, Provider for reads
 * @returns {ethers.Contract} Connected contract instance
 * @throws {Error} If addresses.json or the artifact file cannot be found
 */
export function getContract(name, signerOrProvider) {
  const addressesPath = join(ROOT, 'deployments/addresses.json');
  const artifactPath  = join(ROOT, `artifacts/contracts/${name}.sol/${name}.json`);

  let addresses, artifact;

  try {
    addresses = JSON.parse(readFileSync(addressesPath, 'utf8'));
  } catch (err) {
    throw new Error(
      `Cannot read deployments/addresses.json. Did you run deploy.js first?\n  ${err.message}`
    );
  }

  try {
    artifact = JSON.parse(readFileSync(artifactPath, 'utf8'));
  } catch (err) {
    throw new Error(
      `Cannot read artifact for "${name}". Did you run "npx hardhat compile" first?\n  ${err.message}`
    );
  }

  const address = addresses[name];
  if (!address) {
    throw new Error(`Contract "${name}" not found in deployments/addresses.json`);
  }

  return new ethers.Contract(address, artifact.abi, signerOrProvider);
}

// ─────────────────────────────────────────────────────────────────────────────
// computeBatchHash(intentIds)
// Returns a bytes32 keccak256 hash that uniquely identifies a set of intents.
// Mirrors the off-chain commitment used to track which intents are in each batch.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Compute a batch commitment hash from an array of intent IDs.
 *
 * @param {string[]} intentIds - Array of UUID intent IDs
 * @returns {string} bytes32 hex string (0x-prefixed keccak256 hash)
 */
export function computeBatchHash(intentIds) {
  const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
    ['string[]'],
    [intentIds]
  );
  return ethers.keccak256(encoded);
}

// ─────────────────────────────────────────────────────────────────────────────
// computeNewStateRoot(currentStateRoot, batchHash)
// Simulates a Merkle state root update.
// Each new root cryptographically depends on ALL previous roots + this batch.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Compute the next state root from the current root and a batch hash.
 * This implements a simple chained hash: keccak256(currentRoot || batchHash).
 *
 * @param {string} currentStateRoot - Current bytes32 state root (0x-prefixed)
 * @param {string} batchHash        - Batch commitment hash (0x-prefixed)
 * @returns {string} New state root as bytes32 hex string
 */
export function computeNewStateRoot(currentStateRoot, batchHash) {
  const encoded = ethers.AbiCoder.defaultAbiCoder().encode(
    ['bytes32', 'bytes32'],
    [currentStateRoot, batchHash]
  );
  return ethers.keccak256(encoded);
}
