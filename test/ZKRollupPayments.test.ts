import { expect } from "chai";
import { network } from "hardhat";

/**
 * Integration tests for ZKRollupPayments + StubZKVerifier
 *
 * Run with: npx hardhat test mocha
 */
describe("ZKRollupPayments", function () {
  let rollup: any;
  let stub: any;
  let owner: any;
  let relayer: any;
  let userA: any;
  let userB: any;
  let ethers: any;

  beforeEach(async function () {
    const conn = await network.connect({ network: "hardhatMainnet", chainType: "l1" });
    ethers = conn.ethers;
    [owner, relayer, userA, userB] = await ethers.getSigners();

    // Deploy StubZKVerifier
    const StubFactory = await ethers.getContractFactory("StubZKVerifier");
    stub = await StubFactory.connect(owner).deploy();
    await stub.waitForDeployment();

    // Deploy ZKRollupPayments
    const RollupFactory = await ethers.getContractFactory("ZKRollupPayments");
    rollup = await RollupFactory.connect(owner).deploy(await stub.getAddress());
    await rollup.waitForDeployment();

    // Whitelist relayer
    await rollup.connect(owner).addRelayer(relayer.address);
  });

  describe("Deployment", function () {
    it("should set the owner correctly", async function () {
      expect(await rollup.owner()).to.equal(owner.address);
    });

    it("should set the verifier correctly", async function () {
      expect(await rollup.verifier()).to.equal(await stub.getAddress());
    });

    it("should start with batchCount = 0", async function () {
      expect(await rollup.batchCount()).to.equal(0n);
    });

    it("should start with zero state root", async function () {
      const zeroHash = "0x" + "00".repeat(32);
      expect(await rollup.currentStateRoot()).to.equal(zeroHash);
    });
  });

  describe("deposit()", function () {
    it("should accept ETH deposits and update balance", async function () {
      const amount = ethers.parseEther("1.0");
      await rollup.connect(userA).deposit({ value: amount });
      expect(await rollup.getBalance(userA.address)).to.equal(amount);
    });

    it("should revert on zero deposit", async function () {
      await expect(
        rollup.connect(userA).deposit({ value: 0n })
      ).to.be.revertedWithCustomError(rollup, "ZeroDeposit");
    });

    it("should emit Deposited event", async function () {
      const amount = ethers.parseEther("0.5");
      await expect(rollup.connect(userA).deposit({ value: amount }))
        .to.emit(rollup, "Deposited")
        .withArgs(userA.address, amount, amount);
    });

    it("should accumulate multiple deposits", async function () {
      await rollup.connect(userA).deposit({ value: ethers.parseEther("1") });
      await rollup.connect(userA).deposit({ value: ethers.parseEther("2") });
      expect(await rollup.getBalance(userA.address)).to.equal(ethers.parseEther("3"));
    });
  });

  describe("withdraw()", function () {
    beforeEach(async function () {
      await rollup.connect(userA).deposit({ value: ethers.parseEther("2") });
    });

    it("should allow partial withdrawal", async function () {
      await rollup.connect(userA).withdraw(ethers.parseEther("1"));
      expect(await rollup.getBalance(userA.address)).to.equal(ethers.parseEther("1"));
    });

    it("should allow full withdrawal", async function () {
      await rollup.connect(userA).withdraw(ethers.parseEther("2"));
      expect(await rollup.getBalance(userA.address)).to.equal(0n);
    });

    it("should revert on insufficient balance", async function () {
      await expect(
        rollup.connect(userA).withdraw(ethers.parseEther("3"))
      ).to.be.revertedWithCustomError(rollup, "InsufficientBalance");
    });

    it("should emit Withdrawn event", async function () {
      const amount = ethers.parseEther("1");
      await expect(rollup.connect(userA).withdraw(amount))
        .to.emit(rollup, "Withdrawn")
        .withArgs(userA.address, amount, ethers.parseEther("1"));
    });
  });

  describe("commitBatch()", function () {
    const proof = "0x";
    const publicInputs: number[] = [];

    it("should revert if caller is not a relayer", async function () {
      await expect(
        rollup.connect(userA).commitBatch(
          ethers.ZeroHash, ethers.ZeroHash, 1, proof, publicInputs
        )
      ).to.be.revertedWithCustomError(rollup, "NotRelayer");
    });

    it("should commit a batch and increment batchCount", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("batch0"));
      const batchHash = ethers.keccak256(ethers.toUtf8Bytes("hash0"));
      await rollup.connect(relayer).commitBatch(newRoot, batchHash, 3, proof, publicInputs);
      expect(await rollup.batchCount()).to.equal(1n);
    });

    it("should update currentStateRoot after commit", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("newroot"));
      await rollup.connect(relayer).commitBatch(newRoot, ethers.ZeroHash, 1, proof, publicInputs);
      expect(await rollup.currentStateRoot()).to.equal(newRoot);
    });

    it("should emit BatchCommitted event", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("root"));
      const bHash  = ethers.keccak256(ethers.toUtf8Bytes("hash"));
      await expect(
        rollup.connect(relayer).commitBatch(newRoot, bHash, 2, proof, publicInputs)
      ).to.emit(rollup, "BatchCommitted");
    });
  });

  describe("addRelayer() / removeRelayer()", function () {
    it("should allow owner to add a relayer", async function () {
      await rollup.connect(owner).addRelayer(userB.address);
      expect(await rollup.relayers(userB.address)).to.equal(true);
    });

    it("should emit RelayerAdded event", async function () {
      await expect(rollup.connect(owner).addRelayer(userB.address))
        .to.emit(rollup, "RelayerAdded")
        .withArgs(userB.address);
    });

    it("should allow owner to remove a relayer", async function () {
      await rollup.connect(owner).addRelayer(userB.address);
      await rollup.connect(owner).removeRelayer(userB.address);
      expect(await rollup.relayers(userB.address)).to.equal(false);
    });

    it("should revert if non-owner tries to add relayer", async function () {
      await expect(
        rollup.connect(userA).addRelayer(userB.address)
      ).to.be.reverted;
    });
  });

  describe("getBatch()", function () {
    it("should revert for non-existent batch", async function () {
      await expect(rollup.getBatch(0)).to.be.revertedWithCustomError(rollup, "BatchNotFound");
    });

    it("should return correct batch record", async function () {
      const newRoot = ethers.keccak256(ethers.toUtf8Bytes("r0"));
      const bHash   = ethers.keccak256(ethers.toUtf8Bytes("h0"));
      await rollup.connect(relayer).commitBatch(newRoot, bHash, 5, "0x", []);
      const rec = await rollup.getBatch(0);
      expect(rec.newStateRoot).to.equal(newRoot);
      expect(rec.batchHash).to.equal(bHash);
      expect(rec.txCount).to.equal(5n);
      expect(rec.relayer).to.equal(relayer.address);
    });
  });
});
