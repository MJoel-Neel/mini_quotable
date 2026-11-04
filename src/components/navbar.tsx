import { Link } from "react-router-dom";
import { Moon, } from "lucide-react";
import type { Theme } from "../types.ts";



import { useEffect, useState } from "react";
const defaultTheme: Theme[] = ['light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave', 'retro', 'cyberpunk',
    'valentine', 'halloween', 'garden', 'forest', 'aqua', 'lofi', 'pastel', 'fantasy', 'wireframe', 'black',
    'luxury', 'dracula', 'cmyk', 'autumn', 'business', 'acid', 'lemonade', 'night', 'coffee', 'winter', 'dim',
    'nord', 'sunset']

const THEME_LOCAL_STORAGE_KEY = 'mini-quotable-theme'

export default function Navbar() {
    const [theme, setTheme] = useState<Theme>(() => {
        if (window === undefined) return 'light';
        const saved: Theme = localStorage.getItem(THEME_LOCAL_STORAGE_KEY) as Theme
        return saved ?? 'light'
    })

    const handleThemeChange = (value: Theme) => {
        setTheme(value)
    }
    useEffect(() => {
        const root = document.documentElement
        root.dataset.theme = theme
        localStorage.setItem(THEME_LOCAL_STORAGE_KEY, theme)
    }, [theme])

    return <div className="flex justify-between md:px-20
        navbar bg-base-100 shadow-sm px-3">
        <div className="">
            <Link to='/' className="text-primary flex gap-1
            place-items-center font-bold text-lg">
                <div className="w-5 h-5">
                    <img src="/ico.webp" 
                    className="w-full h-full object-cover"
                    loading="lazy" alt="" />
                </div>
                <span className="uppercase text-sm">
                     MiniQuotable
                </span>
               </Link>
        </div>

        <div className="menu menu-horizontal px-1 gap-2">
            <div className="join ">
                <button className="btn join-item"><Moon strokeWidth={0.7} /></button>
                <select value={theme}
                    onChange={(e) => handleThemeChange(e.target.value as Theme)}
                    className="uppercase text-xs select select-ghost join-item ring-1 ring-neutral-300 rounded">
                    <option disabled={true}>Pick a theme</option>
                    {defaultTheme.map((t, i) => {
                        return <option key={i} className="uppercase text-xs "> {t} </option>
                    })
                    }
                </select>
            </div>
        </div>
    </div >
}