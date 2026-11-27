# Arta Security Bot

![Chains](https://img.shields.io/badge/chains-BSC%20%7C%20ETH%20%7C%20Arbitrum-yellow)

Telegram bot for scanning BEP-20/ERC-20 tokens for scam risk signals — ownership, mintability,
liquidity locks, and holder concentration — via on-chain checks and GoPlus Security
cross-verification. Part of [Arta Security Lab](https://artablockchain.in).

**Telegram:** [@ArtaSecurityScannerBot](https://t.me/ArtaSecurityScannerBot)

## What it checks

- **Ownership** — renounced or not, owner address
- **Liquidity** — PancakeSwap WBNB pair, reserve depth, LP burned/locked (Unicrypt, PinkLock)
- **Holders** — holder count, top-10 concentration
- **Honeypot signals** — mint/blacklist/pause/tax-control functions in bytecode
- **GoPlus cross-check** — honeypot, buy/sell tax, proxy, source verification

Scores are calibrated for established assets — a token with a large, real holder base and deep
liquidity isn't scored the same as a two-day-old contract with identical technical flags.

## Repository structure

| File | Responsibility |
|---|---|
| `src/goplus.js` | GoPlus Security API cross-verification |
| `src/holders.js` | Holder count and concentration (Etherscan V2 multichain API) |
| `src/liquidity.js` | LP pair state, burned/locked liquidity |
| `src/riskEngine.js` | Aggregate risk scoring |

## Self-hosting status

The bot is currently operated as a hosted service by ArtaBlockchain Team. This repository does
not yet contain everything needed for self-hosting — the package manifest and the bot entry
point are not published yet. Self-hosting instructions will be added as the packaging work
completes; track progress in the repository issues.

## License

This repository is currently published without a license file; usage terms will be clarified
by the team.
