import { expect } from "chai";
import { computeBatchHash, computeNewStateRoot } from "../scripts/utils/chain.js";

/**
 * Unit tests for chain.js utility functions.
 */
describe("chain.js utilities", function () {
  describe("computeBatchHash()", function () {
    it("should return a 32-byte hex string", function () {
      const hash = computeBatchHash(["intent-1", "intent-2"]);
      expect(hash).to.match(/^0x[0-9a-f]{64}$/i);
    });

    it("should be deterministic for the same inputs", function () {
      const ids = ["a", "b", "c"];
      expect(computeBatchHash(ids)).to.equal(computeBatchHash(ids));
    });

    it("should produce different hashes for different intent lists", function () {
      expect(computeBatchHash(["a"])).to.not.equal(computeBatchHash(["b"]));
    });

    it("should handle empty array", function () {
      const hash = computeBatchHash([]);
      expect(hash).to.match(/^0x[0-9a-f]{64}$/i);
    });
  });

  describe("computeNewStateRoot()", function () {
    const zeroHash = "0x" + "00".repeat(32);

    it("should return a 32-byte hex string", function () {
      const batchHash = computeBatchHash(["x"]);
      const newRoot = computeNewStateRoot(zeroHash, batchHash);
      expect(newRoot).to.match(/^0x[0-9a-f]{64}$/i);
    });

    it("should be deterministic", function () {
      const batchHash = computeBatchHash(["y"]);
      const r1 = computeNewStateRoot(zeroHash, batchHash);
      const r2 = computeNewStateRoot(zeroHash, batchHash);
      expect(r1).to.equal(r2);
    });

    it("should produce a chain of unique roots", function () {
      const h1 = computeBatchHash(["intent-1"]);
      const h2 = computeBatchHash(["intent-2"]);
      const root1 = computeNewStateRoot(zeroHash, h1);
      const root2 = computeNewStateRoot(root1, h2);
      expect(root1).to.not.equal(root2);
      expect(root1).to.not.equal(zeroHash);
    });
  });
});
