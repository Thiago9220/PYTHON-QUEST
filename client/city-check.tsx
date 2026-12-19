import React from "react"
import ReactDOM from "react-dom/client"
import { GameProvider } from "./src/contexts/GameContext"
import { AuthProvider } from "./src/contexts/AuthContext"
import { LanguageProvider } from "./src/contexts/LanguageContext"
import { ThemeProvider } from "./src/contexts/ThemeContext"
import { PomodoroProvider } from "./src/contexts/PomodoroContext"
import WorldMap from "./src/pages/WorldMap"
import { CityMap } from "./src/components/CityMap"
import { WORLDS } from "./src/lib/challenges"
import { getSectorCode } from "./src/lib/operations"
import './src/index.css'
const sectors=WORLDS.map((w,i)=>({id:w.id,title:w.title,code:getSectorCode(w.id),status:'restored',started:true,state:'restored',statusLabel:'',progress:1}))
ReactDOM.createRoot(document.getElementById('root')!).render(<ThemeProvider defaultTheme="dark"><LanguageProvider><AuthProvider><GameProvider><PomodoroProvider>
{location.search.includes('lit')?<CityMap sectors={sectors} label="Mapa" selectedId={sectors[0].id} onSelect={()=>{}}/>:<WorldMap/>}
</PomodoroProvider></GameProvider></AuthProvider></LanguageProvider></ThemeProvider>)
