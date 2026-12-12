const STEPS = ['已发送', '生成回复', '返回对话']

export function createBrainProgressPanel(host) {
  const shadow = host.shadowRoot
  const app = shadow?.querySelector('#app')
  const document = host.ownerDocument
  if (!shadow || !app || !document) return { setPhase() {}, dispose() {} }

  const style = document.createElement('style')
  style.textContent = `
    .dsh-brain-progress {
      position: absolute;
      z-index: 60;
      top: 16px;
      left: 16px;
      width: min(392px, calc(100% - 32px));
      padding: 12px 14px 11px;
      border: 1px solid rgba(52, 70, 77, .16);
      background: rgba(255, 255, 255, .94);
      box-shadow: 0 2px 10px rgba(25, 40, 44, .06);
      color: #26363b;
      font: 12px/1.45 "Noto Sans SC", "Microsoft YaHei UI", "Segoe UI", sans-serif;
      opacity: 0;
      pointer-events: none;
      transform: translateY(-4px);
      transition: opacity .18s ease, transform .18s ease;
    }
    :host([data-brain-phase="thinking"]) .dsh-brain-progress {
      opacity: 1;
      transform: translateY(0);
    }
    :host([data-brain-phase="thinking"]) .eisKnowledgeBrainCanvas {
      opacity: .76;
      filter: saturate(.72) contrast(.94);
    }
    .dsh-brain-progress__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: #59686d;
      font-size: 11px;
    }
    .dsh-brain-progress__status {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #28656a;
      font-weight: 600;
    }
    .dsh-brain-progress__status::before {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #43858a;
      content: "";
    }
    .dsh-brain-progress__title {
      margin-top: 4px;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: .01em;
    }
    .dsh-brain-progress__steps {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin: 10px 0 0;
      padding: 0;
      list-style: none;
    }
    .dsh-brain-progress__step {
      min-width: 0;
      padding-top: 7px;
      border-top: 2px solid #dce2e4;
      color: #778489;
      font-size: 10px;
      white-space: nowrap;
    }
    .dsh-brain-progress__step[data-state="done"] {
      border-color: #7d9b97;
      color: #596c69;
    }
    .dsh-brain-progress__step[data-state="active"] {
      border-color: #34777b;
      color: #294f52;
      font-weight: 600;
    }
    .dsh-brain-progress__note {
      margin: 8px 0 0;
      color: #718085;
      font-size: 10px;
    }
    @media (prefers-reduced-motion: reduce) {
      .dsh-brain-progress { transition: none; }
    }
  `

  const panel = document.createElement('section')
  panel.className = 'dsh-brain-progress'
  panel.setAttribute('aria-label', '本轮回复进度')
  panel.setAttribute('aria-hidden', 'true')

  const header = document.createElement('div')
  header.className = 'dsh-brain-progress__header'
  const label = document.createElement('span')
  label.textContent = '本轮处理'
  const status = document.createElement('span')
  status.className = 'dsh-brain-progress__status'
  status.setAttribute('aria-live', 'polite')
  header.append(label, status)

  const title = document.createElement('div')
  title.className = 'dsh-brain-progress__title'
  title.textContent = '正在生成回复'

  const steps = document.createElement('ol')
  steps.className = 'dsh-brain-progress__steps'
  for (const [index, text] of STEPS.entries()) {
    const step = document.createElement('li')
    step.className = 'dsh-brain-progress__step'
    step.dataset.state = index === 0 ? 'done' : index === 1 ? 'active' : 'waiting'
    step.textContent = text
    steps.append(step)
  }

  const note = document.createElement('p')
  note.className = 'dsh-brain-progress__note'
  note.textContent = '完成后，回答会回到当前对话。'
  panel.append(header, title, steps, note)
  app.append(style, panel)

  return {
    setPhase(phase) {
      const thinking = phase === 'thinking'
      panel.setAttribute('aria-hidden', String(!thinking))
      status.textContent = thinking ? '处理中' : ''
    },
    dispose() {
      style.remove()
      panel.remove()
    }
  }
}
