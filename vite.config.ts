import { copyFileSync } from "fs"
import path from "path"
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { ROOM_IDS } from './src/prototype/rooms/roomIds'

/** The host serves /excel from excel.html. 404.html catches typos and shows the doors. */
function roomPages(): Plugin {
  let out = ""
  return {
    name: "room-pages",
    apply: "build",
    configResolved(config) { out = path.resolve(config.root, config.build.outDir) },
    closeBundle() {
      for (const page of [...ROOM_IDS, "404"]) copyFileSync(path.join(out, "index.html"), path.join(out, `${page}.html`))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      include: "**/*.tsx",
    }),
    tailwindcss(),
    roomPages(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
