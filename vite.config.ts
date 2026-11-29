import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { extractPlugin } from './server/extractPlugin.ts';

const PORT = 5173;

export default defineConfig({
  plugins: [react(), extractPlugin()],
  server: { port: PORT, strictPort: true },
  preview: { port: PORT, strictPort: true },
});
