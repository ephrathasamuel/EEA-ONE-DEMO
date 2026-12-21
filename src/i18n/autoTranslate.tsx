import { useEffect } from 'react'
import { useDemo } from '../state/store'
import { AM_EXACT, AM_PATTERNS } from './amDictionary'
import { AM_EXTRA, extraPatterns } from './amExtra'

// Demo approach: translate interface text already on screen, and restore the English when switching back.
// The real product would use keyed messages per screen.
const original = new WeakMap<Node, { base: string; out: string }>()
const originalAttr = new WeakMap<Element, Record<string, string>>()
const ATTRS = ['placeholder', 'aria-label', 'title']

function core(t: string): string | null {
  const exact = AM_EXACT[t] ?? AM_EXTRA[t]
  if (exact) return exact
  for (const [re, rep] of AM_PATTERNS) {
    if (re.test(t)) return typeof rep === 'string' ? t.replace(re, rep) : t.replace(re, rep as (...m: string[]) => string)
  }
  for (const [re, fn] of EXTRA) {
    if (re.test(t)) { const out = t.replace(re, fn); if (out !== t) return out }
  }
  // text joined with a middle dot: translate each part, keep names as they are
  if (t.includes(' · ')) {
    const parts = t.split(' · ')
    const out = parts.map(p => core(p.trim()) ?? p)
    if (out.some((o, i) => o !== parts[i])) return out.join(' · ')
  }
  const lead = t.match(/^· (.+)$/)
  if (lead) { const c = core(lead[1]); if (c) return '· ' + c }
  return null
}
const EXTRA = extraPatterns(s => core(s) ?? s)

function translate(text: string): string | null {
  const t = text.trim()
  if (!t) return null
  const out = core(t)
  return out ? text.replace(t, out) : null
}

function apply(root: Node, lang: 'en' | 'am') {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let n: Node | null
  while ((n = walker.nextNode())) {
    const node = n as Text
    if (node.parentElement?.closest('[data-no-translate]')) continue
    if (lang === 'am') {
      const prev = original.get(node)
      if (prev && node.data === prev.out) continue
      const base = node.data // React may have written new English text
      const out = translate(base)
      if (out && out !== base) {
        original.set(node, { base, out })
        node.data = out
      }
    } else {
      const prev = original.get(node)
      if (prev) {
        if (node.data === prev.out) node.data = prev.base
        original.delete(node)
      }
    }
  }
  if (root instanceof Element || root instanceof Document) {
    const els = (root as Element).querySelectorAll?.('[placeholder],[aria-label],[title]') ?? []
    els.forEach((el) => {
      const saved = originalAttr.get(el) ?? {}
      for (const a of ATTRS) {
        const v = el.getAttribute(a)
        if (v == null) continue
        if (lang === 'am') {
          const base = saved[a] ?? v
          const out = translate(base)
          if (out) { saved[a] = base; el.setAttribute(a, out) }
        } else if (saved[a]) {
          el.setAttribute(a, saved[a]); delete saved[a]
        }
      }
      originalAttr.set(el, saved)
    })
  }
}

export function AutoTranslate() {
  const { state } = useDemo()
  useEffect(() => {
    const root = document.getElementById('root')
    if (!root) return
    document.documentElement.lang = state.lang
    apply(root, state.lang)
    if (state.lang !== 'am') return
    let busy = false
    const obs = new MutationObserver(() => {
      if (busy) return
      busy = true
      requestAnimationFrame(() => { apply(root, 'am'); busy = false })
    })
    obs.observe(root, { subtree: true, childList: true, characterData: true })
    return () => obs.disconnect()
  }, [state.lang])
  return null
}
