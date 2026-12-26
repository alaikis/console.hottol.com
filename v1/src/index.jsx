import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles/design-tokens.css'
import './index.css'
import App from './App'
import * as serviceWorker from './serviceWorker'
import 'antd/dist/reset.css'

const rootElement = document.getElementById('root')
const root = ReactDOM.createRoot(rootElement)
root.render(<App />)

serviceWorker.unregister()
