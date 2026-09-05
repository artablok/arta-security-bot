const { provider, ethers } = require("./web3");

const PANCAKE_FACTORY = "0xca143ce32fe78f1f7019d7d551a6402fc5350c73";
const WBNB = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c";

const FACTORY_ABI = [
  "function getPair(address tokenA, address tokenB) external view returns (address pair)"
];
const PAIR_ABI = [
  "function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)",
  "function token0() external view returns (address)",
  "function token1() external view returns (address)",
  "function totalSupply() external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)"
];

const DEAD_ADDRESSES = [
  "0x000000000000000000000000000000000000dead",
  "0x0000000000000000000000000000000000000000"
];

const KNOWN_LP_LOCKERS = [
  "0xc765bddb93b0d1c1a88282ba0fa6b2d00e3e0c83",
  "0x407993575c91ce7643a4d4ccacc9a98c36ee1bbe",
  "0x7ee058420e5937496f5a2096f04caa7721cf70cc"
];

async function analyzeLiquidity(tokenAddress) {
  try {
    const factory = new ethers.Contract(PANCAKE_FACTORY, FACTORY_ABI, provider);
    const pairAddress = await factory.getPair(tokenAddress, WBNB);

    const result = {
      score: 0,
      risks: [],
      warnings: [],
      data: {
        pairAddress,
        hasPair: pairAddress !== ethers.ZeroAddress,
        reserveToken: "0",
        reserveWBNB: "0",
        lpLocked: false,
        burnedLpPercent: "0"
      }
    };

    if (pairAddress === ethers.ZeroAddress) {
      result.score += 40;
      result.risks.push("No PancakeSwap WBNB liquidity pair found");
      return result;
    }

    const pair = new ethers.Contract(pairAddress, PAIR_ABI, provider);
    const [token0, reserves, totalSupply, ...deadBalances] = await Promise.all([
      pair.token0(),
      pair.getReserves(),
      pair.totalSupply(),
      ...DEAD_ADDRESSES.map((addr) => pair.balanceOf(addr))
    ]);

    const isToken0 = token0.toLowerCase() === tokenAddress.toLowerCase();
    const reserveToken = isToken0 ? reserves.reserve0 : reserves.reserve1;
    const reserveWBNB = isToken0 ? reserves.reserve1 : reserves.reserve0;

    result.data.reserveToken = reserveToken.toString();
    result.data.reserveWBNB = ethers.formatEther(reserveWBNB);

    const wbnbAmount = Number(ethers.formatEther(reserveWBNB));
    if (wbnbAmount < 0.1) {
      result.score += 50;
      result.risks.push("Extremely low liquidity");
    } else if (wbnbAmount < 1) {
      result.score += 30;
      result.warnings.push("Very low WBNB liquidity");
    }

    const burnedLp = deadBalances.reduce((sum, value) => sum + value, 0n);

    const lockedBalances = await Promise.all(
      KNOWN_LP_LOCKERS.map((addr) => pair.balanceOf(addr).catch(() => 0n))
    );
    const lockedLp = lockedBalances.reduce((sum, value) => sum + value, 0n);

    const securedLp = burnedLp + lockedLp;
    const securedPercent =
      totalSupply > 0n ? Number((securedLp * 10000n) / totalSupply) / 100 : 0;

    result.data.burnedLpPercent = securedPercent.toFixed(2);
    result.data.lpLocked = securedPercent >= 50;

    if (securedPercent >= 90) {
      result.warnings.push("Most LP tokens are burned or locked");
    } else if (securedPercent >= 50) {
      result.warnings.push("Some LP tokens are burned or locked");
    } else {
      result.score += 20;
      result.warnings.push("LP tokens do not appear burned/locked");
    }

    return result;
  } catch (error) {
    console.error("Liquidity scan error:", error.message);
    return {
      score: 20,
      risks: ["Liquidity scan failed"],
      warnings: [],
      data: {
        pairAddress: "N/A",
        hasPair: false,
        reserveToken: "0",
        reserveWBNB: "0",
        lpLocked: false,
        burnedLpPercent: "0"
      }
    };
  }
}

module.exports = {
  analyzeLiquidity
};
