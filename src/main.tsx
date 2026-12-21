import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource/noto-sans-ethiopic/400.css'
import '@fontsource/noto-sans-ethiopic/600.css'
import '@fontsource/noto-sans-ethiopic/700.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@fontsource-variable/open-sans'
import './index.css'
import App from './App'
import { DemoProvider } from './state/store'
import { AutoTranslate } from './i18n/autoTranslate'

document.documentElement.dataset.theme=localStorage.getItem('eea-one-theme')==='light'?'light':'dark'
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HashRouter><DemoProvider><AutoTranslate /><App /></DemoProvider></HashRouter></React.StrictMode>,
)
