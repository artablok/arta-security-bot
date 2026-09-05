const { analyzeHolders } = require("./holders");
const { analyzeLiquidity } = require("./liquidity");
const { getTokenInfo } = require("./tokenInfo");
const { analyzeOwnership } = require("./ownership");
const { analyzeHoneypot } = require("./honeypot");
const { checkGoPlus } = require("./goplus");

const ESTABLISHED_HOLDER_THRESHOLD = 10000;
const ESTABLISHED_WBNB_THRESHOLD = 100;
const ESTABLISHED_SCORE_MULTIPLIER = 0.5;

async function calculateRisk(tokenAddress) {
  const tokenInfo = await getTokenInfo(tokenAddress);
  const holderScan = await analyzeHolders(tokenAddress);
  const liquidityScan = await analyzeLiquidity(tokenAddress);
  const ownershipScan = await analyzeOwnership(tokenAddress);
  const honeypotScan = await analyzeHoneypot(tokenAddress);
  const goplusScan = await checkGoPlus(tokenAddress);

  let finalScore =
    holderScan.score +
    liquidityScan.score +
    ownershipScan.score +
    honeypotScan.score +
    goplusScan.score;

  const holderScanCount = Number(holderScan.data.holderCount);
  const goplusHolderCount = Number(goplusScan.data.holderCount);
  const holderCount = Number.isFinite(holderScanCount) && holderScanCount > 0
    ? holderScanCount
    : (Number.isFinite(goplusHolderCount) ? goplusHolderCount : 0);

  const wbnbReserve = Number(liquidityScan.data.reserveWBNB) || 0;

  const isEstablished =
    holderCount > ESTABLISHED_HOLDER_THRESHOLD &&
    wbnbReserve > ESTABLISHED_WBNB_THRESHOLD;

  if (isEstablished) {
    finalScore = Math.round(finalScore * ESTABLISHED_SCORE_MULTIPLIER);
  }

  const risks = [
    ...holderScan.risks,
    ...liquidityScan.risks,
    ...ownershipScan.risks,
    ...honeypotScan.risks,
    ...goplusScan.risks
  ];
  const warnings = [
    ...holderScan.warnings,
    ...liquidityScan.warnings,
    ...ownershipScan.warnings,
    ...honeypotScan.warnings,
    ...goplusScan.warnings
  ];

  if (isEstablished) {
    warnings.push(
      `Score adjusted for established asset (${holderCount.toLocaleString()} holders, ${wbnbReserve.toFixed(1)} WBNB liquidity) — technical flags above still apply`
    );
  }

  const cappedScore = Math.min(finalScore, 100);

  let riskLevel = "LOW";
  if (cappedScore >= 70) riskLevel = "HIGH";
  else if (cappedScore >= 35) riskLevel = "MEDIUM";

  return {
    token: tokenAddress,
    riskLevel,
    cappedScore,
    info: tokenInfo,
    score: finalScore,
    risks,
    warnings,
    scans: {
      holders: holderScan.data,
      liquidity: liquidityScan.data,
      ownership: ownershipScan.data,
      honeypot: honeypotScan.data,
      goplus: goplusScan.data
    }
  };
}

module.exports = {
  calculateRisk
};
