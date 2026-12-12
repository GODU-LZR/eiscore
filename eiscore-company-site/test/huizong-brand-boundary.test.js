import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const root = path.resolve(import.meta.dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

test('Huizong company site exposes only the public Huizong route', () => {
  const router = read('src/router/index.js')
  assert.match(router, /path: '\/huizhong'/)
  assert.doesNotMatch(router, /JinweiSite|FactoryDemo|CueBuilder|CompanySiteOps|EnterpriseSitePreview/)
})

test('Huizong public page has no legacy Lundu brand hook', () => {
  const page = read('src/views/HuizhongSite.vue')
  assert.doesNotMatch(page, /lundu|伦度|junleyuan|君乐缘|JLY/i)
})
