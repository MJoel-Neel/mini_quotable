export interface Quote {
  content: string
  author: string
  tags: string[]
}

export type QuoteFilter =
  | { type: 'random' }
  | { type: 'tag'; value: string }
  | { type: 'author'; value: string }

export type SourceId = 'quoteslate' | 'dummyjson' | 'allinoneapi' | 'reserve'

export interface SourcedQuote extends Quote {
  source: SourceId
}
