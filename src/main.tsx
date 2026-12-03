import { createRoot } from 'react-dom/client'
import { Dashboard } from './Dashboard'
import { Pet } from './Pet'
import './style.css'

// 같은 화면 묶음을 펫 창(#pet)과 대시보드가 함께 쓴다
const isPet = location.hash === '#pet'
document.documentElement.classList.toggle('is-pet', isPet)
createRoot(document.getElementById('root')!).render(isPet ? <Pet /> : <Dashboard />)
