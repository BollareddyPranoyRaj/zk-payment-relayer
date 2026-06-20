import "dotenv/config";
import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { configVariable, defineConfig } from "hardhat/config";

/**
 * Hardhat 3 configuration for ZK Payment Relayer.
 *
 * Networks:
 *   - localhost    : Local Hardhat node (used inside Docker via http://hardhat:8545)
 *   - hardhatMainnet: In-process EDR simulation of L1 mainnet
 *   - hardhatOp   : In-process EDR simulation of OP (Optimism) L2
 *   - sepolia     : Public Sepolia testnet (requires SEPOLIA_RPC_URL and SEPOLIA_PRIVATE_KEY)
 *
 * Solidity:
 *   - default profile : v0.8.28, no optimizer (fast compile for dev/test)
 *   - production profile: v0.8.28, optimizer enabled (200 runs) for deployment
 */
export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],

  solidity: {
    profiles: {
      default: {
        version: "0.8.28",
      },
      production: {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
          viaIR: true,
        },
      },
    },
  },

  networks: {
    // ── Local Hardhat node — used by scripts inside Docker ──────────────────
    localhost: {
      type: "http",
      chainType: "l1",
      url: process.env.RPC_URL ?? "http://hardhat:8545",
    },

    // ── In-process L1 simulation (for unit tests) ───────────────────────────
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },

    // ── In-process OP L2 simulation ─────────────────────────────────────────
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },

    // ── Sepolia public testnet ───────────────────────────────────────────────
    sepolia: {
      type: "http",
      chainType: "l1",
      url: configVariable("SEPOLIA_RPC_URL"),
      accounts: [configVariable("SEPOLIA_PRIVATE_KEY")],
    },
  },
});
