const TIMEFRAMES = ['M1', 'M2', 'M3'];
const MARKETS = ['BTCUSD', 'ETHUSD', 'XAUUSD', 'EURUSD', 'GBPUSD', 'NAS100', 'SOLUSD', 'DOGEUSD', 'AUDUSD', 'USDJPY'];
const DIRECTIONS = ['BUY', 'SELL'];
const RISKS = [1, 2, 3];

let signalIndex = 0;

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function roundTo(value, decimals) {
  return Number(value).toFixed(decimals);
}

function generateSignal() {
  const timeframe = TIMEFRAMES[signalIndex % TIMEFRAMES.length];
  signalIndex += 1;

  const market = randomItem(MARKETS);
  const direction = randomItem(DIRECTIONS);
  const basePrice = 100 + Math.random() * 900;
  const spread = 0.2 + Math.random() * 0.8;
  const entry = roundTo(basePrice, 2);

  const takeProfit = direction === 'BUY'
    ? roundTo(Number(entry) + spread, 2)
    : roundTo(Number(entry) - spread, 2);
  const stopLoss = direction === 'BUY'
    ? roundTo(Number(entry) - spread, 2)
    : roundTo(Number(entry) + spread, 2);

  const risk = randomItem(RISKS);
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);

  return {
    timeframe,
    market,
    direction,
    entry,
    takeProfit,
    stopLoss,
    risk,
    timestamp,
    message: `QUOTEX AUTO SIGNAL | ${timeframe} | ${market} | ${direction} | Entry ${entry} | TP ${takeProfit} | SL ${stopLoss} | Risk ${risk}% | ${timestamp} UTC`
  };
}

module.exports = {
  generateSignal
};
