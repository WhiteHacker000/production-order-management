import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { contextualErrorA11yProps } from '../src/utils/notificationA11y.js'
import { createNotificationTimerManager } from '../src/utils/notificationTimers.js'
import { scrollToNewestIfOverflow } from '../src/utils/notificationScroll.js'
import { runValidatedSubmission } from '../src/utils/validatedSubmission.js'

function fakeClock() {
  let current = 0
  let nextId = 1
  const tasks = new Map()
  return {
    now: () => current,
    schedule(callback, delay) {
      const id = nextId++
      tasks.set(id, { callback, due: current + delay })
      return id
    },
    cancel(id) { tasks.delete(id) },
    advance(duration) {
      const target = current + duration
      while (true) {
        const dueTask = [...tasks.entries()]
          .filter(([, task]) => task.due <= target)
          .sort((left, right) => left[1].due - right[1].due)[0]
        if (!dueTask) break
        const [id, task] = dueTask
        current = task.due
        tasks.delete(id)
        task.callback()
      }
      current = target
    },
    get pending() { return tasks.size },
  }
}

test('invalid form submission notifies and never calls the order request', async () => {
  let notifications = 0
  let requests = 0
  const result = await runValidatedSubmission({
    validate: () => false,
    onInvalid: () => { notifications += 1 },
    request: async () => { requests += 1; return { ok: true } },
  })
  assert.deepEqual(result, { ok: false, reason: 'validation' })
  assert.equal(notifications, 1)
  assert.equal(requests, 0)
})

test('contextual errors are assertive only when the global notice is disabled', () => {
  assert.deepEqual(contextualErrorA11yProps(true), { role: 'group', 'aria-live': 'off' })
  assert.deepEqual(contextualErrorA11yProps(false), { role: 'alert', 'aria-live': 'assertive' })
})

test('notification timers pause for hover and focus, resume remaining time, and reset duration safely', () => {
  const clock = fakeClock()
  const expired = []
  let duration = 100
  const timers = createNotificationTimerManager({
    onExpire: (id) => expired.push(id),
    getDurationMs: () => duration,
    schedule: clock.schedule,
    cancel: clock.cancel,
    now: clock.now,
  })

  timers.schedule('hover-and-focus')
  clock.advance(20)
  timers.pause('hover-and-focus', 'hover')
  timers.pause('hover-and-focus', 'focus')
  timers.resume('hover-and-focus', 'hover')
  clock.advance(200)
  assert.deepEqual(expired, [])
  duration = 250
  timers.resetDuration()
  timers.resume('hover-and-focus', 'focus')
  clock.advance(249)
  assert.deepEqual(expired, [])
  clock.advance(1)
  assert.deepEqual(expired, ['hover-and-focus'])
  assert.equal(clock.pending, 0)
})

test('manual clear cancels pending dismissal timers', () => {
  const clock = fakeClock()
  const expired = []
  const timers = createNotificationTimerManager({
    onExpire: (id) => expired.push(id),
    getDurationMs: () => 100,
    schedule: clock.schedule,
    cancel: clock.cancel,
    now: clock.now,
  })
  timers.schedule('dismissed')
  timers.clear('dismissed')
  clock.advance(100)
  assert.deepEqual(expired, [])
  assert.equal(clock.pending, 0)
})

test('notification stack scrolls to newest only when it overflows', () => {
  let scrollWrites = 0
  const overflowing = { scrollHeight: 500, clientHeight: 200, set scrollTop(value) { scrollWrites += 1; this.position = value } }
  assert.equal(scrollToNewestIfOverflow(overflowing), true)
  assert.equal(overflowing.position, 300)
  const fitting = { scrollHeight: 180, clientHeight: 200, set scrollTop(value) { scrollWrites += 1; this.position = value } }
  assert.equal(scrollToNewestIfOverflow(fitting), false)
  assert.equal(scrollWrites, 1)
})

test('reduced-motion rules remove CSS delays and shorten motion', async () => {
  const css = await readFile(new URL('../src/assets/styles/animations.css', import.meta.url), 'utf8')
  const reducedMotion = css.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/)?.[1]
  assert.ok(reducedMotion)
  assert.match(reducedMotion, /animation:\s*none\s*!important/)
  assert.match(reducedMotion, /transition-delay:\s*0s\s*!important/)
  assert.match(reducedMotion, /animation-delay:\s*0s\s*!important/)
  assert.match(reducedMotion, /transition-duration:\s*0\.01ms\s*!important/)
})
