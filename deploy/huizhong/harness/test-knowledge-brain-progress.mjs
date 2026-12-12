import assert from 'node:assert/strict'
import { createBrainProgressPanel } from './client-plugins/knowledge-brain-scene/src/brain-progress-panel.js'

class Element {
  constructor(tag) {
    this.tagName = tag
    this.attributes = new Map()
    this.children = []
    this.dataset = {}
    this.textContent = ''
  }

  append(...children) {
    for (const child of children) {
      child.parent = this
      this.children.push(child)
    }
  }

  setAttribute(name, value) { this.attributes.set(name, String(value)) }
  getAttribute(name) { return this.attributes.get(name) ?? null }
  remove() {
    this.parent?.children.splice(this.parent.children.indexOf(this), 1)
  }
}

const app = new Element('div')
const host = {
  ownerDocument: { createElement: tag => new Element(tag) },
  shadowRoot: { querySelector: selector => selector === '#app' ? app : null }
}
const panel = createBrainProgressPanel(host)
const [style, progress] = app.children
assert.equal(style.tagName, 'style')
assert.equal(progress.getAttribute('aria-label'), '本轮回复进度')
assert.equal(progress.getAttribute('aria-hidden'), 'true')

const [header, title, steps, note] = progress.children
assert.equal(header.children[0].textContent, '本轮处理')
assert.equal(header.children[1].getAttribute('aria-live'), 'polite')
assert.equal(title.textContent, '正在生成回复')
assert.deepEqual(steps.children.map(step => step.textContent), ['已发送', '生成回复', '返回对话'])
assert.deepEqual(steps.children.map(step => step.dataset.state), ['done', 'active', 'waiting'])
assert.equal(note.textContent, '完成后，回答会回到当前对话。')

panel.setPhase('thinking')
assert.equal(progress.getAttribute('aria-hidden'), 'false')
assert.equal(header.children[1].textContent, '处理中')
panel.setPhase('settling')
assert.equal(progress.getAttribute('aria-hidden'), 'true')
assert.equal(header.children[1].textContent, '')
panel.dispose()
assert.equal(app.children.length, 0)

const unavailable = createBrainProgressPanel({})
assert.doesNotThrow(() => unavailable.setPhase('thinking'))
assert.doesNotThrow(() => unavailable.dispose())
console.log('PASS: progress copy, thinking visibility, settling hide and cleanup')
