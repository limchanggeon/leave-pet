import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 상대 경로: Electron(file://)과 Capacitor 안에서도 그대로 열린다
export default defineConfig({ base: './', plugins: [react()] })
