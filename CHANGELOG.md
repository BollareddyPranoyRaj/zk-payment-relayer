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

## [0.3.0] — Developer Experience

### Added
- GitHub Actions CI workflow (lint, compile, test, Docker e2e pipeline)
- Dependabot configuration for npm and GitHub Actions
- Pull request template
- Bug report and feature request issue templates
- MIT LICENSE file
- .editorconfig for consistent editor settings
- .nvmrc pinning Node.js 22
- .prettierrc for code formatting
- scripts/utils/logger.js — structured logger with LOG_LEVEL support
- scripts/utils/retry.js — async retry with exponential backoff
- scripts/utils/validation.js — input validation for addresses and intents
- scripts/utils/index.js — barrel re-export for all utilities
- scripts/README.md — detailed script documentation
- contracts/README.md — contract function table and compilation guide
- test/README.md — test file overview and run instructions
- docs/DEPLOYMENT.md — local, Docker, Sepolia, and production deployment guides
- CHANGELOG.md — version history

### Changed
- README updated with CI badge, full project structure, and documentation links
