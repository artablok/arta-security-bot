# Published implementation scope

**Repository:** `artablok/arta-security-bot`  
**Branch inspected:** `main`  
**Review date:** 5 December 2026

This note describes only the files present in the inspected public source tree. It is not a specification of every feature in the hosted Telegram service.

## Modules observed

| Path | Observed behavior | Configured scope |
|---|---|---|
| `src/goplus.js` | Fetches GoPlus token-security data and maps returned flags into risk and warning signals | BNB Smart Chain, chain ID 56 |
| `src/holders.js` | Queries Etherscan V2 for a holder sample and token supply, then calculates a top-holder share | BSC 56, Ethereum 1, Arbitrum 42161 |
| `src/liquidity.js` | Reads PancakeSwap WBNB pair reserves, total LP supply and balances at a fixed set of burn/locker addresses | BNB Smart Chain |
| `src/riskEngine.js` | Aggregates holder, liquidity, ownership, honeypot and GoPlus results | Imports additional modules |

## Missing pieces in the inspected public tree

The inspected `src/` directory does not include the following imports referenced by `riskEngine.js`:

- `web3.js`
- `tokenInfo.js`
- `ownership.js`
- `honeypot.js`

The repository root also does not include a published package manifest or Telegram bot entry point. Consequently, this repository cannot currently be installed and run as a complete bot using only its public contents.

## Interpretation boundaries

- A multi-chain setting in the holder adapter does not make the GoPlus or liquidity adapter multi-chain.
- The liquidity adapter checks a specific PancakeSwap WBNB pair and a fixed address list. It does not establish that all liquidity is locked or independently verified.
- A failed or unavailable provider response must not be interpreted as a clean security result.
- The score thresholds and established-asset adjustment in `riskEngine.js` are implementation details of this module; they should not be assumed to describe every hosted-service configuration.
- The public repository has no license file. Do not infer open-source redistribution or commercial-use rights.

## Secrets and operations

The holder module reads an Etherscan API key from environment variables. Provider keys and Telegram bot tokens must remain in a server-side secret manager and must never be committed, logged or included in issue attachments.

## Next publication requirements

Before describing this repository as self-hostable, publish and review:

1. The actual Telegram bot entry point and package manifest.
2. All runtime modules imported by the published entry point and analysis engine.
3. A documented, tested configuration schema with secrets supplied only through environment or secret storage.
4. Reproducible installation and deployment steps.
5. Tests for provider failure, malformed responses, unsupported chains and unavailable evidence.
6. A license approved by the rights holder.

Until those items are complete, describe this as selected source modules for a hosted service.
