# QVE Web Wallet (v2 MVP)

浏览器轻钱包：**seed 只留在本机**（WASM BIP-39 + IndexedDB keystore），不走 Gateway `/v1/wallet/send`。
透明地址本地 BIP44；Sapling / Unified（Orchard+Sapling）由默认 WASM 派生；compact scan / trial-decrypt / UTXO 经 qve-web-proxy → lightwalletd（只读）。
透明花费：浏览器内 ZIP-244 签名，或导出 H1 air-gap 包后粘贴 hex 广播。Orchard shielding：`wrap_shielding_v5` 产出 NU5 v5 `raw_tx_hex`（halo2 + ZIP-244）；mempool 仍需 funded 透明 UTXO，本仓库不编造 txid。

Red-line review: this change does not modify qveild consensus, transaction format, wallet RPC semantics, P2P behavior, mining rules, or force application-layer state into core.

## 本会话交付范围

| 能力 | 状态 |
|------|------|
| BIP-39 生成 / 恢复 | 本地 WASM 或 `@scure/bip39` 回退 |
| 透明地址派生 | 本地 BIP44 `m/44'/1'/0'/0/0`（testnet）/ `29888'`（mainnet），与 CLI 对齐 |
| Sapling 派生 | WASM ZIP-32 `derive_sapling` / `derive_addresses.sapling`（**不**编 `zcash_keys`） |
| UA / Orchard 派生 | 默认 WASM `derive_ua` / `derive_addresses.unified`（Orchard+Sapling；t-addr 仍 BIP44 JS） |
| Fee v2 quote | WASM `quote_fee` / `quote_fee_to` |
| Keystore 密封 | WASM argon2id + XChaCha20-Poly1305 → IndexedDB |
| Compact scan | `POST /v1/compact-scan`（块摘要） |
| Sapling trial-decrypt | WASM `trial_decrypt_sapling` + proxy `POST /v1/compact-notes` |
| Orchard trial-decrypt | WASM `trial_decrypt_orchard` + compact-notes `orchard[]` |
| Orchard halo2 proving | WASM `prove_orchard_output`（padded output bundle；调试用） |
| Orchard NU5 v5 wrap | WASM / CLI `wrap_shielding_v5`（透明输入 + orchard output → v5 hex）。`broadcastable_v5: true` 表示结构完整可送 `sendrawtransaction`；**不**表示已上链。dummy UTXO 测试不能当 txid。 |
| 透明余额 | `POST /v1/address-utxos` |
| 浏览器 ZIP-244 透明签名 | WASM `sign_transparent_v5` → `POST /v1/local-send` `{raw_tx_hex}` |
| H1 air-gap | 导出 bundle + 粘贴已签名 hex |
| 公网 lwd / 上架 | 见 lwd / iOS 文档；本 README 不声称已上架 |

默认 WASM 约 3.3 MB（含 orchard/circuit，无 rayon multicore）。Sapling Groth16 参数 ~50 MB **未**打进 wasm。

## 构建

```bash
# 1) WASM core（fee / keystore / sapling / UA / orchard prove / ZIP-244）
cd Qcash/qve-wallet-lite/core
bash scripts/build-wasm.sh

# 2) 前端
cd ../qve-web
npm ci
npm run build          # tsc && vite build
npm run typecheck
```

开发：

```bash
cd Qcash/qve-wallet-lite/qve-web
npm ci
npm run dev            # http://127.0.0.1:5173
# Vite 把 /lightd-info /health /v1 反代到 https://45.76.205.89（不必再开 9443/8443 proxy）
```

最短路径：浏览器打开 **`https://45.76.205.89/wallet/`**（IP `/` 是区块浏览器，不是钱包），设置页「检测 proxy」，期望 `chain_name=test`。

生产 Web 静态站在 `/opt/qve/qve-web/dist`，由 nginx `web.qveil.local` 以及 **`/wallet/`**（default_server）提供。同源 `/lightd-info` → JSON proxy → loopback lwd。gRPC 客户端默认 `https://45.76.205.89:443`，证书钉扎 `server/certs/qve-testnet-ca.pem` + `--server-name qve-testnet`（自签，**不是**公开 CA）。不要默认 `LWD_INSECURE=1`。不要把 18232/9067 打公网。

开发 loopback / SSH 隧道（lwd 现为 `127.0.0.1:9067` **明文**）：

```bash
# 测试网节点仍在 vultr-qve；RPC/lwd 仅 loopback；公网不要 18232/9067
ssh -N -L 9067:127.0.0.1:9067 -L 8443:127.0.0.1:8443 user@45.76.205.89

cd Qcash/qve-wallet-lite
CORE_CLI=./core/target/release/qve-wallet-core-cli \
  LWD_ENDPOINT=http://127.0.0.1:9067 \
  LWD_PLAINTEXT=1 \
  PORT=8443 BIND=127.0.0.1 CORS_ORIGIN=http://127.0.0.1:5173 \
  node server/proxy.mjs
```

设置页把 Proxy Endpoint 设为 `http://127.0.0.1:8443`。或直接用公网：`LWD_ENDPOINT=https://45.76.205.89:443` + 钉扎 PEM。

## 离线冒烟（不连 VPS）

```bash
cd Qcash/qve-wallet-lite
bash qve-web/scripts/smoke-local.sh
```

## 安全约束

- 禁止服务端托管 seed。`ALLOW_LOCAL_SEND_MNEMONIC=1` 仅 loopback 运维，Web UI 默认不发送助记词。
- Gateway 热签为 deprecated 高级选项。
- chain assert：钱包网络必须与 `GetLightdInfo.chain_name` 一致。
- ZIP-244 浏览器签名仅透明 P2PKH；Orchard proving 在 WASM 内产出 halo2 证明，完整 v5 封装仍待 ZIP-244 orchard digest。Sapling Groth16 仍走桌面 lite。
