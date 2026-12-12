// A completion has one bounded exit animation; unrelated DOM updates cannot extend it.
export function createBrainPhase(onPhase, clock = globalThis) {
  let current = 'idle'
  let previous = 'idle'
  let timer
  const show = value => { if (current !== value) { current = value; onPhase(value) } }
  return {
    update(next) {
      if (next === previous) return
      const wasGenerating = previous === 'thinking' || previous === 'answering'
      previous = next
      clock.clearTimeout(timer)
      if (wasGenerating && next === 'idle') {
        show('settling')
        timer = clock.setTimeout(() => show('idle'), 1000)
      } else show(next)
    },
    reset(next = 'idle') {
      clock.clearTimeout(timer)
      previous = next
      show(next)
    },
    dispose() { clock.clearTimeout(timer) }
  }
}
