import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  site: 'https://www.ukiryu.com',
  output: 'static',
  // SPA-era convenience route: /register/<tool> was a shortcut for the
  // canonical /register/tools/<tool> page. Static output emits a
  // meta-refresh page per generated tool (the destination route supplies
  // getStaticPaths).
  redirects: {
    '/register/[toolName]': '/register/tools/[toolName]',
  },
  integrations: [
    vue({
      template: {
        compilerOptions: {
          whitespace: 'preserve',
        },
      },
    }),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
  },
})
