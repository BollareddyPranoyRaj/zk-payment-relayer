# Contributing to ZK Payment Relayer

Thank you for your interest in contributing! This document provides guidelines.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/<your-username>/zk-payment-relayer.git`
3. Install dependencies: `npm install`
4. Copy env: `cp .env.example .env`
5. Fill in your `.env` values

## Development Workflow

### Running locally

```bash
# Start Hardhat node in one terminal
npx hardhat node

# In another terminal, run the pipeline
npm run deploy
npm run setup
npm run relay
npm run verify
```

### Running with Docker

```bash
npm run docker:up
```

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `chore:` — Tooling / config changes
- `refactor:` — Code refactor
- `test:` — Test additions or changes
- `style:` — Code formatting

## Pull Request Process

1. Create a branch: `git checkout -b feat/your-feature`
2. Make your changes
3. Commit with descriptive messages
4. Open a PR against `main`
