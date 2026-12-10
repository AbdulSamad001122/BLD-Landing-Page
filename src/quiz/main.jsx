import React from 'react'
import ReactDOM from 'react-dom/client'
import Quiz from './Quiz.jsx'
import '@fontsource/open-sauce-sans/latin-300.css'
import '@fontsource/open-sauce-sans/latin-400.css'
import '@fontsource/open-sauce-sans/latin-600.css'
import '@fontsource/open-sauce-sans/latin-700.css'
import '../shared/styles/global.css' // brand tokens, buttons
import '../shared/styles/hero.css'   // background "blinds", same as the landing hero
import './quiz.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Quiz />
  </React.StrictMode>,
)
