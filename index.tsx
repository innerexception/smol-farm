import * as React from 'react'
import { createRoot } from 'react-dom/client'

import './src/styles/app.css'

import AppContainer from './src/AppContainer'

createRoot(document.getElementById('appRoot')).render(<AppContainer/>)