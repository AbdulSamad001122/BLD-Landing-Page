// the result page, served at /result. Its answers come from the link (?r=CODE, see src/shared/resultCode.js),
// or else from the tab the quiz was taken in (sessionStorage), and the page is computed from them.
import React, { Suspense, lazy, useState } from 'react'
import ReactDOM from 'react-dom/client'
import Result from './Result.jsx'
import { computeResult } from '../quiz/results.js'
import { decode } from '../shared/resultCode.js'
import '@fontsource/open-sauce-sans/latin-300.css'
import '@fontsource/open-sauce-sans/latin-400.css'
import '@fontsource/open-sauce-sans/latin-600.css'
import '@fontsource/open-sauce-sans/latin-700.css'
import '../shared/styles/global.css'
import '../shared/styles/hero.css'
import '../quiz/quiz.css'
import './result.css'

function savedAnswers() {
  try { return JSON.parse(sessionStorage.getItem('bld-quiz-answers')) || null } catch { return null }
}

/** the answers to show: the link's code first, then this tab's quiz answers; null if neither gives a result */
function findAnswers() {
  const params = new URLSearchParams(location.search)
  const fromLink = decode(params.get('r'))
  if (fromLink && computeResult(fromLink)) return fromLink
  if (params.has('r')) return null // a link with a broken code: don't show this tab's saved result under it
  const saved = savedAnswers()
  if (saved && computeResult(saved)) return saved
  return null
}

// review tool for local runs only (npm run dev): import.meta.env.DEV is false in the live build, so this
// import and the whole picker are left out of it
const DevPicker = import.meta.env.DEV ? lazy(() => import('./DevPicker.jsx')) : null
// a sample result when there is nothing to show locally: the doc's Example 1 (Segment A, 4 to 7 clients,
// under $2,000, three to five proposals, sometimes, a local business, not yet)
const SAMPLE = { q2: 'A', calc1: 'B', calc2: 'A', calc3: 'B', calc4: 'B', calc5: 'A', calc6: 'C' }

function App({ initial }) {
  const [answers, setAnswers] = useState(initial)
  const result = computeResult(answers)
  return (
    <>
      {result && <Result result={result} />}
      {DevPicker && <Suspense fallback={null}><DevPicker answers={answers} onChange={setAnswers} /></Suspense>}
    </>
  )
}

const found = findAnswers()
if (!found && !import.meta.env.DEV) {
  // no result to show and no general page from the client yet: back to the start of the quiz
  location.replace('/quiz')
} else {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode><App initial={found || SAMPLE} /></React.StrictMode>,
  )
}
