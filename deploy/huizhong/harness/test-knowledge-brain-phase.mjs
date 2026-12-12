import assert from 'node:assert/strict'
import { createBrainPhase } from './client-plugins/knowledge-brain-scene/src/brain-phase.js'

function harness() {
  let now = 0
  let serial = 0
  const pending = new Map()
  const states = []
  const clock = {
    setTimeout(fn, delay) {
      pending.set(++serial, { fn, due: now + delay })
      return serial
    },
    clearTimeout(id) { pending.delete(id) }
  }
  const tick = duration => {
    const until = now + duration
    while (true) {
      const next = [...pending].sort((left, right) => left[1].due - right[1].due)[0]
      if (!next || next[1].due > until) break
      now = next[1].due
      pending.delete(next[0])
      next[1].fn()
    }
    now = until
  }
  return { phase: createBrainPhase(value => states.push(value), clock), states, pending, tick }
}

{
  const { phase, states, pending, tick } = harness()
  phase.update('hero')
  phase.update('hero')
  assert.deepEqual(states, ['hero'], 'empty-session updates do not repeat the entrance')
  phase.update('idle')
  assert.deepEqual(states, ['hero', 'idle'], 'opening existing history does not run a completion animation')
  assert.equal(pending.size, 0)

  phase.update('thinking')
  phase.update('thinking')
  assert.equal(states.filter(value => value === 'thinking').length, 1)
  phase.update('answering')
  assert.equal(states.at(-1), 'answering', 'the first answer token immediately selects the compact brain')
  assert.equal(pending.size, 0, 'answer streaming keeps the compact brain visible without an exit timer')
  tick(5000)
  assert.equal(states.at(-1), 'answering')

  phase.update('idle')
  assert.equal(states.at(-1), 'settling')
  tick(999)
  assert.equal(states.at(-1), 'settling', 'the completion fade lasts the full requested second')
  tick(1)
  assert.equal(states.at(-1), 'idle', 'the brain is hidden after exactly 1000 ms')
  assert.equal(pending.size, 0)
}

{
  const { phase, states, pending, tick } = harness()
  phase.update('thinking')
  phase.update('idle')
  for (let index = 0; index < 9; index++) {
    tick(100)
    phase.update('idle')
  }
  assert.equal(states.at(-1), 'settling', 'stop/error during thinking also fades instead of disappearing')
  assert.equal(pending.size, 1, 'unrelated DOM updates cannot add completion timers')
  tick(100)
  assert.equal(states.at(-1), 'idle', 'repeated idle updates cannot restart the one-second fade')
}

{
  const { phase, states, pending, tick } = harness()
  phase.update('answering')
  phase.update('idle')
  tick(400)
  phase.update('thinking')
  assert.equal(pending.size, 0, 'new reasoning cancels the previous reply completion')
  tick(2000)
  assert.equal(states.at(-1), 'thinking', 'an old completion cannot hide a new reasoning stream')
  phase.update('answering')
  phase.update('thinking')
  assert.equal(states.at(-1), 'thinking', 'a later reasoning block can reopen the full brain in the same turn')
}

{
  const { phase, states, pending, tick } = harness()
  phase.update('thinking')
  phase.update('idle')
  tick(250)
  phase.reset()
  assert.equal(states.at(-1), 'idle', 'switching sessions clears an old fade immediately')
  assert.equal(pending.size, 0)
  tick(1000)
  assert.equal(states.at(-1), 'idle')
  phase.reset('hero')
  assert.equal(states.at(-1), 'hero', 'an empty destination session can show its hero immediately')
  phase.update('thinking')
  phase.update('answering')
  phase.update('idle')
  assert.equal(pending.size, 1)
  phase.dispose()
  assert.equal(pending.size, 0, 'unmount releases the fade timer')
}

console.log('PASS: reasoning/answer phases, exact 1-second fade, repeated DOM updates, interruption, session reset and disposal')
