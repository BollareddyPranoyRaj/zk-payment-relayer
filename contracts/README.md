# Smart Contracts

This directory contains the Solidity smart contracts for the ZK Payment Relayer.

## Contracts

### `ZKRollupPayments.sol`

The core Layer 1 rollup contract. Implements:

| Function | Access | Description |
|---|---|---|
| `deposit()` | Public payable | Lock ETH as L2 collateral |
| `withdraw(uint256)` | Public | Withdraw ETH from L1 escrow |
| `commitBatch(...)` | Relayer only | Submit a new batch with ZK proof |
| `addRelayer(address)` | Owner only | Whitelist a relayer address |
| `removeRelayer(address)` | Owner only | Remove a relayer from whitelist |
| `getBatch(uint256)` | View | Get a batch record by index |
| `getBalance(address)` | View | Get deposited balance for a user |

### `StubZKVerifier.sol`

Development stub that always returns `true` for proof verification.
**Not for production use.**

### `interfaces/IZKVerifier.sol`

Interface for pluggable ZK proof verifiers. Any real production verifier
(Groth16, PLONK, etc.) must implement this interface.

## Compilation

```bash
npx hardhat compile
```

Artifacts are written to `artifacts/contracts/`.
