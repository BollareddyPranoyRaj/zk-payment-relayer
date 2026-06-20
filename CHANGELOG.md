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

## [0.2.0] — Improvements

### Added
- Custom Solidity errors (ZeroDeposit, InsufficientBalance, TransferFailed, NotRelayer, InvalidProof, BatchNotFound)
- RelayerAdded and RelayerRemoved events on ZKRollupPayments
- getBalance() public view function
- Comprehensive test suite: ZKRollupPayments, StubZKVerifier, chain utilities, relay pipeline integration
- CONTRIBUTING.md, ARCHITECTURE.md, SECURITY.md, CHANGELOG.md
- Makefile with convenient development targets
- Improved error messages and logging in all scripts
- gasUsed tracking in relay log output
- batchRecords embedded in verify report

### Changed
- verifier is now immutable (gas optimization)
- withdraw() strictly follows Checks-Effects-Interactions pattern
- deploy.js checks deployer balance before starting
- chain.js has better error messages for missing artifacts/addresses
- intents now include description and createdAt metadata
