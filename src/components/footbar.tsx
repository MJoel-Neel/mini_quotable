export default function Footbar() {
    return <div className="flex justify-center  w-full
    navbar bg-base-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] px-3">
        
        <div className="text-sm grid place-items-center w-full gap-1">
            <div className="flex gap-2 flex-wrap
          justify-center items-center">
                <span> &copy; 2026 </span>
                <div className="h-4 w-4">
                    <img src="/ico.webp" alt=""
                        className="h-full w-full object-cover" />
                </div>
                <span className="text-xs uppercase" >Miniquotable</span>
                <span>All right reserved</span>
            </div>
            <div className="flex gap-1 flex-wrap  justify-center">
               <span> Powered by :  </span> 
                <cite className="text-center"> QuoteSlate, quotable, allinoneapi, dummyjson </cite>
            </div>
        </div>
    </div>
}