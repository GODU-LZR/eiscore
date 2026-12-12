// Keep status text small; the native answer remains the primary content.
export function createBrainProgressPanel(host) {
  const app = host.shadowRoot?.querySelector('#app')
  const document = host.ownerDocument
  if (!app || !document) return { setPhase() {}, dispose() {} }
  const style = document.createElement('style')
  style.textContent = `
    .dsh-brain-progress { position:absolute; z-index:60; top:8px; left:10px;
      color:#64747a; font:11px/18px "Segoe UI","Microsoft YaHei UI",sans-serif;
      pointer-events:none; }
    :host([data-brain-phase="thinking"]) .eisKnowledgeBrainCanvas { opacity:.76; filter:saturate(.72) contrast(.94); }
    :host([data-brain-phase="answering"]) .eisKnowledgeBrainCanvas,
    :host([data-brain-phase="settling"]) .eisKnowledgeBrainCanvas {
      opacity:.66; transform:scale(1); filter:saturate(.6); mask-image:none; -webkit-mask-image:none;
    }
  `
  const label = document.createElement('div')
  label.className = 'dsh-brain-progress'
  label.setAttribute('role', 'status')
  label.setAttribute('aria-live', 'polite')
  app.append(style, label)
  return {
    setPhase(phase) {
      label.textContent = phase === 'thinking' ? '思考中' : ''
    },
    dispose() { style.remove(); label.remove() }
  }
}
