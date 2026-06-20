# Deployment Guide

## Local Development (Docker)

The easiest way to run the full pipeline locally:

```bash
docker-compose up --build --abort-on-container-exit verify
```

This automatically:
1. Starts a Hardhat node
2. Compiles and deploys contracts
3. Funds user accounts
4. Runs the relay
5. Verifies on-chain state

## Manual Deployment (Local)

### Prerequisites

```bash
npm install
npx hardhat compile
```

### Start a local node

```bash
npx hardhat node
```

### Run scripts in order

```bash
# Copy and fill in .env
cp .env.example .env
# (Edit .env with your values)

# Deploy contracts
node scripts/deploy.js

# Fund user accounts
node scripts/setup.js

# Run relay
node scripts/relay.js

# Verify state
node scripts/verify.js
```

## Sepolia Testnet Deployment

1. Set `SEPOLIA_RPC_URL` and `SEPOLIA_PRIVATE_KEY` in `.env`
2. Fund your deployer wallet on Sepolia (use a faucet)
3. Update `hardhat.config.ts` if needed
4. Run:

```bash
RPC_URL=<your-sepolia-rpc> node scripts/deploy.js
```

## Production Checklist

- [ ] Replace `StubZKVerifier` with a real Groth16/PLONK verifier
- [ ] Audit the verifier contract
- [ ] Use a hardware wallet or secure key management for DEPLOYER_PRIVATE_KEY
- [ ] Set correct RELAYER_ADDRESS for your production relayer
- [ ] Run `npx hardhat compile --profile production` for optimized bytecode
- [ ] Verify the deployed contracts on Etherscan
