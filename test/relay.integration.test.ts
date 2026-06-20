import { expect } from "chai";
import { network } from "hardhat";
import { computeBatchHash, computeNewStateRoot } from "../scripts/utils/chain.js";

/**
 * Integration test: simulates the full relay pipeline on-chain.
 * Mirrors what relay.js does: chunk intents, commit batches sequentially.
 */
describe("Relay Pipeline Integration", function () {
  let rollup: any;
  let owner: any;
  let relayer: any;
  let ethers: any;

  const BATCH_SIZE = 5;
  const INTENT_IDS = [
    "a1b2c3d4-0001", "b2c3d4e5-0002", "c3d4e5f6-0003",
    "d4e5f6a7-0004", "e5f6a7b8-0005", "f6a7b8c9-0006",
    "a7b8c9d0-0007", "b8c9d0e1-0008", "c9d0e1f2-0009",
    "d0e1f2a3-0010", "e1f2a3b4-0011", "f2a3b4c5-0012",
  ];

  beforeEach(async function () {
    const conn = await network.connect({ network: "hardhatMainnet", chainType: "l1" });
    ethers = conn.ethers;
    [owner, relayer] = await ethers.getSigners();

    const StubFactory  = await ethers.getContractFactory("StubZKVerifier");
    const stub = await StubFactory.connect(owner).deploy();
    await stub.waitForDeployment();

    const RollupFactory = await ethers.getContractFactory("ZKRollupPayments");
    rollup = await RollupFactory.connect(owner).deploy(await stub.getAddress());
    await rollup.waitForDeployment();

    await rollup.connect(owner).addRelayer(relayer.address);
  });

  function chunk(arr: string[], size: number): string[][] {
    const chunks: string[][] = [];
    for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
    return chunks;
  }

  it("should commit all batches sequentially and maintain state root chain", async function () {
    const batches = chunk(INTENT_IDS, BATCH_SIZE);
    const zeroHash = "0x" + "00".repeat(32);

    let expectedRoot = zeroHash;

    for (let i = 0; i < batches.length; i++) {
      const batchHash = computeBatchHash(batches[i]);
      const newRoot   = computeNewStateRoot(expectedRoot, batchHash);

      await rollup.connect(relayer).commitBatch(newRoot, batchHash, batches[i].length, "0x", []);

      const onChainRoot = await rollup.currentStateRoot();
      expect(onChainRoot).to.equal(newRoot);
      expectedRoot = newRoot;
    }

    expect(await rollup.batchCount()).to.equal(BigInt(batches.length));
  });

  it("should store correct batch records for all committed batches", async function () {
    const batches = chunk(INTENT_IDS, BATCH_SIZE);
    const zeroHash = "0x" + "00".repeat(32);
    let expectedRoot = zeroHash;

    for (let i = 0; i < batches.length; i++) {
      const batchHash = computeBatchHash(batches[i]);
      const newRoot   = computeNewStateRoot(expectedRoot, batchHash);
      await rollup.connect(relayer).commitBatch(newRoot, batchHash, batches[i].length, "0x", []);
      expectedRoot = newRoot;
    }

    // Verify each stored record
    for (let i = 0; i < batches.length; i++) {
      const rec = await rollup.getBatch(i);
      expect(rec.txCount).to.equal(BigInt(batches[i].length));
      expect(rec.relayer).to.equal(relayer.address);
      expect(rec.batchHash).to.not.equal(zeroHash);
    }
  });
});
