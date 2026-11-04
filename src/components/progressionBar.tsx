import { useEffect, useRef, useState } from "react";
import { useQuote } from "../hooks/quotesHook.ts";

export default function ProgressionBar() {
  const { fetchQuote ,resetInterval, fetchInterval } = useQuote();
  const maxInterval: number = (fetchInterval && fetchInterval !== 'never') ? fetchInterval : 0;

  const [value, setValue] = useState(0);

  useEffect(() => {
    setValue(0);
  }, [maxInterval, resetInterval]);

  useEffect(() => {
    if(maxInterval <= 0) return

    const timer = setInterval(() => {
      setValue((prev) => {
        const next = prev + 1;
        return next > maxInterval ? maxInterval : next;
      });
    }, 1000);

     if(maxInterval === value && fetchQuote) {
        fetchQuote()
    }
    return () => clearInterval(timer);
  }, [maxInterval, value]); 

  return (
    <div className="flex justify-center mt-5">
      <progress
        value={value}
        max={maxInterval}
        className="progress progress-primary w-56"
      ></progress>
    </div>
  );
}