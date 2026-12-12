const STOP = 'button[aria-label="停止生成"],button[aria-label="Stop generating"]'
const STEP = '[data-chat-flow-kind="assistant-step"]'

// DSH 0.1.2-rc.1 exposes reasoning-tail state separately from turn generation.
export function readBrainConversation(root) {
  const steps = [...(root?.querySelectorAll(STEP) || [])]
  const tail = steps.at(-1)
  const streaming = [...steps].reverse().find(step => step.querySelector('.hWmORq_root[data-streaming]'))
  const active = streaming || tail
  const reasoning = streaming?.querySelector('[data-variant="think"][data-state="running"]')
  const user = [...(root?.querySelectorAll('[data-chat-flow-kind="user"]') || [])].at(-1)
  return {
    generating: !!root?.querySelector(STOP),
    turn: active?.getAttribute('data-chat-turn') ?? null,
    currentTurn: user?.getAttribute('data-chat-turn') ?? null,
    step: active?.getAttribute('data-chat-flow-key') ?? null,
    reasoning: reasoning || null,
    reasoningRows: active ? [...active.querySelectorAll('[data-variant="think"]')] : [],
    hasAnswer: !!streaming?.querySelector('.hWmORq_body > :not([data-turn-process-inline])'),
  }
}
