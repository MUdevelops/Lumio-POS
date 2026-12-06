// All money is stored as INTEGER minor units. Never do float math on prices.
export const toMinor = (v, decimals = 0) => Math.round(Number(v || 0) * 10 ** decimals);
export const fromMinor = (n, decimals = 0) => (n || 0) / 10 ** decimals;
export const formatMoney = (n, { symbol = "Rs", decimals = 0 } = {}) =>
  `${symbol} ${fromMinor(n, decimals).toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
// basis-point tax: 1700 = 17.00%
export const taxOf = (amountMinor, rateBp) => Math.round((amountMinor * rateBp) / 10000);
