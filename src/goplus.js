const https = require("https");
const GOPLUS_CHAIN_ID = "56";

const DEAD_ADDRESSES_LOWER = [
  "0x000000000000000000000000000000000000dead",
  "0x0000000000000000000000000000000000000000"
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { Accept: "application/json" } }, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

function computeTop10FromHolders(holders) {
  if (!Array.isArray(holders) || holders.length === 0) return null;
  const real = holders.filter(
    h => !DEAD_ADDRESSES_LOWER.includes(String(h.address || "").toLowerCase())
  );
  const top10 = real.slice(0, 10);
  const sum = top10.reduce((acc, h) => acc + parseFloat(h.percent || "0"), 0);
  return (sum * 100).toFixed(2);
}

async function checkGoPlus(tokenAddress) {
  const risks = [];
  const warnings = [];
  let score = 0;
  try {
    const addr = tokenAddress.toLowerCase();
    const url = `https://api.gopluslabs.io/api/v1/token_security/${GOPLUS_CHAIN_ID}?contract_addresses=${addr}`;
    const data = await fetchJson(url);
    const info = data && data.result ? data.result[addr] : null;

    if (!info) {
      return {
        available: false,
        score: 0,
        risks: [],
        warnings: ["GoPlus: no data available for this token"],
        data: { available: false }
      };
    }

    if (info.is_honeypot === "1") {
      score += 40;
      risks.push("GoPlus flags this token as a HONEYPOT");
    }
    if (info.is_blacklisted === "1") {
      score += 15;
      risks.push("GoPlus: blacklist function detected");
    }
    if (info.hidden_owner === "1") {
      score += 15;
      risks.push("GoPlus: hidden owner detected");
    }
    if (info.selfdestruct === "1") {
      score += 10;
      risks.push("GoPlus: contract can self-destruct");
    }
    if (info.cannot_sell_all === "1") {
      score += 20;
      risks.push("GoPlus: cannot sell all tokens");
    }
    if (info.is_mintable === "1") {
      score += 5;
      warnings.push("GoPlus: token is mintable");
    }
    if (info.is_proxy === "1") {
      score += 5;
      warnings.push("GoPlus: contract is a proxy (upgradeable)");
    }
    if (info.transfer_pausable === "1") {
      score += 5;
      warnings.push("GoPlus: transfers can be paused");
    }
    if (info.is_open_source === "0") {
      score += 10;
      warnings.push("GoPlus: contract source not verified");
    }

    const buyTax = parseFloat(info.buy_tax || "0") * 100;
    const sellTax = parseFloat(info.sell_tax || "0") * 100;
    if (buyTax > 10) {
      score += 5;
      warnings.push(`GoPlus: high buy tax (${buyTax.toFixed(1)}%)`);
    }
    if (sellTax > 10) {
      score += 5;
      warnings.push(`GoPlus: high sell tax (${sellTax.toFixed(1)}%)`);
    }

    let top10Rate = info.top10_holder_rate
      ? (parseFloat(info.top10_holder_rate) * 100).toFixed(2)
      : null;
    if (top10Rate === null) {
      top10Rate = computeTop10FromHolders(info.holders) || "N/A";
    }

    return {
      available: true,
      score,
      risks,
      warnings,
      data: {
        available: true,
        holderCount: info.holder_count || "N/A",
        lpHolderCount: info.lp_holder_count || "N/A",
        top10HolderRate: top10Rate,
        buyTax: buyTax.toFixed(2),
        sellTax: sellTax.toFixed(2),
        isOpenSource: info.is_open_source === "1",
        isHoneypot: info.is_honeypot === "1"
      }
    };
  } catch (error) {
    console.error("GoPlus check error:", error.message);
    return {
      available: false,
      score: 0,
      risks: [],
      warnings: ["GoPlus: check failed"],
      data: { available: false }
    };
  }
}

module.exports = { checkGoPlus };
