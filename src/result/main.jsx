// the result page, served at /result: the quiz saves its answers for this tab before it sends people here
import React from 'react'
import ReactDOM from 'react-dom/client'
import Result from './Result.jsx'
import '@fontsource/open-sauce-sans/latin-300.css'
import '@fontsource/open-sauce-sans/latin-400.css'
import '@fontsource/open-sauce-sans/latin-600.css'
import '@fontsource/open-sauce-sans/latin-700.css'
import '../shared/styles/global.css'
import '../shared/styles/hero.css'
import '../quiz/quiz.css'
import './result.css'

function savedAnswers() {
  try { return JSON.parse(sessionStorage.getItem('bld-quiz-answers')) || {} } catch { return {} }
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><Result answers={savedAnswers()} /></React.StrictMode>)
