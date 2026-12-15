import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { devProxy } from './vite/devProxy.ts'
import { pwa } from './vite/pwa.ts'
import { seo } from './vite/seo.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl =
    env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`)

  return {
    plugins: [react(), tailwindcss(), seo(siteUrl), pwa(), devProxy()],
  }
})
