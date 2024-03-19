import React from 'react'
import ReactDOM from 'react-dom'
import './index.css'
import App from './App'
import * as serviceWorker from './serviceWorker'
import 'antd/dist/antd.min.css'
import { DevSupport } from '@react-buddy/ide-toolbox'
import ComponentPreviews from './dev/previews'
import { useInitial } from './dev'

React.sidewidth = '46px'
ReactDOM.render(
  <DevSupport ComponentPreviews={ComponentPreviews}
              useInitialHook={useInitial}
  >
    <App />
  </DevSupport>,
  document.getElementById('root')
)

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister()
