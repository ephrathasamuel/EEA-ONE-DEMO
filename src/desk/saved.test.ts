import { afterEach, describe, expect, it, vi } from 'vitest'
import bundle from './saved-searches.json'
import { fetchPage } from './openalex'

const store: Record<string, string> = {}
function stub(fetchImpl: () => Promise<unknown>) {
  vi.stubGlobal('localStorage', { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v }, removeItem: (k: string) => { delete store[k] } })
  vi.stubGlobal('window', { setTimeout, clearTimeout })
  vi.stubGlobal('fetch', vi.fn(fetchImpl))
}
afterEach(() => { vi.unstubAllGlobals(); for (const k of Object.keys(store)) delete store[k] })
const savedUrl = Object.keys(bundle.pages)[0]

describe('saved copy of the demo searches', () => {
  it('has a date and at least one page', () => {
    expect(Date.parse(bundle.savedOn)).not.toBeNaN()
    expect(savedUrl).toMatch(/^https:\/\/api\.openalex\.org\/works\?/)
  })
  it('is used, and labelled, when the live call fails', async () => {
    stub(() => Promise.reject(new TypeError('offline')))
    const page = await fetchPage(savedUrl)
    expect(page.savedOn).toBe(bundle.savedOn)
    expect(page.papers.length).toBeGreaterThan(0)
  })
  it('is used when the daily limit has been reached', async () => {
    stub(() => Promise.reject(new Error('should not be called')))
    store['eea-one-openalex-limit'] = String(Date.now() + 3600000)
    const page = await fetchPage(savedUrl)
    expect(page.savedOn).toBe(bundle.savedOn)
  })
  it('is not used for a search it does not hold', async () => {
    stub(() => Promise.reject(new TypeError('offline')))
    await expect(fetchPage('https://api.openalex.org/works?filter=title_and_abstract.search:nothing%20saved')).rejects.toThrow()
  })
  it('is not used when the caller asks for fresh results', async () => {
    stub(() => Promise.reject(new TypeError('offline')))
    await expect(fetchPage(savedUrl, undefined, true)).rejects.toThrow()
  })
})
