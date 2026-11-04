import { Route, BrowserRouter, Routes, Navigate } from "react-router-dom"
import  QuoteInterface  from './components/quoteInterface.tsx'
import QuoteContextProvider from './context/quoteContext.tsx'

function App() {

  return <QuoteContextProvider>
     <BrowserRouter>
    <Routes>
      <Route path="/" element={<QuoteInterface />} />
      <Route path="*" element={<Navigate to='/' />} />
    </Routes>
  </BrowserRouter>
  </QuoteContextProvider>

}

export default App
