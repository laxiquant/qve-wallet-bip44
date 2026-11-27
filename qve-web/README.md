# QVE Web Wallet — BIP44 evidence excerpt

This directory holds a **public excerpt** of the QVE browser light wallet BIP44 helper.

## BIP44 coin type

| Network | Coin type | Path |
|---------|-----------|------|
| mainnet | `29888` | `m/44'/29888'/0'/0/i` |
| testnet / regtest | `1` | `m/44'/1'/0'/0/i` |

Implementation: [`src/lib/bip44.ts`](src/lib/bip44.ts) (`coinType()` returns `29888` on mainnet).

## Scope of this public repo

- Evidence only: BIP44 coin type / derivation path used by the web wallet.
- Does **not** include seeds, mnemonics, private keys, `.env`, node credentials, deploy hosts, or the full private wallet tree.
- Seed material stays on-device in the real product (local BIP-39 / keystore); it is never published here.

See the repository root [README](../README.md) and [docs/chain-params.md](../docs/chain-params.md).

SLIP-0044 registration: [satoshilabs/slips#2089](https://github.com/satoshilabs/slips/pull/2089)
