import { useContext } from "react"
import { quoteContext } from "../context/quoteContext.tsx"
 
export function useQuote () {
    const Q = useContext(quoteContext) 
    return {
        allTags: Q?.allTags,
        allAuthors: Q?.allAuthors,
        modalVariant: Q?.variant,
        setModalVariant: Q?.setVariant,
        resetInterval: Q?.resetInterval,
        quote : Q?.quote,
        fetchQuote: Q?.getNewQuote,
        setFetchInterval: Q?.handleInterval,
        fetchInterval: Q?.fetchInterval,
        options: Q?.options,
        info: Q?.quoteFetchInfo,
        setOptions: Q?.handleQuoteOptions ,
        isTagsAndAuthors: Q?.isTagsAndAuthors   
    }
}