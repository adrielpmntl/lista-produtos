import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { extractPlugin } from './server/extractPlugin.ts';

export default defineConfig({
  plugins: [react(), extractPlugin()],
});
