import { Settings, ChevronDown } from "lucide-react"
import { useQuote } from "../hooks/quotesHook"
import { useEffect, useRef} from "react"

export default function QuoteGeneration() {
    const { isTagsAndAuthors, setModalVariant, fetchQuote, resetInterval, info, fetchInterval, setFetchInterval } = useQuote()
    

    const isMounted = useRef<boolean>(true)
    useEffect(() => {
        isMounted.current = true
        return () => { isMounted.current = false }
    }, [])
    

    const generateQuote = async () => {
        await new Promise(resolve => setTimeout(resolve, 500))
        if (isMounted && fetchQuote) await fetchQuote()
        if (resetInterval) resetInterval()
    }




    return <div className="flex justify-between gap-2 px-2">
        <div className="dropdown dropdown-open">
            <div tabIndex={0}
                role="button" className="btn m-1">
                <div className="flex gap-1 uppercase text-xs items-center font-bold">
                    <Settings size={15} />
                    Options
                    <ChevronDown size={15} />
                </div>
            </div>

            <ul tabIndex={-1} className="dropdown-content menu bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
                {isTagsAndAuthors && <li>
                    <div className="text-xs font-bold">
                        #Generate by
                    </div>

                        <span onClick={() => setModalVariant && setModalVariant('tag')}
                            className="mx-2 mb-2 cursor-pointer badge badge-soft badge-primary">Tag</span>

                        <span onClick={() => setModalVariant && setModalVariant('authorName')}
                            className="mx-2 mb-2 cursor-pointer badge badge-info badge-soft">author name</span>

       

                </li>}
                <li>
                     <div className="text-xs font-bold">
                        #Set interval
                    </div>
                    <select
                        onChange={(e) => setFetchInterval && isMounted && setFetchInterval(e.target.value as number | 'never')}
                        value={fetchInterval} className="mt-2 uppercase text-xs font-bold select">
                        <option disabled={true}>set interval</option>
                        <option value='never'>never</option>
                        <option value={60}>1 min</option>
                        <option value={120}>2 min</option>
                        <option value={180}>3 min</option>
                        <option value={300}>5 min</option>
                        <option value={600}>10 min</option>
                    </select>
                </li>
            </ul>
        </div>


        <div>
            <button onClick={generateQuote}
                className="uppercase text-xs btn btn-primary flex justify-between">
                generate new
                {info?.isLoading &&
                    <span className="loading loading-xs loading-spinner"></span>
                }
            </button>
        </div>
    </div>
}