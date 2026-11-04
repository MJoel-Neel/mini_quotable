export interface QuoteContent {
    content: string;
    author: string;
    tags: string[];
}
export interface FetchQuoteOptions {
    filterName: 'random' | 'authorName' | 'tag';
    filterValue?: string;
}
export type ModalVariant = null | 'tag' | 'authorName'
export interface QuoteContextValue {
    variant: ModalVariant;
    setVariant: (variant : ModalVariant) => void;
    allAuthors: string[] | [];
    allTags: string[] | [];
    resetInterval: () => void,
    quote: QuoteContent | null;
    options: FetchQuoteOptions | null;
    getNewQuote: () => void;
    quoteFetchInfo: QuoteFetchInfo;
    fetchInterval: number | 'never';
    handleInterval: (newInterval : number | 'never') => void,
    handleQuoteOptions: (options: FetchQuoteOptions) => void
    isTagsAndAuthors: boolean
}

export interface QuoteFetchInfo {
    isLoading: boolean;
    isError: boolean;
    isSuccess: boolean;
    error?: string;
}

export type Theme = 'light' | 'dark' | 'cupcake' | 'bumblebee' | 'emerald' | 'corporate' | 'synthwave' | 'retro' | 'cyberpunk' |
'valentine' | 'halloween' | 'garden' | 'forest' | 'aqua' | 'lofi' | 'pastel' | 'fantasy' | 'wireframe' | 'black' |
'luxury' | 'dracula' | 'cmyk' | 'autumn' | 'business' | 'acid' | 'lemonade' | 'night' | 'coffee' | 'winter' | 'dim' |
'nord' | 'sunset';