# Scripts

This directory contains the off-chain orchestration scripts for the ZK Payment Relayer.

## Script Execution Order

```
deploy.js → setup.js → relay.js → verify.js
```

## Scripts

### `deploy.js`
Deploys `StubZKVerifier` and `ZKRollupPayments` to the network, whitelists the relayer,
and writes `deployments/addresses.json`.

**Required env vars:** `DEPLOYER_PRIVATE_KEY`, `RELAYER_ADDRESS`, `RPC_URL`

```bash
node scripts/deploy.js
```

### `setup.js`
Reads `intents/payment_intents.json`, finds unique sender addresses,
and deposits 1 ETH from each sender into `ZKRollupPayments`.

**Required env vars:** `USER_A_PRIVATE_KEY`, `USER_B_PRIVATE_KEY`, `RPC_URL`

```bash
node scripts/setup.js
```

### `relay.js`
Reads payment intents, batches them (max 5 per batch), computes batch hashes
and new state roots off-chain, then calls `commitBatch()` for each batch.

**Required env vars:** `RELAYER_PRIVATE_KEY`, `RPC_URL`

```bash
node scripts/relay.js
```

### `verify.js`
Queries on-chain state and runs a series of integrity checks. Writes
a full verification report to `logs/verify.json`. Exits with code 1
if any check fails.

**Required env vars:** `RPC_URL`

```bash
node scripts/verify.js
```

### `send-op-tx.ts`
A Hardhat script that sends a 1-wei self-transaction using the OP chain type.
Useful for testing OP L2 network connectivity.

```bash
npx hardhat run scripts/send-op-tx.ts --network hardhatOp
```

## Utilities

### `utils/chain.js`
Shared helper module providing:
- `getProvider()` — creates a JSON-RPC provider
- `getContract(name, signerOrProvider)` — loads a deployed contract
- `computeBatchHash(intentIds)` — keccak256 hash of intent IDs
- `computeNewStateRoot(currentRoot, batchHash)` — computes next state root
