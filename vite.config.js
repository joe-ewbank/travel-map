// Vite is the dev server + build tool. The React plugin teaches it
// how to understand JSX (the HTML-looking syntax inside .jsx files).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
