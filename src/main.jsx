import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import FlightSearch from '../components/FlightSearch.jsx'
import ApiTester from '../components/apitester.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FlightSearch/>
    {/* <ApiTester/> */}
  </StrictMode>,
)
