import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readSupabaseConfig } from './server/auth.js';
import { extractPlugin } from './server/extractPlugin.js';

const PORT = 5173;

export default defineConfig(({ mode }) => ({
  plugins: [react(), extractPlugin(readSupabaseConfig(loadEnv(mode, process.cwd(), '')))],
  server: { port: PORT, strictPort: true },
  preview: { port: PORT, strictPort: true },
}));
