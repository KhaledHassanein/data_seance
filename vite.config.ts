// Local-only development and static output; no runtime server or paid APIs.
import { defineConfig } from 'vite';
export default defineConfig({ server: { host: '127.0.0.1', port: 5173, strictPort: true } });
