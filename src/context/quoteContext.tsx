import React, { createContext, useCallback, useEffect, useState, useRef } from "react";
import type { QuoteContextValue, QuoteContent, FetchQuoteOptions, QuoteFetchInfo } from '../types.ts';
import { getHowManyApi, fetchAuthors, fetchTags, fetchRandomQuote, fetchQuoteByAuthorName, fetchQuoteByTag } from "../functions/quote.ts";

export const quoteContext = createContext<QuoteContextValue | null>(null);

const defaultOptions: FetchQuoteOptions = { filterName: 'random' };
const defaultInfo: QuoteFetchInfo = { isError: false, isLoading: false, error: '', isSuccess: false };



export default function QuoteContextProvider({ children }: React.PropsWithChildren) {
  const [quote, setQuote] = useState<QuoteContent | null>(null);
  const [fetchQuoteOptions, setFetchQuoteOptions] = useState<FetchQuoteOptions>(defaultOptions);
  const [quoteFetchInfo, setQuoteFetchInfo] = useState<QuoteFetchInfo>(defaultInfo);
  const [fetchingInterval, setFetchingInterval] = useState<number | 'never'>(60);
  const [allTags, setAllTags] = useState<string[] | []>([])
  const [allAuthors, setAllAuthors] = useState<string[] | []>([])
  const [variant, setVariant] = useState<'tag' | null | 'authorName'>(null)
  const [currentApi, setCurrentApi] = useState<number>(0)
  const [isTagsAndAuthors, setIsTagsAndAuthors] = useState<boolean>(false)

  const isMounted = useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);


  const updateFetchInfo = useCallback((updates: Partial<QuoteFetchInfo>) => {
    if (isMounted.current) {
      setQuoteFetchInfo((prev) => ({ ...prev, ...updates }));
    }
  }, []);

  const getNewQuote = useCallback(async () => {
    const filterName = fetchQuoteOptions.filterName || 'random';
    let result = null;
    updateFetchInfo({ isLoading: true, isSuccess: false, isError: false, error: '' });

    try {
      if (filterName === 'random') {
        result = await fetchRandomQuote(currentApi);
      } else if (filterName === 'authorName') {
        if (!fetchQuoteOptions.filterValue) {
          updateFetchInfo({ isLoading: false, error: 'Author name is required' });
          return;
        }
        result = await fetchQuoteByAuthorName(fetchQuoteOptions.filterValue, currentApi);
      } else if (filterName === 'tag') {
        if (!fetchQuoteOptions.filterValue) {
          updateFetchInfo({ isLoading: false, error: 'Tag is required' });
          return;
        }
        result = await fetchQuoteByTag(fetchQuoteOptions.filterValue, currentApi);
      }

      if (result) {
        if (result.isError) {
          if (currentApi < getHowManyApi().apiAvailable - 1) {
            setCurrentApi(prev => prev + 1);
          } else {
            setQuote({ content: "Keep going!", author: "Unknown", tags: [] });
            updateFetchInfo({ isLoading: false, isSuccess: true });
          }
          updateFetchInfo({ isLoading: false, isError: true, error: result.error, isSuccess: false });
          return;
        }

        if (result.data) {
          const data = result.data;
          const newQuote: QuoteContent = {
            content: data?.content || 'No content',
            author: data?.author || 'Unknown',
            tags: data?.tags || [],
          };

          if (isMounted.current) {
            setQuote(newQuote);
            updateFetchInfo({ isLoading: false, isSuccess: true, isError: false, error: '' });
          }

        } else {
          updateFetchInfo({ isLoading: false, isError: true, error: 'No data received', isSuccess: false });
        }

      } else {
        updateFetchInfo({ isLoading: false, isError: true, error: 'No result', isSuccess: false });
      }
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Unknown error';
      updateFetchInfo({ isLoading: false, isError: true, error, isSuccess: false });
    }
  }, [fetchQuoteOptions.filterName, fetchQuoteOptions.filterValue, updateFetchInfo, currentApi]);

  useEffect(() => {
    getNewQuote();
    if (fetchingInterval === 'never' || fetchingInterval < 60) return
    const timer = setInterval(() => {
      getNewQuote();
    }, fetchingInterval * 1000);

    return () => clearInterval(timer);
  }, [getNewQuote, fetchingInterval]);

  const getAuthorsTags = useCallback(async () => {
    if (!isTagsAndAuthors) return;
    if (!isMounted.current) return;
    updateFetchInfo({ isLoading: true });
    try {
      const authors = await fetchAuthors(currentApi)
      const tags = await fetchTags(currentApi)
      if (!isMounted.current) return;
      if (authors?.data && authors?.data instanceof Array) {
        setAllAuthors(authors.data)
      }
      if (tags?.data && tags.data instanceof Array) {
        setAllTags(tags?.data)
      }

      updateFetchInfo({ isLoading: false });
    } catch (e) {
      const error = e instanceof Error ? e.message : 'UNKNOWN ERROR'
      updateFetchInfo({ isLoading: false, isError: true, error, isSuccess: false, });
    }
  }, [currentApi, isTagsAndAuthors])

  useEffect(() => {
    getAuthorsTags()
  }, [getAuthorsTags, isTagsAndAuthors])

  useEffect(() => {
    const hasEndpoint = getHowManyApi()
      .apiDetails
      .find(A => A.index === currentApi)
      ?.hasEndpoint ?? false;
    setIsTagsAndAuthors(hasEndpoint);
  }, [currentApi])

  useEffect(() => {
    if (isTagsAndAuthors) return
    setFetchQuoteOptions(prev => ({ ...prev, filterName: 'random' }))
  }, [isTagsAndAuthors])



  const handleInterval = (newInterval: number | 'never') => {
    setFetchingInterval(newInterval);
  };

  const handleQuoteOptions = (newOptions: FetchQuoteOptions) => {
    setFetchQuoteOptions((prev) => ({ ...prev, ...newOptions }));
  };

  const contextValue: QuoteContextValue = {
    variant,
    allTags,
    allAuthors,
    setVariant,
    resetInterval: () => null,
    quote,
    options: fetchQuoteOptions,
    fetchInterval: fetchingInterval,
    handleQuoteOptions,
    getNewQuote,
    quoteFetchInfo,
    handleInterval,
    isTagsAndAuthors,
  };

  return (
    <quoteContext.Provider value={contextValue}>
      {children}
    </quoteContext.Provider>
  );
}