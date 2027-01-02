import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { siteMetadata } from './src/lib/siteMetadata.ts'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'portfolio-sharing-metadata',
      transformIndexHtml: () => siteMetadata(loadEnv(mode, process.cwd(), '')),
    },
  ],
}))
