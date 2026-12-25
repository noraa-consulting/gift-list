// A price as people write it, such as “$24.95”, or '' when it isn't clear. A wrong price is worse than none, so nothing is guessed.
// `amount` is a number or plain text such as "24.95". `currency` is its three-letter code, as the shop gave it.
export function asPrice(amount, currency) {
  const n = typeof amount === 'string' && /^\d+(\.\d+)?$/.test(amount.trim()) ? Number(amount) : amount
  if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0 || !/^[A-Z]{3}$/.test(currency ?? '')) return ''
  try { return new Intl.NumberFormat('en-US', { style: 'currency', currency, trailingZeroDisplay: 'stripIfInteger' }).format(n).replace(/\u00a0/g, ' ') } catch { return '' }
}
