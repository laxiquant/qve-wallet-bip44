# QVE Chain Parameters (for the light wallet)

Extracted from `Qcash/Qve/src/chainparams.cpp` and `Qcash/Qve/src/amount.h`.
These are the values the wallet core and lightwalletd must use to correctly
derive addresses, validate, and build transactions.

## Networks

| Param | mainnet | testnet | regtest |
|-------|---------|---------|---------|
| networkID | `main` | `test` | `regtest` |
| bip44CoinType | 29888 | 1 | 1 |
| P2P default port | 29233 | 18233 | 18344 |
| RPC port (deploy convention) | 8232 | 18232 | - |

## Base58 prefixes

| Key | mainnet | testnet | regtest |
|-----|---------|---------|---------|
| PUBKEY_ADDRESS (transparent) | `{0x2A}` | `{0x2A}` | `{0x1D,0x25}` |
| SCRIPT_ADDRESS | `{0x7D}` | `{0x7D}` | `{0x1C,0xBA}` |
| SECRET_KEY | `{0xA8}` | `{0xA8}` | `{0xEF}` |
| EXT_PUBLIC_KEY | `04 88 B2 1E` | `04 35 87 CF` | `04 35 87 CF` |
| EXT_SECRET_KEY | `04 88 AD E4` | `04 35 83 94` | `04 35 83 94` |
| ZCPAYMENT_ADDRESS | `{0x16,0x9A}` | `{0x16,0xB6}` | `{0x16,0xB6}` |
| ZCVIEWING_KEY | `{0xA8,0xAB,0xD3}` | `{0xA8,0xAC,0x0C}` | `{0xA8,0xAC,0x0C}` |
| ZCSPENDING_KEY | `{0xAB,0x36}` | `{0xAC,0x08}` | `{0xAC,0x08}` |

Transparent addresses render with leading `J` (P2PKH) / `H` (P2SH) on mainnet
and testnet (prefix `0x2A` / `0x7D`).

## Bech32 / bech32m HRPs

| HRP key | mainnet | testnet | regtest |
|---------|---------|---------|---------|
| SAPLING_PAYMENT_ADDRESS | `qvs` (`qvs1…`) | `qvstest` (`qvstest1…`) | `qvsregtest` (`qvsregtest1…`) |
| SAPLING_FULL_VIEWING_KEY | `qviews` | `qviewtest` | `qviewregtest` |
| SAPLING_INCOMING_VIEWING_KEY | `qivks` | `qivktest` | `qivkregtest` |
| SAPLING_EXTENDED_SPEND_KEY | `secret-extended-key-qve` | `secret-extended-key-test` | `secret-extended-key-regtest` |
| SAPLING_EXTENDED_FVK | `qxviews` | `qxviewtest` | `qxviewregtest` |
| TEX_ADDRESS (bech32m) | `qtex` (`qtex1…`) | `textest` | `texregtest` |
| UNIFIED_ADDRESS (bech32m) | `uqve` (`uqve1…`) | `uqvetest` (`uqvetest1…`) | `uqveregtest` (`uqveregtest1…`) |
| UNIFIED_FVK (bech32m) | `uqview` | `uviewtest` | `uviewregtest` |
| UNIFIED_IVK (bech32m) | `uqivk` | `uivktest` | `uivkregtest` |

Address encoding only (note bytes unchanged). Retired Zcash-style `zs` /
`ztestsapling` / `u` / `utest` strings do not decode after this release.

## Network upgrades (activation heights)

Testnet/mainnet activate all upgrades very early (height 1 / always-active),
since QVE launched with a modern feature set:

| Upgrade | Protocol ver (mainnet) | Activation |
|---------|------------------------|------------|
| OVERWINTER | - | 1 |
| SAPLING | 170007 | 1 |
| BLOSSOM | - | 1 |
| HEARTWOOD | - | 1 |
| CANOPY | 170013 | 1 |
| NU5 (Orchard) | 170100 | 1 |
| NU6 | 170120 | 1 |
| NU6_1 | 170140 | 1 |

Consensus branch ids must be read from the node (`getblockchaininfo` ->
`consensus.chaintip`) or `GetLightdInfo` rather than hardcoded, because the
wallet builds transactions for the current branch.

## Monetary

| Param | Value |
|-------|-------|
| COIN | 100,000,000 zatoshi |
| Currency unit (mainnet) | QVE |
| Currency unit (testnet) | TQVE |

## Fee rule (QVE Fee v2 — ZIP-317 conventional + optional tip)

From `Qcash/Qve/src/zip317.h` / `amount.h`:

```text
MARGINAL_FEE = 5000 zat
GRACE_ACTIONS = 2
BASE = MARGINAL_FEE × max(logical_actions, GRACE_ACTIONS)   # min 0.0001 QVE
paid_fee >= BASE
TIP = paid_fee - BASE   # default tip = 0; TIP → miner; BASE burned (Phase 1)
```

Do **not** use Fee v1 amount-percentage or fixed 0.01 QVE. Light wallets should set
fee to the conventional BASE (see node `GetConventionalFee` / ZIP-317).

See [docs/fee-v2.md](../docs/fee-v2.md).

## PoW / timing

- Pre/Post-Blossom PoW target spacing inherited from Zcash constants.
- PoW averaging window: 17 blocks.
- Difficulty retargeting enabled (mainnet/testnet).

## Sources

- `Qcash/Qve/src/chainparams.cpp`
- `Qcash/Qve/src/amount.h`
- `Qcash/Qve/src/consensus/params.{h,cpp}`
- `Qcash/Qvewallet/QVE_CONNECTION_CONFIG.md`
