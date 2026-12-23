import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, abstractOf, buildUrl, keywords, statusOf, toPaper, trailUrl } from './openalex'
import { DATASETS, SEARCH_LINKS, STAGES, WORKFLOW } from './library'

const filterOf = (url: string) => new URL(url).searchParams.get('filter') || ''

describe('research desk search', () => {
  it('keeps content words and drops question words', () => {
    expect(keywords('Does fertilizer timing matter for teff yields?').terms).toBe('fertilizer timing teff yields')
    expect(keywords('what is the').terms).toBe('')
  })
  it('turns an Amharic question into English terms and says so', () => {
    const k = keywords('ጤፍ ምርት ማዳበሪያ')
    expect(k.translated).toBe(true)
    expect(k.terms).toContain('fertilizer')
  })
  it('searches titles and abstracts, never full text', () => {
    const url = buildUrl('fertilizer adoption', DEFAULT_FILTERS)
    expect(filterOf(url)).toBe('title_and_abstract.search:fertilizer adoption Ethiopia')
    expect(url).not.toMatch(/[?&]search=/)
  })
  it('applies each filter', () => {
    const f = filterOf(buildUrl('coffee', { sort: 'cited', aboutEthiopia: false, ethiopianAuthors: true, openOnly: true, from: '2020' }))
    expect(f).toBe('title_and_abstract.search:coffee,institutions.country_code:et,is_oa:true,from_publication_date:2020-01-01')
    expect(new URL(buildUrl('coffee', { ...DEFAULT_FILTERS, sort: 'cited' })).searchParams.get('sort')).toBe('cited_by_count:desc')
  })
  it('cannot break the filter syntax with commas, colons or Boolean words', () => {
    expect(filterOf(buildUrl('wheat, bread: prices OR (subsidy)', { ...DEFAULT_FILTERS, aboutEthiopia: false }))).toBe('title_and_abstract.search:wheat bread prices subsidy')
  })
  it('relaxed search matches any term but stays about Ethiopia, best matches first', () => {
    const url = buildUrl('fertilizer timing teff', { ...DEFAULT_FILTERS, sort: 'cited' }, 1, true)
    expect(filterOf(url)).toBe('title_and_abstract.search:(fertilizer OR timing OR teff) AND Ethiopia')
    expect(new URL(url).searchParams.get('sort')).toBeNull()
  })
  it('drops possessive s and keeps Ethiopia required in a broad search', () => {
    expect(keywords("What is driving Ethiopia's growth?").terms).toBe('driving ethiopia growth')
    expect(keywords('How serious is Ethiopia’s public debt pressure?').terms).toBe('serious ethiopia public debt pressure')
    expect(filterOf(buildUrl('serious ethiopia public debt pressure', DEFAULT_FILTERS, 1, true))).toBe('title_and_abstract.search:(serious OR public OR debt OR pressure) AND Ethiopia')
    expect(filterOf(buildUrl('serious ethiopia public debt', { ...DEFAULT_FILTERS, aboutEthiopia: false }, 1, true))).toBe('title_and_abstract.search:(serious OR ethiopia OR public OR debt)')
  })
  it('citation trails go both ways', () => {
    expect(filterOf(trailUrl('W3124552193', 'citedBy'))).toBe('cites:W3124552193')
    expect(filterOf(trailUrl('W3124552193', 'refs'))).toBe('cited_by:W3124552193')
  })
  it('labels publication status without guessing peer review', () => {
    expect(statusOf('article', 'journal')).toBe('journal')
    expect(statusOf('article', 'repository')).toBe('working')
    expect(statusOf('article', null)).toBe('unknown')
    expect(statusOf('dissertation', null)).toBe('thesis')
    expect(statusOf('preprint', 'repository')).toBe('working')
  })
  it('rebuilds abstracts and flags retractions and Ethiopian authors', () => {
    expect(abstractOf({ Fertilizer: [0], raises: [1], yields: [2] })).toBe('Fertilizer raises yields')
    const p = toPaper({ id: 'https://openalex.org/W1', doi: 'https://doi.org/10.1/x', display_name: 'T', publication_year: 2020, cited_by_count: 3, type: 'article', primary_location: { landing_page_url: null, source: { display_name: 'J', type: 'journal', is_in_doaj: true } }, open_access: { is_oa: true, oa_url: 'https://x/pdf' }, authorships: [{ author: { display_name: 'A' }, institutions: [{ country_code: 'ET' }] }], abstract_inverted_index: null, referenced_works_count: 5, is_retracted: true, primary_topic: null })
    expect(p).toMatchObject({ id: 'W1', retracted: true, ethiopian: true, inDoaj: true, oaUrl: 'https://x/pdf', status: 'journal', link: 'https://doi.org/10.1/x' })
  })
})

describe('research desk library', () => {
  it('has every lifecycle stage with sources, and every workflow step points to a stage', () => {
    expect(STAGES).toHaveLength(14)
    STAGES.forEach(s => expect(s.items.length).toBeGreaterThan(2))
    WORKFLOW.forEach(w => expect(STAGES.some(s => s.id === w.stage)).toBe(true))
  })
  it('uses only https or in app links, with no duplicates inside a stage', () => {
    STAGES.forEach(s => { s.items.forEach(i => expect(i.url).toMatch(/^(https:\/\/|#\/)/)); expect(new Set(s.items.map(i => i.name)).size).toBe(s.items.length) })
    DATASETS.forEach(d => expect(d.url).toMatch(/^https:\/\//))
  })
  it('search links carry the query, encoded', () => {
    SEARCH_LINKS.forEach(l => expect(l.url('teff & yields')).toContain('teff%20%26%20yields'))
  })
})
