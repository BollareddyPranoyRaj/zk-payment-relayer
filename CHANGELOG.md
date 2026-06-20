# Changelog

All notable changes to this project will be documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Added
- Initial ZK-Rollup payment relayer implementation
- `ZKRollupPayments.sol` — core rollup contract with deposit, withdraw, commitBatch
- `StubZKVerifier.sol` — development ZK proof stub
- `IZKVerifier.sol` — verifier interface for pluggable proof systems
- Off-chain relay scripts: deploy, setup, relay, verify
- Docker Compose orchestration for end-to-end pipeline
- Payment intents sample data (12 intents)
- Hardhat 3 configuration with localhost, Sepolia, and OP chain support
- Shared chain utility module for provider/contract/hash helpers
- Project documentation: README, ARCHITECTURE, SECURITY, CONTRIBUTING
