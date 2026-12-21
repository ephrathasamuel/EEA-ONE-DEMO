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

let theme='dark';try{if(localStorage.getItem('eea-one-theme')==='light')theme='light'}catch{/* storage blocked */}
document.documentElement.dataset.theme=theme
const crash=(e:unknown)=>{const w=window as unknown as {__eeaCrash?:(m:string)=>void};setTimeout(()=>w.__eeaCrash?.(e instanceof Error?(e.stack||e.message):String(e)),50)}
ReactDOM.createRoot(document.getElementById('root')!,{onUncaughtError:crash}).render(
  <React.StrictMode><HashRouter><DemoProvider><AutoTranslate /><App /></DemoProvider></HashRouter></React.StrictMode>,
)
