import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
// Open Sauce Sans, self-hosted via Fontsource (not on Google Fonts)
import '@fontsource/open-sauce-sans/latin-300.css' // Light: split-version story heading
import '@fontsource/open-sauce-sans/latin-400.css'
import '@fontsource/open-sauce-sans/latin-400-italic.css'
import '@fontsource/open-sauce-sans/latin-600.css'
import '@fontsource/open-sauce-sans/latin-600-italic.css'
import '@fontsource/open-sauce-sans/latin-700.css'
import '@fontsource/open-sauce-sans/latin-700-italic.css'
import '@fontsource/open-sauce-sans/latin-800.css'
import '@fontsource/open-sauce-sans/latin-800-italic.css'
import '@fontsource/open-sauce-sans/latin-900.css' // Black: hero headline
import '../shared/styles/global.css'
import '../shared/styles/hero.css'
import './styles/logos.css'
import './styles/testimonials.css'
import './styles/story.css'
import './styles/method.css'
import './styles/bio.css'
import './styles/quizshows.css'
import './styles/finalcta.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
