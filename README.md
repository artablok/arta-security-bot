# Arta Security Bot

![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E%3D18-green)
![Chain](https://img.shields.io/badge/chains-BSC%20%7C%20ETH%20%7C%20Arbitrum-yellow)

Telegram bot for scanning BEP-20/ERC-20 tokens for scam risk signals — ownership, mintability, liquidity locks, and holder concentration — via on-chain checks and GoPlus Security cross-verification.

Part of the [Arta Security Lab](https://artablockchain.in) ecosystem.

## What it checks

- **Ownership** — renounced or not, owner address
- **Liquidity** — PancakeSwap WBNB pair, reserve depth, LP burned/locked (Unicrypt, PinkLock)
- **Holders** — holder count, top-10 concentration
- **Honeypot signals** — mint/blacklist/pause/tax-control functions in bytecode
- **GoPlus cross-check** — honeypot, buy/sell tax, proxy, source verification

Scores are calibrated for established assets — a token with a large, real holder base and deep liquidity isn't scored the same as a two-day-old contract with identical technical flags.

## Setup

\`\`\`bash
npm install
cp .env.example .env   # fill in your keys
\`\`\`

Required environment variables:

| Variable | Purpose |
|---|---|
| \`ETHERSCAN_API_KEY\` | Holder data via Etherscan V2 multichain API (Ethereum/BSC/Arbitrum) |
| \`TELEGRAM_BOT_TOKEN\` | Telegram bot token |

## Run

\`\`\`bash
node src/bot.js
\`\`\`

## License

MIT
