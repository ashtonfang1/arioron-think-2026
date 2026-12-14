import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The preview host changes with the workspace. Take it from the process env
// so no hostname needs to be committed. No Node types needed.
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const allowedHosts = (env.PREVIEW_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((h: string) => h.trim())
  .filter((h: string) => h.length > 0);

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', port: 3000, allowedHosts },
  preview: { host: '0.0.0.0', port: 3000, allowedHosts },
});
