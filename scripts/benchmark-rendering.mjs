import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, readFileSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { parse } from 'yaml'

const [fixture, baselineDir, prototypeDir = './dist'] = process.argv.slice(2)
if (!fixture || !baselineDir) throw new Error('Usage: node scripts/benchmark-rendering.mjs <local YAML> <baseline dist> [prototype dist]')
const input = {
  name: basename(fixture),
  mimeType: 'application/yaml',
  buffer: readFileSync(fixture),
}
const doc = parse(input.buffer.toString('utf8'))
const expected = { cards: doc.persons.length, edges: doc.relationships.length }
const viewport = { width: 1440, height: 900 }

async function serve(directory) {
  const root = resolve(directory)
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname
    if (path !== '/' && !/^\/assets\/[a-zA-Z0-9._-]+$/.test(path)) {
      response.writeHead(404).end()
      return
    }
    const file = join(root, path === '/' ? 'index.html' : path)
    readFile(file, (error, buffer) => {
      if (error) response.writeHead(404).end()
      else response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(buffer)
    })
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  return { url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() }
}

const run = async (browser, url, prototype) => {
  const page = await browser.newPage({ viewport })
  try {
    await page.route('**/*', (route) =>
      route.request().url().startsWith(url) ? route.continue() : route.abort())
    await page.addInitScript(({ prototype, expected }) => {
      Object.defineProperty(window, 'showOpenFilePicker', { value: undefined, configurable: true })
      const count = (selector) => document.querySelectorAll(selector).length
      const nextFrame = (callback) => requestAnimationFrame(() => requestAnimationFrame(callback))
      const elapsed = (start) => Math.round(performance.now() - start)
      const result = window.renderBenchmark = {}
      window.addEventListener('change', (event) => {
        if (event.target.type !== 'file') return
        const start = performance.now()
        const observer = new MutationObserver(() => {
          const cards = count('.react-flow__node')
          const edges = count('.react-flow__edge')
          const canvas = document.querySelector('canvas[aria-label="Kompakte Gesamtansicht"]')
          if (prototype ? !(canvas?.width > 300) : cards !== expected.cards || edges !== expected.edges) return
          observer.disconnect()
          nextFrame(() => {
            result.overviewMs = elapsed(start)
            result.cards = cards
            result.edges = edges
            result.dom = count('*')
          })
        })
        observer.observe(document.body, { childList: true, subtree: true })
      }, true)

      window.addEventListener('dblclick', () => {
        if (!prototype) return
        const start = performance.now()
        const observer = new MutationObserver(() => {
          const cards = count('.react-flow__node')
          if (!cards) return
          observer.disconnect()
          nextFrame(() => {
            result.detailMs = elapsed(start)
            result.detailCards = cards
          })
        })
        observer.observe(document.body, { childList: true, subtree: true })
      }, { capture: true, once: true })
    }, { prototype, expected })

    await page.goto(url)
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Öffnen', exact: true }).click()
    await (await chooser).setFiles(input)
    await page.waitForFunction(() => window.renderBenchmark.overviewMs, null, { timeout: 25000 })
    if (prototype) {
      const canvas = page.getByRole('img', { name: 'Kompakte Gesamtansicht' })
      assert.ok(await canvas.evaluate((element) => {
        const context = element.getContext('2d')
        return context.getImageData(0, 0, element.width, element.height).data.some((color, index) => index % 4 === 3 && color > 0)
      }), 'The compact overview must have painted graph pixels')
      const surface = await page.locator('.flow-surface').boundingBox()
      const x = surface.x + surface.width / 2
      const y = surface.y + surface.height / 2
      await page.mouse.dblclick(x, y)
      await page.waitForFunction(() => window.renderBenchmark.detailMs, null, { timeout: 10000 })
      await page.mouse.click(x, y)
      await page.getByRole('heading', { name: 'Person bearbeiten' }).waitFor()
    }
    return await page.evaluate(() => window.renderBenchmark)
  } finally {
    await page.close()
  }
}

const baseline = await serve(baselineDir)
const prototype = await serve(prototypeDir)
const browser = await chromium.launch()
try {
  const runs = { baseline: [], prototype: [] }
  for (let pair = 0; pair < 5; pair++) {
    const order = pair % 2 ? ['prototype', 'baseline'] : ['baseline', 'prototype']
    for (const branch of order) {
      const result = await run(browser, branch === 'baseline' ? baseline.url : prototype.url, branch === 'prototype')
      runs[branch].push(result)
      process.stderr.write(branch + ' ' + JSON.stringify(result) + '\n')
    }
  }
  const median = (group, metric) => runs[group].map((row) => row[metric]).sort((a, b) => a - b)[2]
  console.log(JSON.stringify({
    expected,
    viewport,
    chromium: browser.version(),
    runs,
    median: {
      baselineOverviewMs: median('baseline', 'overviewMs'),
      prototypeOverviewMs: median('prototype', 'overviewMs'),
      prototypeDetailMs: median('prototype', 'detailMs'),
      baselineDom: median('baseline', 'dom'),
      prototypeDom: median('prototype', 'dom'),
    },
  }, null, 2))
} finally {
  await browser.close()
  baseline.close()
  prototype.close()
}
