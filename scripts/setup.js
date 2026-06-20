// scripts/setup.js
// Reads payment_intents.json, derives the unique set of sender addresses,
// and deposits 1 ETH into ZKRollupPayments from each user's account.
// Writes a summary report to logs/setup.json.

import 'dotenv/config';
import { ethers } from 'ethers';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { getProvider, getContract, ROOT } from './utils/chain.js';

const DEPOSIT_AMOUNT_ETH = '1'; // 1 ETH per user

// ─── helpers ──────────────────────────────────────────────────────────────────

/**
 * Build a map of checksummed address → Wallet for every user private key
 * found in the environment (USER_A_PRIVATE_KEY, USER_B_PRIVATE_KEY, …).
 *
 * @param {ethers.Provider} provider
 * @returns {Record<string, ethers.Wallet>} address (lowercase) → Wallet
 */
function buildUserWallets(provider) {
  const keys = [
    process.env.USER_A_PRIVATE_KEY,
    process.env.USER_B_PRIVATE_KEY,
  ].filter(Boolean);

  if (keys.length === 0) throw new Error('No USER_*_PRIVATE_KEY env vars set');

  return Object.fromEntries(
    keys.map(pk => {
      const wallet = new ethers.Wallet(pk, provider);
      return [wallet.address.toLowerCase(), wallet];
    })
  );
}

/**
 * Extract the unique fromAddress values from the intents list.
 * @param {{ fromAddress: string }[]} intents
 * @returns {string[]} Unique lowercase addresses
 */
function uniqueSenders(intents) {
  return [...new Set(intents.map(i => i.fromAddress.toLowerCase()))];
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('━'.repeat(60));
  console.log('  ZK Payment Relayer — User Setup Script');
  console.log('━'.repeat(60));

  const provider    = getProvider();
  const userWallets = buildUserWallets(provider);

  // Load intents
  const intentsPath = join(ROOT, 'intents/payment_intents.json');
  const { intents } = JSON.parse(readFileSync(intentsPath, 'utf8'));
  console.log(`\nLoaded ${intents.length} payment intents`);

  const senders = uniqueSenders(intents);
  console.log(`Unique sender addresses: ${senders.length}`);
  senders.forEach((s, i) => console.log(`  [${i + 1}] ${s}`));

  const depositAmount = ethers.parseEther(DEPOSIT_AMOUNT_ETH);
  const depositLog    = [];

  for (const senderAddr of senders) {
    const wallet = userWallets[senderAddr];
    if (!wallet) {
      throw new Error(
        `No private key found for sender ${senderAddr}.\n` +
        `Add a USER_*_PRIVATE_KEY to your .env file.`
      );
    }

    // Connect contract with this user's signer
    const rollup = getContract('ZKRollupPayments', wallet);

    const balanceBefore = await rollup.getBalance(wallet.address);
    console.log(`\nDepositing ${DEPOSIT_AMOUNT_ETH} ETH for ${wallet.address}…`);
    console.log(`  Balance before: ${ethers.formatEther(balanceBefore)} ETH`);

    const tx      = await rollup.deposit({ value: depositAmount });
    const receipt = await tx.wait();

    const balanceAfter = await rollup.getBalance(wallet.address);
    console.log(`  ✔ txHash=${receipt.hash}  block=${receipt.blockNumber}`);
    console.log(`  Balance after : ${ethers.formatEther(balanceAfter)} ETH`);

    depositLog.push({
      user        : wallet.address,
      amountEth   : DEPOSIT_AMOUNT_ETH,
      balanceBefore: ethers.formatEther(balanceBefore),
      balanceAfter : ethers.formatEther(balanceAfter),
      txHash      : receipt.hash,
      blockNumber : receipt.blockNumber,
    });
  }

  // Write log
  const output = {
    completedAt     : new Date().toISOString(),
    depositAmountEth: DEPOSIT_AMOUNT_ETH,
    deposits        : depositLog,
  };

  mkdirSync(join(ROOT, 'logs'), { recursive: true });
  writeFileSync(join(ROOT, 'logs/setup.json'), JSON.stringify(output, null, 2));
  console.log('\n' + '─'.repeat(60));
  console.log('✅ Setup complete. Written to logs/setup.json');
  console.log(JSON.stringify(output, null, 2));
}

main().catch(err => {
  console.error('\n❌ Setup failed:', err.message ?? err);
  process.exit(1);
});
