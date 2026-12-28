/*
 * Review tool, local runs only (main.jsx loads it under import.meta.env.DEV, so the live build leaves it out):
 * flip any answer the result page uses, jump to the doc's three examples, or paste a result code.
 * Labels are the quiz's own question labels and answers (quizData.js).
 */
import { useEffect, useState } from 'react'
import { SCREENS } from '../quiz/quizData.js'
import { encode, decode, FIELDS } from '../shared/resultCode.js'
import { computeResult } from '../quiz/results.js'

const SCREEN = Object.fromEntries(SCREENS.filter((s) => FIELDS.includes(s.id)).map((s) => [s.id, s]))
const asked = (f, a) => (f === 'c5' ? a.q2 === 'D' : f === 'calc7' ? a.calc6 === 'A' || a.calc6 === 'B' : true)

// the doc's sample calculations (Quiz Logic, Section 4)
const EXAMPLES = [
  ['Example 1', { q2: 'A', calc1: 'B', calc2: 'A', calc3: 'B', calc4: 'B', calc5: 'A', calc6: 'C' }],
  ['Example 2', { q2: 'B', calc1: 'C', calc2: 'C', calc3: 'C', calc4: 'C', calc5: 'C', calc6: 'A', calc7: 'C' }],
  ['Example 3', { q2: 'D', c5: 'B', calc1: 'A', calc2: 'D', calc3: 'A', calc4: 'A', calc5: 'D', calc6: 'C' }],
]

/** keeps the answer set on a real route: c5 only in Segment C, calc7 only after a "Yes" */
function tidy(a) {
  const b = { ...a }
  for (const f of ['c5', 'calc7']) {
    if (!asked(f, b)) delete b[f]
    else if (!b[f]) b[f] = 'A'
  }
  return b
}

export default function DevPicker({ answers, onChange }) {
  const [open, setOpen] = useState(false)
  const [paste, setPaste] = useState('')
  const code = encode(answers)
  const r = computeResult(answers)

  // keep the address bar on the shown result, so a reload or a copied link shows the same page
  useEffect(() => {
    if (code) history.replaceState(null, '', `${location.pathname}?r=${code}${location.hash}`)
  }, [code])

  const set = (a) => onChange(tidy(a))
  const pasted = paste.trim() ? decode(paste) : null

  return (
    <>
      <button type="button" className="qz-fab" onClick={() => setOpen(!open)} aria-expanded={open}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 4.5h12M3 9h12M3 13.5h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        Answers <span className="qz-fab__n">{code || 'no code'}</span>
      </button>
      {open && <>
        <div className="qz-scrim" onClick={() => setOpen(false)} />
        <aside className="qz-panel rs-dev" aria-label="Result answers">
          <div className="qz-panel__head">
            <strong>Result answers (dev only)</strong>
            <button type="button" className="qz-panel__x" onClick={() => setOpen(false)} aria-label="Close">×</button>
          </div>
          <div className="rs-dev__body">
            <div className="rs-dev__row">
              {EXAMPLES.map(([name, a]) => <button key={name} type="button" onClick={() => set(a)}>{name}</button>)}
            </div>
            <label className="rs-dev__paste">
              <span>Paste a code or link</span>
              <input value={paste} onChange={(e) => setPaste(e.target.value.replace(/^.*[?&]r=/, ''))} placeholder="1A-BAB…" spellCheck="false" />
            </label>
            <button type="button" disabled={!pasted} onClick={() => { set(pasted); setPaste('') }}>
              {paste.trim() && !pasted ? 'Not a valid code' : 'Show this code'}
            </button>
            {r && (
              <p className="rs-dev__sum">
                replaced {r.clientsReplaced} · clients {r.clientCount} · extra {r.extraClients} · crossed {r.crossedTiles}
                {' '}· alt headline {String(r.altHeadline)} · price {r.priceLine ?? 'none'} · near miss {r.nearMiss}
                {' '}· focus {r.focusArea}
              </p>
            )}
            {FIELDS.filter((f) => asked(f, answers)).map((f) => (
              <label key={f} className="rs-dev__field">
                <span>{SCREEN[f].label}</span>
                <select value={answers[f] || ''} onChange={(e) => set({ ...answers, [f]: e.target.value })}>
                  {SCREEN[f].options.map((o) => <option key={o.key} value={o.key}>{o.key}. {o.text}</option>)}
                </select>
              </label>
            ))}
          </div>
        </aside>
      </>}
    </>
  )
}
