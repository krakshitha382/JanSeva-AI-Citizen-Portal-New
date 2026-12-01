
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'

const isProduction = process.env.NODE_ENV === 'production'

const httpsConfig =
  !isProduction &&
  fs.existsSync('../certs/janseva-key.pem') &&
  fs.existsSync('../certs/janseva-cert.pem')
    ? {
        key: fs.readFileSync('../certs/janseva-key.pem'),
        cert: fs.readFileSync('../certs/janseva-cert.pem'),
      }
    : undefined

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    ...(httpsConfig ? { https: httpsConfig } : {}),
  },
})
