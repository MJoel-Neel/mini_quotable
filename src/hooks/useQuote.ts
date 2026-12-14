import { useContext } from 'react'
import { QuoteContext } from '../context/quoteContext.ts'

export function useQuote() {
  const value = useContext(QuoteContext)
  if (!value) throw new Error('useQuote must be used inside <QuoteProvider>')
  return value
}
