import assert from 'node:assert/strict'
import { createBrainProgressPanel } from './client-plugins/knowledge-brain-scene/src/brain-progress-panel.js'
class Element {
  constructor(tag) { this.tagName = tag; this.attributes = new Map(); this.children = []; this.textContent = '' }
  append(...children) { for (const child of children) { child.parent = this; this.children.push(child) } }
  setAttribute(name, value) { this.attributes.set(name, String(value)) }
  getAttribute(name) { return this.attributes.get(name) ?? null }
  remove() { this.parent?.children.splice(this.parent.children.indexOf(this), 1) }
}
const app = new Element('div')
const progress = createBrainProgressPanel({ ownerDocument: { createElement: tag => new Element(tag) }, shadowRoot: { querySelector: () => app } })
const label = app.children[1]
assert.equal(label.getAttribute('role'), 'status')
progress.setPhase('thinking')
assert.equal(label.textContent, '思考中')
progress.setPhase('answering')
assert.equal(label.textContent, '')
progress.setPhase('settling')
assert.equal(label.textContent, '')
progress.setPhase('idle')
assert.equal(label.textContent, '')
progress.dispose()
assert.equal(app.children.length, 0)
const unavailable = createBrainProgressPanel({})
assert.doesNotThrow(() => unavailable.setPhase('thinking'))
assert.doesNotThrow(() => unavailable.dispose())
console.log('PASS: reasoning/answer labels, silent fade, cleanup and missing scene')
