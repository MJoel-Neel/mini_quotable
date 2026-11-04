import Navbar from './navbar'
import Footbar from './footbar'
import QuoteContentView from './quoteContentView'
import QuoteGeneration from './quoteGeneration'
import ProgressionBar from './progressionBar'
import QuoteModal from './quoteModal'
import QuoteError from './quoteError'
import { useQuote } from '../hooks/quotesHook'
import { AnimatePresence } from "motion/react"

export default function QuoteInterface() {
    const { info } = useQuote()

    return <div className='relative
    min-h-screen h-fit'>
        <AnimatePresence initial={false}>
            {info?.isError && <QuoteError key='error' />}
        </AnimatePresence>

        <div>
            <QuoteModal />
        </div>
        <header>
            <Navbar />
        </header>

        <main className='shadow-sm shadow-amber-50 md-text-2xl max-w-200 m-auto
        mt-10 w-9/10 pb-80'>
            <div className="mb-5">
                <QuoteContentView />
            </div>
            <div className='mt-5 mb-10'>
                <ProgressionBar />
            </div>

            <div>
                <QuoteGeneration />
            </div>

        </main>


        <footer className='absolute bottom-0 w-full'>
            <Footbar />
        </footer>
    </div>
}