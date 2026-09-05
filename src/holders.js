const https = require("https");

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

const ETHERSCAN_V2_BASE = "https://api.etherscan.io/v2/api";
const CHAIN_IDS = { bsc: 56, ethereum: 1, arbitrum: 42161 };

async function analyzeHolders(tokenAddress, chain = "bsc") {
  try {
    const apiKey = process.env.ETHERSCAN_API_KEY || process.env.BSCSCAN_API_KEY || "";
    if (!apiKey) {
      return {
        score: 0,
        risks: [],
        warnings: ["Add ETHERSCAN_API_KEY to .env for holder analysis"],
        data: {
          top10Percent: "N/A",
          ownerPercent: "N/A",
          holderCount: "N/A"
        }
      };
    }

    const chainId = CHAIN_IDS[chain] || CHAIN_IDS.bsc;
    const url = `${ETHERSCAN_V2_BASE}?chainid=${chainId}&module=token&action=tokenholderlist&contractaddress=${tokenAddress}&page=1&offset=10&apikey=${apiKey}`;
    const data = await fetchJson(url);

    if (!data.result || !Array.isArray(data.result)) {
      console.error("Holder analysis raw response:", JSON.stringify(data));
      throw new Error("Invalid response");
    }

    const holders = data.result;
    const totalUrl = `${ETHERSCAN_V2_BASE}?chainid=${chainId}&module=stats&action=tokensupply&contractaddress=${tokenAddress}&apikey=${apiKey}`;
    const totalData = await fetchJson(totalUrl);
    const totalSupply = BigInt(totalData.result || "1");

    let top10Amount = 0n;
    for (const h of holders.slice(0, 10)) {
      top10Amount += BigInt(h.TokenHolderQuantity || "0");
    }
    const top10Percent = totalSupply > 0n
      ? Number((top10Amount * 10000n) / totalSupply) / 100
      : 0;

    const result = {
      score: 0,
      risks: [],
      warnings: [],
      data: {
        top10Percent: top10Percent.toFixed(2),
        ownerPercent: holders[0]
          ? (Number((BigInt(holders[0].TokenHolderQuantity) * 10000n) / totalSupply) / 100).toFixed(2)
          : "0",
        holderCount: holders.length
      }
    };

    if (top10Percent > 80) {
      result.score += 30;
      result.risks.push(`Top 10 holders control ${top10Percent.toFixed(1)}% of supply`);
    } else if (top10Percent > 50) {
      result.score += 15;
      result.warnings.push(`Top 10 holders control ${top10Percent.toFixed(1)}% of supply`);
    }

    return result;
  } catch (error) {
    console.error("Holder analysis error:", error.message);
    return {
      score: 0,
      risks: [],
      warnings: ["Holder analysis unavailable"],
      data: {
        top10Percent: "N/A",
        ownerPercent: "N/A",
        holderCount: "N/A"
      }
    };
  }
}

module.exports = { analyzeHolders };
