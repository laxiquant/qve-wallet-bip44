/**
 * QVE transparent BIP44 derivation (m/44'/coin'/0'/0/0).
 * Must match CLI `derive-address` t-addr (base58 version 0x2A).
 * Coin types: testnet/regtest = 1, mainnet = 29888 (QVE provisional).
 * Golden (abandon…about / testnet): HzVwm4KRuasfgQF58GjWqZz7TqFHNbHQeT
 */
import { HDKey } from "@scure/bip32";
import { mnemonicToSeedSync, validateMnemonic } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english";
import { sha256 } from "@noble/hashes/sha256";
import { ripemd160 } from "@noble/hashes/ripemd160";
import { getPublicKey } from "@noble/secp256k1";
import type { Network } from "../ipc/contract";

const QVE_PUBKEY_PREFIX = 0x2a;
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function coinType(network: Network): number {
  return network === "mainnet" ? 29888 : 1;
}

export function isBip39Phrase(phrase: string): boolean {
  const n = phrase.trim().split(/\s+/).filter(Boolean).length;
  if (n !== 12 && n !== 15 && n !== 18 && n !== 21 && n !== 24) return false;
  try {
    return validateMnemonic(phrase.trim(), wordlist);
  } catch {
    return false;
  }
}

function hash160(data: Uint8Array): Uint8Array {
  return ripemd160(sha256(data));
}

function base58Check(payload: Uint8Array): string {
  const checksum = sha256(sha256(payload)).slice(0, 4);
  const raw = new Uint8Array(payload.length + 4);
  raw.set(payload, 0);
  raw.set(checksum, payload.length);
  let zeros = 0;
  while (zeros < raw.length && raw[zeros] === 0) zeros += 1;
  let x = BigInt("0x" + [...raw].map((b) => b.toString(16).padStart(2, "0")).join(""));
  let out = "";
  while (x > 0n) {
    const mod = Number(x % 58n);
    x /= 58n;
    out = B58[mod] + out;
  }
  return "1".repeat(zeros) + out;
}

export function encodeQveP2pkh(pubkeyHash20: Uint8Array): string {
  if (pubkeyHash20.length !== 20) throw new Error("expected 20-byte hash");
  const payload = new Uint8Array(21);
  payload[0] = QVE_PUBKEY_PREFIX;
  payload.set(pubkeyHash20, 1);
  return base58Check(payload);
}

export function deriveTransparentAddress(network: Network, mnemonic: string, index = 0): string {
  const phrase = mnemonic.trim();
  if (!isBip39Phrase(phrase)) throw new Error("invalid BIP-39 mnemonic");
  const seed = mnemonicToSeedSync(phrase, "");
  const hd = HDKey.fromMasterSeed(seed);
  const path = `m/44'/${coinType(network)}'/0'/0/${index}`;
  const child = hd.derive(path);
  if (!child.privateKey) throw new Error("derive failed");
  const pub = getPublicKey(child.privateKey, true);
  return encodeQveP2pkh(hash160(pub));
}

export function deriveTransparentSecretHex(network: Network, mnemonic: string, index = 0): string {
  const phrase = mnemonic.trim();
  if (!isBip39Phrase(phrase)) throw new Error("invalid BIP-39 mnemonic");
  const seed = mnemonicToSeedSync(phrase, "");
  const child = HDKey.fromMasterSeed(seed).derive(`m/44'/${coinType(network)}'/0'/0/${index}`);
  if (!child.privateKey) throw new Error("derive failed");
  return [...child.privateKey].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function decodeBase58Check(s: string): Uint8Array {
  let x = 0n;
  for (const ch of s) {
    const i = B58.indexOf(ch);
    if (i < 0) throw new Error("invalid base58");
    x = x * 58n + BigInt(i);
  }
  let hex = x.toString(16);
  if (hex.length % 2) hex = "0" + hex;
  const body = Uint8Array.from((hex.match(/.{2}/g) || []).map((b) => parseInt(b, 16)));
  let zeros = 0;
  for (const ch of s) {
    if (ch === "1") zeros += 1;
    else break;
  }
  const raw = new Uint8Array(zeros + body.length);
  raw.set(body, zeros);
  if (raw.length < 5) throw new Error("base58 too short");
  const payload = raw.slice(0, raw.length - 4);
  const checksum = raw.slice(raw.length - 4);
  const expect = sha256(sha256(payload)).slice(0, 4);
  if (expect.some((b, i) => b !== checksum[i])) throw new Error("bad checksum");
  return payload;
}

/** QVE P2PKH scriptPubKey hex from a transparent address (version 0x2A). */
export function qveP2pkhScriptHex(address: string): string {
  const payload = decodeBase58Check(address.trim());
  if (payload.length !== 21 || payload[0] !== QVE_PUBKEY_PREFIX) {
    throw new Error("not a QVE transparent P2PKH address");
  }
  const h = [...payload.slice(1)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `76a914${h}88ac`;
}

export function isQveTransparentAddress(address: string): boolean {
  try {
    qveP2pkhScriptHex(address);
    return true;
  } catch {
    return false;
  }
}

/** Unified Address: testnet `uqvetest1…`, regtest `uqveregtest1…`, mainnet `uqve1…`. */
export function isUnifiedAddress(address: string): boolean {
  const s = address.trim().toLowerCase();
  if (s.startsWith("uqvetest1") || s.startsWith("uqveregtest1")) return true;
  return s.startsWith("uqve1");
}
