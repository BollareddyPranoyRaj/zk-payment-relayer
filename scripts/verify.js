// scripts/verify.js
// Queries the final on-chain state of ZKRollupPayments.
// Runs a series of checks and writes a full verification report to logs/verify.json.
// Exit code 0 = all checks passed. Exit code 1 = one or more checks failed.

import 'dotenv/config';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { getProvider, getContract, ROOT } from './utils/chain.js';

const ZERO_HASH =
  '0x0000000000000000000000000000000000000000000000000000000000000000';
const MIN_BATCH_COUNT = 3;
const MAX_TX_COUNT    = 5;

// ─── helpers ──────────────────────────────────────────────────────────────────

/**
 * Create a check result object.
 * @param {string}  label   - human-readable check name
 * @param {boolean} passed  - whether the check passed
 * @param {string}  detail  - explanation / actual value
 * @returns {{ check: string, status: 'pass'|'fail', detail: string }}
 */
function makeCheck(label, passed, detail) {
  const status = passed ? 'pass' : 'fail';
  const icon   = passed ? '  ✔' : '  ✗';
  console.log(`${icon} [${status.toUpperCase()}] ${label}`);
  if (!passed) console.log(`       Detail: ${detail}`);
  return { check: label, status, detail };
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('━'.repeat(60));
  console.log('  ZK Payment Relayer — Verification Script');
  console.log('━'.repeat(60));

  const provider = getProvider();
  const rollup   = getContract('ZKRollupPayments', provider);

  // Load addresses for the report
  const addresses = JSON.parse(
    readFileSync(join(ROOT, 'deployments/addresses.json'), 'utf8')
  );

  console.log(`\nContract        : ${addresses.ZKRollupPayments}`);
  console.log(`Expected relayer: ${addresses.relayer}`);

  // ── On-chain queries ─────────────────────────────────────────────────────
  const [batchCount, currentStateRoot] = await Promise.all([
    rollup.batchCount(),
    rollup.currentStateRoot(),
  ]);

  const batchCountNum = Number(batchCount);
  console.log(`\nbatchCount      : ${batchCountNum}`);
  console.log(`currentStateRoot: ${currentStateRoot}`);

  // Fetch every BatchRecord
  console.log('\nFetching batch records…');
  const batchRecords = [];
  for (let i = 0; i < batchCountNum; i++) {
    const rec = await rollup.getBatch(i);
    batchRecords.push({
      index       : i,
      oldStateRoot: rec.oldStateRoot,
      newStateRoot: rec.newStateRoot,
      batchHash   : rec.batchHash,
      txCount     : Number(rec.txCount),
      committedAt : Number(rec.committedAt),
      relayer     : rec.relayer,
    });
    console.log(`  Batch[${i}]: txCount=${rec.txCount}  relayer=${rec.relayer.slice(0, 10)}…`);
  }

  // ── Run checks ───────────────────────────────────────────────────────────
  console.log('\nRunning verification checks…\n');
  const checks = [];
  const expectedRelayer = addresses.relayer.toLowerCase();

  // Check 1: at least MIN_BATCH_COUNT batches committed
  checks.push(makeCheck(
    `batchCount >= ${MIN_BATCH_COUNT}`,
    batchCountNum >= MIN_BATCH_COUNT,
    `batchCount is ${batchCountNum}`
  ));

  // Check 2: final state root is not zero
  checks.push(makeCheck(
    'currentStateRoot is non-zero',
    currentStateRoot !== ZERO_HASH,
    `currentStateRoot = ${currentStateRoot}`
  ));

  // Check 3: each batch was submitted by the expected relayer
  for (const rec of batchRecords) {
    checks.push(makeCheck(
      `batch[${rec.index}] submitted by correct relayer`,
      rec.relayer.toLowerCase() === expectedRelayer,
      `relayer = ${rec.relayer}`
    ));
  }

  // Check 4: each batch has a non-zero batchHash
  for (const rec of batchRecords) {
    checks.push(makeCheck(
      `batch[${rec.index}] has non-zero batchHash`,
      rec.batchHash !== ZERO_HASH,
      `batchHash = ${rec.batchHash}`
    ));
  }

  // Check 5: each batch txCount is between 1 and MAX_TX_COUNT
  for (const rec of batchRecords) {
    checks.push(makeCheck(
      `batch[${rec.index}] txCount in [1, ${MAX_TX_COUNT}]`,
      rec.txCount >= 1 && rec.txCount <= MAX_TX_COUNT,
      `txCount = ${rec.txCount}`
    ));
  }

  // Check 6: state root chain consistency
  for (let i = 1; i < batchRecords.length; i++) {
    const prev = batchRecords[i - 1];
    const curr = batchRecords[i];
    checks.push(makeCheck(
      `batch[${i}].oldStateRoot links to batch[${i - 1}].newStateRoot`,
      curr.oldStateRoot === prev.newStateRoot,
      `batch[${i}].oldStateRoot=${curr.oldStateRoot.slice(0, 18)}…`
    ));
  }

  // ── Tally results ────────────────────────────────────────────────────────
  const passed = checks.filter(c => c.status === 'pass').length;
  const failed = checks.filter(c => c.status === 'fail').length;

  console.log(`\n${'─'.repeat(60)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);

  // ── Write report ─────────────────────────────────────────────────────────
  const output = {
    verifiedAt       : new Date().toISOString(),
    contractAddress  : addresses.ZKRollupPayments,
    expectedRelayer  : addresses.relayer,
    batchCount       : batchCountNum,
    currentStateRoot : currentStateRoot,
    passed,
    failed,
    checks,
    batchRecords,
  };

  mkdirSync(join(ROOT, 'logs'), { recursive: true });
  writeFileSync(join(ROOT, 'logs/verify.json'), JSON.stringify(output, null, 2));
  console.log('✅ Verification report written to logs/verify.json');

  if (failed > 0) {
    console.error(`\n❌ ${failed} check(s) failed`);
    process.exit(1);
  }

  console.log('\n🎉 All checks passed!');
}

main().catch(err => {
  console.error('\n❌ Verify failed:', err.message ?? err);
  process.exit(1);
});
