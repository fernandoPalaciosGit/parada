/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig, runnerImport, type Plugin } from 'vite'

/** Escribe texto real en el HTML al compilar: muchos robots no ejecutan JavaScript. */
const entrada = (): Plugin => ({
  name: 'entrada',
  apply: 'build',
  async transformIndexHtml(html) {
    const { module } = await runnerImport<{ html: string }>('./src/prerender.tsx', { configFile: false, logLevel: 'error' })
    return html.replace('<!--entrada-->', () => module.html)
  },
})

/** Copia de la página con la vista previa del pétalo; Cloudflare la sirve en /petalo. */
const petalo = (): Plugin => ({
  name: 'petalo',
  apply: 'build',
  async closeBundle() {
    const { module } = await runnerImport<{ paginaPetalo: (html: string) => string }>('./src/compartir/petalo.ts', { configFile: false, logLevel: 'error' })
    await writeFile('dist/petalo.html', module.paginaPetalo(await readFile('dist/index.html', 'utf8')))
  },
})

export default defineConfig({
  plugins: [react(), entrada(), petalo()],
  test: { environment: 'jsdom' },
})
