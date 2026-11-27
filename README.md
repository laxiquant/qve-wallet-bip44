# QVE Wallet BIP44 Evidence

Public, minimal evidence that the QVE light wallet uses **BIP44 coin type `29888`**.

## Derivation path

```
m/44'/29888'/0'/0/i
```

- Purpose: `44'` (BIP44)
- Coin type: `29888` (QVE mainnet)
- Account / change / index: `0'/0/i`

## Source files in this repo

| File | Role |
|------|------|
| [`qve-web/src/lib/bip44.ts`](qve-web/src/lib/bip44.ts) | Web wallet BIP44 derivation (`coinType` → `29888`) |
| [`core/patches/zcash_protocol/src/constants/mainnet.rs`](core/patches/zcash_protocol/src/constants/mainnet.rs) | Protocol/network constants used by the lite stack |
| [`docs/chain-params.md`](docs/chain-params.md) | Chain parameter documentation |

This repository contains **only** these evidence files (plus this README). It does **not** include private keys, seeds, `.env`, node data, or the full private wallet tree.

## SLIP registration

Coin type registration request: [satoshilabs/slips#2089](https://github.com/satoshilabs/slips/pull/2089)
