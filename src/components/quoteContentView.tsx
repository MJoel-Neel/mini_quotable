import { ClipboardList } from "lucide-react";
import { useQuote } from "../hooks/quotesHook.ts";
import { useEffect, useState } from "react";


const badgeStyle = ['primary', 'secondary', 'accent',
    'info', 'success', 'error', 'warning'];

export default function QuoteContentView() {
    const { quote, setOptions } = useQuote()
    const shuffleBadgeStyle = (badgeStyle: string[]) => {
        return badgeStyle[Math.ceil(Math.random() * badgeStyle.length)]
    }
    const switchTag = (tag: string) => {
        if (setOptions) setOptions({ filterName: 'tag', filterValue: tag })
    }
    const [copy, setCopy] = useState<boolean>(false)
    useEffect(() => {
        if (!copy) return;
        const timer = setInterval(() => setCopy(false), 2000)
        return () => clearInterval(timer)
    }, [copy])
   
    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopy(true)
        } catch (error) {
            setCopy(false)
        }
    };



return <div className="bg-base-200 px-3 
    ring ring-base-300 rounded py-3 ">

    <div className="m-auto mb-3 min-h-20 rounded-2xl bg-base-300 p-1">
        <div className="textarea w-full relative bg-base-200" >
            <span className="absolute top-2 text-neutral-400 underline">#Content : </span>
            <div className="indent-20 text-base-content ">
                {quote?.content}
            </div>
            <span className="absolute bottom-2 right-2 
                text-neutral-400 underline">
                {copy ? <span className="text-xl">
                    🎉
                </span> : <ClipboardList size={30} 
                className="cursor-pointer"
                onClick={() => quote?.content && handleCopy(quote?.content)}
                />}
            </span>
        </div>
    </div>


    <div>
        <label htmlFor="" className="input">
            <span className="text-neutral-400">
                #author
            </span>
            <input type="text" className="ghost text-base-content" defaultValue={quote?.author} disabled />
        </label>
    </div>

    <div>
        <div className="py-2 pl-2 relative gap-3 flex">
            <span className="text-neutral-400">
                #Tags
            </span>

            <div className="w-full flex gap-2 flex-wrap">
                {quote?.tags.map((tag, i) => (
                    <div key={i} onClick={() => switchTag(tag)}
                        className={`cursor-pointer badge badge-soft badge-${shuffleBadgeStyle(badgeStyle)}`}>{tag}</div>
                ))
                }
            </div>


        </div>
    </div>
</div>
}