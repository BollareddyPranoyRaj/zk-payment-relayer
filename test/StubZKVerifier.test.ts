import { expect } from "chai";
import { network } from "hardhat";

/**
 * Tests for StubZKVerifier
 */
describe("StubZKVerifier", function () {
  let stub: any;
  let ethers: any;

  beforeEach(async function () {
    const conn = await network.connect({ network: "hardhatMainnet", chainType: "l1" });
    ethers = conn.ethers;
    const [owner] = await ethers.getSigners();
    const StubFactory = await ethers.getContractFactory("StubZKVerifier");
    stub = await StubFactory.connect(owner).deploy();
    await stub.waitForDeployment();
  });

  it("should always return true for empty proof and no inputs", async function () {
    expect(await stub.verifyProof("0x", [])).to.equal(true);
  });

  it("should always return true for arbitrary proof bytes", async function () {
    const proof = ethers.randomBytes(256);
    expect(await stub.verifyProof(proof, [])).to.equal(true);
  });

  it("should always return true with arbitrary public inputs", async function () {
    expect(await stub.verifyProof("0x", [1n, 2n, 3n])).to.equal(true);
  });

  it("should implement IZKVerifier interface", async function () {
    // If it didn't implement the interface, deployment would fail
    expect(await stub.getAddress()).to.be.a("string");
  });
});
