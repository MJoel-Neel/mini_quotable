import { useEffect, useState } from "react"
import { safeParseJSON } from "../functions/jsonChecker"
import { useQuote } from "../hooks/quotesHook"
import { motion } from "motion/react"

export default function QuoteError() {
    const { info } = useQuote()
    const [localErorMessage, setLocalErorMessage] = useState<string | null>(null)
    
    useEffect(() => {
        if (!info?.isError) {
            setLocalErorMessage(null)
            return
        }

        if (info?.error) {
            const error = safeParseJSON(info?.error)
            if (error.isJSON) {
                if (error.parsed?.code === 404 || error.parsed?.message === '') setLocalErorMessage('An Error Occured')
                else setLocalErorMessage(error.parsed.message)
            } else {
                (error.raw !== '') && setLocalErorMessage(error.raw)
            }
        }

    }, [info?.error])

    useEffect(() => {
        if (!localErorMessage) return
       const t = setTimeout(() => setLocalErorMessage(null), 3000)
        return () => clearTimeout(t)
    }, [localErorMessage])

    if (!localErorMessage) return null;
    return (<motion.div 
        layout
        exit={{top: -10, opacity:0, scale: 0.3, }}
        initial={{top: -10, opacity:0, scale: 0.3}}
        animate={{top: 5, opacity:1, scale: 1}}
        transition={{ duration: 0.3 }}
        role="alert" className="alert fixed top-3
    left-1/2 -translate-x-1/2 w-10/11 z-50">


        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="stroke-current text-info h-6 w-6 shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <span className="font-bold text-xs"> {localErorMessage} </span>
    </motion.div>)
}