export function notificationDurationMs(seconds) {
  const value = Number(seconds)
  return Number.isFinite(value) && value > 0 ? value * 1000 : 4000
}
