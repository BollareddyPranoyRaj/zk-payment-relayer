# Tests

This directory contains the test suite for the ZK Payment Relayer.

## Test Files

| File | Description |
|---|---|
| `ZKRollupPayments.test.ts` | Unit tests for deposit, withdraw, commitBatch, relayer management, getBatch |
| `StubZKVerifier.test.ts` | Unit tests verifying the stub always returns true |
| `chain.test.ts` | Unit tests for computeBatchHash and computeNewStateRoot |
| `relay.integration.test.ts` | Integration test: full relay pipeline with sequential batch commitment |

## Running Tests

```bash
# Run all mocha tests
npx hardhat test mocha

# Run all tests (Solidity + mocha)
npx hardhat test
```

## Test Network

Tests use the in-process `hardhatMainnet` network (EDR simulation).
No external node is required.
