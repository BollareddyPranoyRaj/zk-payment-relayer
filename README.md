# ZK Payment Relayer

[![CI](https://github.com/BollareddyPranoyRaj/zk-payment-relayer/actions/workflows/ci.yml/badge.svg)](https://github.com/BollareddyPranoyRaj/zk-payment-relayer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen)](https://nodejs.org)
[![Solidity](https://img.shields.io/badge/solidity-0.8.28-blue)](https://soliditylang.org)

A simplified ZK-Rollup payment relayer built with Hardhat 3, Solidity 0.8.28, and ethers.js v6. Demonstrates how off-chain payment intents are batched, ZK-proof-verified, and committed on-chain.

## Architecture

```
User (L1 Deposit)
        │
        ▼
ZKRollupPayments.sol ← commitBatch() ← relay.js (off-chain relayer)
        │                                      │
        │                              payment_intents.json
        ▼
  StubZKVerifier.sol (dev) / Real Groth16 Verifier (prod)
```

## Life-cycle

1. **Deposit** — Users call `deposit()` to lock ETH as L2 collateral.
2. **Relay** — Off-chain relayer batches payment intents (≤5 per batch), computes ZK proof, calls `commitBatch()`.
3. **Verify** — Anyone can verify committed batches and state root integrity.
4. **Withdraw** — Users call `withdraw()` to reclaim ETH.

## Project Structure

```
.github/
  workflows/ci.yml             # GitHub Actions CI pipeline
  ISSUE_TEMPLATE/              # Bug & feature request templates
contracts/
  interfaces/IZKVerifier.sol   # Verifier interface
  StubZKVerifier.sol            # Dev stub (always returns true)
  ZKRollupPayments.sol          # Main rollup contract
docs/
  ARCHITECTURE.md               # System design overview
  CONTRIBUTING.md               # Contribution guidelines
  DEPLOYMENT.md                 # Deployment guide
  SECURITY.md                   # Security considerations
scripts/
  utils/chain.js                # Shared provider + crypto helpers
  utils/logger.js               # Structured logger
  utils/retry.js                # Async retry with backoff
  deploy.js                     # Deploy contracts
  setup.js                      # Fund user accounts
  relay.js                      # Batch & commit intents
  verify.js                     # Verify on-chain state
  send-op-tx.ts                 # OP L2 transaction example
test/
  ZKRollupPayments.test.ts      # Contract unit tests
  StubZKVerifier.test.ts        # Stub verifier tests
  chain.test.ts                 # Utility function tests
  relay.integration.test.ts     # End-to-end relay pipeline test
intents/
  payment_intents.json          # Sample payment intents (15 intents)
```

## Quick Start

### With Docker (recommended)

```shell
docker-compose up --build --abort-on-container-exit verify
```

### Manual

```shell
cp .env.example .env
# Fill in .env values
npx hardhat node &
node scripts/deploy.js
node scripts/setup.js
node scripts/relay.js
node scripts/verify.js
```

### Tests

```shell
npm install
npx hardhat compile
npx hardhat test mocha
```

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description |
|---|---|
| `DEPLOYER_PRIVATE_KEY` | Deployer account private key |
| `RELAYER_PRIVATE_KEY` | Relayer account private key |
| `RELAYER_ADDRESS` | Relayer account address |
| `USER_A_PRIVATE_KEY` | Test user A private key |
| `USER_B_PRIVATE_KEY` | Test user B private key |
| `RPC_URL` | RPC endpoint (default: `http://hardhat:8545`) |

## Smart Contracts

| Contract | Description |
|---|---|
| `ZKRollupPayments` | Core rollup — deposit, withdraw, commitBatch, relayer management |
| `StubZKVerifier` | Dev stub — always approves proofs |
| `IZKVerifier` | Interface for pluggable ZK proof verifiers |

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Security Considerations](docs/SECURITY.md)
- [Contributing](docs/CONTRIBUTING.md)

## License

[MIT](LICENSE)
