export function createNotificationTimerManager({
  onExpire,
  getDurationMs,
  schedule = setTimeout,
  cancel = clearTimeout,
  now = Date.now,
}) {
  const records = new Map()

  function arm(id, record) {
    if (record.paused.size) return
    record.startedAt = now()
    record.handle = schedule(() => {
      records.delete(id)
      onExpire(id)
    }, record.remaining)
  }

  function clear(id) {
    const record = records.get(id)
    if (!record) return
    if (record.handle !== null) cancel(record.handle)
    records.delete(id)
  }

  return {
    schedule(id) {
      clear(id)
      const record = { handle: null, startedAt: null, remaining: getDurationMs(), paused: new Set() }
      records.set(id, record)
      arm(id, record)
    },
    pause(id, reason) {
      const record = records.get(id)
      if (!record || record.paused.has(reason)) return
      if (record.paused.size === 0 && record.handle !== null) {
        cancel(record.handle)
        record.remaining = Math.max(0, record.remaining - (now() - record.startedAt))
        record.handle = null
      }
      record.paused.add(reason)
    },
    resume(id, reason) {
      const record = records.get(id)
      if (!record || !record.paused.delete(reason)) return
      if (record.paused.size === 0) arm(id, record)
    },
    resetDuration() {
      for (const [id, record] of records) {
        if (record.handle !== null) cancel(record.handle)
        record.handle = null
        record.remaining = getDurationMs()
        if (record.paused.size === 0) arm(id, record)
      }
    },
    clear,
    clearAll() {
      for (const id of records.keys()) clear(id)
    },
    has(id) {
      return records.has(id)
    },
  }
}
