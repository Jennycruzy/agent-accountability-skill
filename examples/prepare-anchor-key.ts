/**
 * Create or reuse a local devnet fee-payer keypair for the Memo anchor demo.
 *
 * The file is gitignored under .keys/. Fund the printed address with devnet SOL, then run:
 *   SOLANA_KEYPAIR=.keys/agent-accountability-devnet-keypair.json npm run anchor
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname } from "node:path";
import { Keypair } from "@solana/web3.js";

const keypairPath = process.argv[2] ?? ".keys/agent-accountability-devnet-keypair.json";

let keypair: Keypair;
if (existsSync(keypairPath)) {
  const bytes = JSON.parse(await readFile(keypairPath, "utf8")) as number[];
  keypair = Keypair.fromSecretKey(Uint8Array.from(bytes));
  console.log(`Reusing existing devnet keypair: ${keypairPath}`);
} else {
  keypair = Keypair.generate();
  await mkdir(dirname(keypairPath), { recursive: true });
  await writeFile(keypairPath, JSON.stringify(Array.from(keypair.secretKey)) + "\n", { encoding: "utf8", mode: 0o600 });
  console.log(`Created devnet keypair: ${keypairPath}`);
}

console.log(`Fee payer address: ${keypair.publicKey.toBase58()}`);
console.log("");
console.log("Fund this address with devnet SOL, then run:");
console.log(`  SOLANA_KEYPAIR=${keypairPath} npm run anchor`);
