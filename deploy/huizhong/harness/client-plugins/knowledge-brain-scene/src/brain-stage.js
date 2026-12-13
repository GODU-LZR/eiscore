import { createBrainScene } from './reference-brain-scene.js'
import { createBrainPhase } from './brain-phase.js'
import { createBrainProgressPanel } from './brain-progress-panel.js'
import { readBrainConversation } from './brain-conversation-state.js'

export function createBrainStage(host) {
  const scene = createBrainScene(host)
  if (!scene.ready) return () => scene.dispose()
  const progress = createBrainProgressPanel(host)
  const document = host.ownerDocument
  const style = document.createElement('style')
  style.textContent = `
    .eisKnowledgeBrainStage[data-knowledge-brain] {
      pointer-events:none !important; background:transparent !important;
      transition:width .46s ease,height .46s ease,left .46s ease,top .46s ease,opacity 1s ease,visibility 0s 1s !important;
    }
    .eisKnowledgeBrainStage[data-brain-phase="hero"],
    .eisKnowledgeBrainStage[data-brain-phase="thinking"],
    .eisKnowledgeBrainStage[data-brain-phase="answering"] {
      opacity:1 !important; visibility:visible !important; transition-delay:0s !important;
    }
    .eisKnowledgeBrainStage[data-brain-phase="settling"] {
      opacity:0 !important; visibility:visible !important;
    }
    [data-knowledge-brain-slot] {
      box-sizing:border-box !important; height:var(--knowledge-brain-slot-height) !important;
      min-height:var(--knowledge-brain-slot-height) !important; overflow:hidden !important;
      transition:height .46s ease,min-height .46s ease !important;
    }
    [data-knowledge-brain-slot] > * { visibility:hidden !important; pointer-events:none !important; }
    .wSkVaW_body[data-knowledge-brain-dock]::before {
      content:''; display:block; flex:none;
      height:var(--knowledge-brain-dock-height) !important;
    }
    @media(prefers-reduced-motion:reduce) {
      .eisKnowledgeBrainStage[data-knowledge-brain],[data-knowledge-brain-slot] { transition:none !important; }
    }
  `
  document.head.append(style)
  let root
  let scheduled = 0
  let watched = []
  let frame
  let originalHeight = ''
  let originalMinHeight = ''
  let currentPhase = 'idle'
  let compactTurn = false
  let activeTurn = null
  let anchor = null
  let sessionAnchor = null
  let fullHeight = 300
  let disposed = false
  const rows = new Map()
  const reservedBoxes = new Map()
  let dockedBody = null
  let lastPlacement = null
  let lastClip = ''
  let appliedClip = ''
  const parents = []
  let parent = window
  try {
    while (parent !== parent.parent) { parent = parent.parent; parents.push(parent) }
  } catch { /* Cross-origin embedding retains the native viewport bounds. */ }
  const visibleHeight = () => {
    let available = window.innerHeight
    let offset = 0
    let current = window
    try {
      while (current !== current.parent && current.frameElement) {
        offset += current.frameElement.getBoundingClientRect().top
        current = current.parent
        available = Math.min(available, current.innerHeight - offset)
      }
    } catch { /* Keep the last same-origin viewport bound. */ }
    return Math.max(0, Math.floor(available))
  }
  const releaseRows = () => {
    compactTurn = false
    dockedBody?.removeAttribute('data-knowledge-brain-dock')
    dockedBody?.style.removeProperty('--knowledge-brain-dock-height')
    dockedBody = null
    for (const [row, saved] of rows) {
      row.removeAttribute('data-knowledge-brain-slot')
      if (saved.ariaHidden === null) row.removeAttribute('aria-hidden')
      else row.setAttribute('aria-hidden', saved.ariaHidden)
      if (saved.height) row.style.setProperty('--knowledge-brain-slot-height', saved.height)
      else row.style.removeProperty('--knowledge-brain-slot-height')
    }
    for (const [box, saved] of reservedBoxes) {
      if (saved.height) box.style.setProperty('min-height', saved.height, saved.priority)
      else box.style.removeProperty('min-height')
    }
    reservedBoxes.clear()
    rows.clear()
    anchor = null
  }
  const phase = createBrainPhase(next => {
    currentPhase = next
    if (next === 'answering') compactTurn = true
    else if (next === 'thinking') compactTurn = false
    host.dataset.brainPhase = next
    host.setAttribute('aria-hidden', String(!['thinking', 'answering'].includes(next)))
    scene.setMode(next)
    progress.setPhase(next)
    root?.removeAttribute('data-knowledge-brain-active')
    if (next === 'idle' || next === 'hero') releaseRows()
    schedule()
  })
  const clearRoot = () => {
    root?.removeAttribute('data-knowledge-brain-active')
    root?.removeAttribute('data-knowledge-brain-ready')
    releaseRows()
    activeTurn = null
    sessionAnchor = null
    phase.reset()
  }
  const coverRow = row => {
    if (!rows.has(row)) {
      const parent = row.parentElement
      rows.set(row, {
        ariaHidden: row.getAttribute('aria-hidden'),
        height: row.style.getPropertyValue('--knowledge-brain-slot-height'),
        parent,
      })
      row.setAttribute('data-knowledge-brain-slot', '')
      row.setAttribute('aria-hidden', 'true')
    }
    anchor = row
  }
  const measure = () => {
    scheduled = 0
    const nextFrame = document.querySelector('.pI_x6G_frame')
    if (nextFrame !== frame) {
      if (frame) { frame.style.height = originalHeight; frame.style.minHeight = originalMinHeight }
      frame = nextFrame
      originalHeight = frame?.style.height || ''
      originalMinHeight = frame?.style.minHeight || ''
    }
    if (frame) {
      const height = `${visibleHeight()}px`
      if (frame.style.height !== height) frame.style.height = height
      if (frame.style.minHeight !== '0px') frame.style.minHeight = '0px'
    }
    const nextRoot = document.querySelector('.wSkVaW_root')
    if (root !== nextRoot) { clearRoot(); root = nextRoot }
    const composer = root?.querySelector('.wSkVaW_composerSeat')
    const body = root?.querySelector('.wSkVaW_body')
    const menu = document.querySelector('[data-knowledge-session-menu]')
    if (!root || !composer || !body) { phase.reset(); return }
    // Replacing the keyed flow container indicates conversation navigation,
    // not completion; never play an old turn's exit over a different session.
    const flow = root.querySelector('[data-chat-flow]')
    if (sessionAnchor && flow !== sessionAnchor) clearRoot()
    sessionAnchor = flow
    const state = readBrainConversation(root)
    if (state.generating && activeTurn !== null && state.currentTurn !== null && state.currentTurn !== activeTurn) {
      releaseRows()
      phase.reset()
      activeTurn = null
    }
    if (state.reasoning && state.generating) {
      if (activeTurn !== null && state.turn !== activeTurn) {
        releaseRows()
        phase.reset()
      }
      activeTurn = state.turn
      coverRow(state.reasoning)
      phase.update('thinking')
    } else if (state.generating && anchor?.isConnected) {
      phase.update('answering')
    } else if (root.dataset.phase === 'hero') {
      phase.reset('hero')
    } else phase.update('idle')

    const bounds = root.getBoundingClientRect()
    const bodyBounds = body.getBoundingClientRect()
    const inputBounds = composer.getBoundingClientRect()
    const top = Math.max(bodyBounds.top, menu?.getBoundingClientRect().bottom || 0)
    const available = Math.max(0, Math.min(inputBounds.top - 8, bounds.bottom) - top)
    fullHeight = Math.max(144, Math.min(360, available - 16))
    const compact = compactTurn && (currentPhase === 'answering' || currentPhase === 'settling')
    // A non-scrolling strip keeps the exit animation visible during long
    // answers without putting the compact brain on top of the transcript.
    const compactHeight = Math.min(112, available / 3)
    if (compact) {
      if (dockedBody && dockedBody !== body) {
        dockedBody.removeAttribute('data-knowledge-brain-dock')
        dockedBody.style.removeProperty('--knowledge-brain-dock-height')
      }
      dockedBody = body
      if (!body.hasAttribute('data-knowledge-brain-dock')) body.setAttribute('data-knowledge-brain-dock', '')
      const height = `${Math.round(compactHeight + Math.max(0, top - bodyBounds.top))}px`
      if (body.style.getPropertyValue('--knowledge-brain-dock-height') !== height) body.style.setProperty('--knowledge-brain-dock-height', height)
    } else if (dockedBody) {
      dockedBody.removeAttribute('data-knowledge-brain-dock')
      dockedBody.style.removeProperty('--knowledge-brain-dock-height')
      dockedBody = null
    }
    for (const [row, saved] of rows) {
      const rowHeight = row === anchor && !compact ? fullHeight : 0
      const height = `${rowHeight}px`
      if (row.style.getPropertyValue('--knowledge-brain-slot-height') !== height) row.style.setProperty('--knowledge-brain-slot-height', height)
      // DSH hides completed reasoning via hidden=until-found. Reserve our
      // replacement in that inline box until the compact dock takes over.
      const box = row.closest('[hidden]')
      if (box && root.contains(box)) {
        if (!reservedBoxes.has(box)) reservedBoxes.set(box, { height:box.style.getPropertyValue('min-height'), priority:box.style.getPropertyPriority('min-height') })
        if (box.style.minHeight !== height) box.style.setProperty('min-height', height, 'important')
      }
    }
    let placement = { left: bounds.left, top, width: bounds.width, height: available }
    let clip = ''
    if (anchor?.isConnected && currentPhase !== 'hero') {
      const box = anchor.closest('[hidden]') || anchor
      const rect = box.getBoundingClientRect()
      const width = compact ? Math.min(224, rect.width) : rect.width
      placement = { left: rect.left + (rect.width - width) / 2, top: compact ? top : rect.top, width, height: compact ? compactHeight : fullHeight }
      // The canvas must not float over the composer or toolbar when scrolling.
      clip = `inset(${Math.max(0, top - placement.top)}px 0px ${Math.max(0, placement.top + placement.height - inputBounds.top + 8)}px 0px)`
    }
    if (currentPhase === 'settling' && lastPlacement) {
      placement = lastPlacement
      clip = lastClip
    } else if (currentPhase === 'thinking' || currentPhase === 'answering') {
      lastPlacement = placement
      lastClip = clip
    }
    if (appliedClip !== clip) { host.style.clipPath = clip; appliedClip = clip }
    for (const [key, value] of Object.entries(placement)) {
      const css = `${Math.round(value)}px`
      if (host.style[key] !== css) host.style[key] = css
    }
    const elements = [root, composer, body, menu, anchor].filter(Boolean)
    if (elements.some((element, index) => watched[index] !== element) || watched.length !== elements.length) {
      resize.disconnect()
      watched = elements
      watched.forEach(element => resize.observe(element))
    }
  }
  const schedule = () => { if (!disposed && !scheduled) scheduled = requestAnimationFrame(measure) }
  const resize = new ResizeObserver(schedule)
  const observer = new MutationObserver(records => {
    if (records.some(record => !host.contains(record.target))) schedule()
  })
  observer.observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, characterData: true,
    attributeFilter: ['class', 'style', 'data-phase', 'aria-label', 'data-state', 'data-streaming', 'data-chat-flow-key', 'hidden']
  })
  window.addEventListener('resize', schedule)
  document.addEventListener('scroll', schedule, true)
  for (const parent of parents) { parent.addEventListener('resize', schedule); parent.addEventListener('scroll', schedule, true) }
  measure()
  return () => {
    disposed = true
    phase.dispose()
    progress.dispose()
    cancelAnimationFrame(scheduled)
    observer.disconnect()
    resize.disconnect()
    window.removeEventListener('resize', schedule)
    document.removeEventListener('scroll', schedule, true)
    for (const parent of parents) { parent.removeEventListener('resize', schedule); parent.removeEventListener('scroll', schedule, true) }
    if (frame) { frame.style.height = originalHeight; frame.style.minHeight = originalMinHeight }
    clearRoot()
    style.remove()
    scene.dispose()
  }
}
