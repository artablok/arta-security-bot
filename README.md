# Arta Security Bot

![Chains](https://img.shields.io/badge/chains-BSC%20%7C%20ETH%20%7C%20Arbitrum-yellow)

Telegram-facing blockchain token-risk service operated by **Arta Blockchain**.

**Telegram:** [@ArtaSecurityScannerBot](https://t.me/ArtaSecurityScannerBot)  
**Product documentation:** [Published implementation scope](https://github.com/artablok/arta-docs/blob/main/products/arta-security-bot.md)  
**Threat intelligence feeds:** [crypto-security-research](https://github.com/artablok/crypto-security-research)

## Analysis areas represented in the published source

- **Ownership and contract controls** — ownership and privileged-function signals.
- **Liquidity** — PancakeSwap WBNB pair reserves and selected LP burn/locker observations.
- **Holders** — sampled holder distribution and top-holder concentration.
- **Honeypot indicators** — contract behavior and token-control signals.
- **GoPlus cross-check** — external token-security indicators such as honeypot, tax, proxy and source-verification flags.

Risk outputs are screening signals. They are not proof of fraud, a guarantee of safety, financial advice or a substitute for an independent audit.

## Published source modules

| File | Responsibility |
|---|---|
| `src/goplus.js` | GoPlus token-security cross-check; currently configured for BNB Smart Chain (chain ID 56) |
| `src/holders.js` | Etherscan V2 holder sampling; configured for BSC, Ethereum and Arbitrum |
| `src/liquidity.js` | PancakeSwap WBNB pair and selected LP-address observations |
| `src/riskEngine.js` | Aggregates the analysis-module results |

See [docs/IMPLEMENTATION_SCOPE.md](./docs/IMPLEMENTATION_SCOPE.md) for the inspected source boundaries and missing runtime components.

## Deployment and self-hosting

This repository publishes selected analysis modules and is **not currently a complete self-hosting distribution**. The Telegram bot entry point, complete package manifest and all runtime dependencies are not published here. The hosted service may include components that are not represented in this repository.

No production Telegram token or provider credential belongs in this repository. Use server-side secret storage for deployment credentials.

## License

No license file is currently published in this repository. All rights remain with their respective owners; no redistribution or commercial-use permission is implied.
