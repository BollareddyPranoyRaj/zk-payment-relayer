# Architecture Overview

## ZK-Rollup Payment Relayer

This project implements a simplified ZK-Rollup for batched payments on Ethereum.

## Components

### On-Chain (Layer 1)

#### `ZKRollupPayments.sol`
The core Layer 1 contract. Responsibilities:
- Accept ETH deposits from users
- Maintain a whitelist of authorized relayers
- Accept batch commitments from relayers with ZK proof verification
- Store immutable batch records on-chain
- Allow users to withdraw their ETH balance

#### `IZKVerifier.sol`
An interface defining the proof verification API. Allows swapping verifier implementations without changing the main contract.

#### `StubZKVerifier.sol`
A development stub that always returns `true`. Useful for testing without a real proving system.

### Off-Chain (Relayer Scripts)

#### `scripts/deploy.js`
Deploys `StubZKVerifier` and `ZKRollupPayments`, whitelists the relayer, and writes `deployments/addresses.json`.

#### `scripts/setup.js`
Funds all unique sender addresses from `payment_intents.json` with 1 ETH each.

#### `scripts/relay.js`
Core orchestrator:
1. Reads `intents/payment_intents.json`
2. Splits intents into batches of max 5
3. For each batch: computes `batchHash`, derives new state root, submits `commitBatch()` on-chain
4. Writes `logs/relay.json` report

#### `scripts/verify.js`
Queries the chain and runs integrity checks:
- Batch count ≥ 3
- State root is non-zero
- Each batch was submitted by the whitelisted relayer
- Each batch has a non-zero batchHash
- txCount is in range [1, 5]
- State root chain is consistent (each batch's old root = previous batch's new root)

#### `scripts/utils/chain.js`
Shared utilities:
- `getProvider()` — JSON-RPC provider via `RPC_URL`
- `getContract(name, signer)` — loads deployed contract by name
- `computeBatchHash(intentIds)` — keccak256 of ABI-encoded intent IDs
- `computeNewStateRoot(currentRoot, batchHash)` — Merkle-like state transition

## Data Flow

```
payment_intents.json
        │
        ▼
   relay.js
        │ chunk(intents, 5)
        ▼
  for each batch:
    computeBatchHash()
    computeNewStateRoot()
    rollup.commitBatch()
        │
        ▼
ZKRollupPayments.sol
  verifier.verifyProof()
  batches[batchCount] = BatchRecord{...}
  batchCount++
  emit BatchCommitted(...)
        │
        ▼
   verify.js
   logs/verify.json
```

## State Machine

```
Initial State: currentStateRoot = 0x000...000

After Batch 0:
  currentStateRoot = keccak256(0x000...000, batchHash0)

After Batch 1:
  currentStateRoot = keccak256(prevRoot, batchHash1)
  ...
```

Each state transition is cryptographically chained, making it impossible to reorder or forge batch history.
