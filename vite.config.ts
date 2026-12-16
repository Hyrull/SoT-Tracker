import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages can't send headers, so CSP goes in a meta tag.
// Build only: vite dev injects inline scripts for fast refresh and would break
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'", // React inline style={{}} props need this
  "img-src 'self' data: https://athenawebsiteassets-a9awftf5fyfxandj.b01.azurefd.net",
  "font-src 'self'",
  "connect-src 'self' https://backend.sot-tracker.com",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ')

const cspPlugin = (): Plugin => ({
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
      injectTo: 'head-prepend'
    }
  ]
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspPlugin()],
  base: "/"
})
