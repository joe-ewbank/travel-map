// Vite is the dev server + build tool. The React plugin teaches it
// how to understand JSX (the HTML-looking syntax inside .jsx files).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site from a sub-folder:
  //   https://<username>.github.io/travel-map/
  // so every file link must start with /travel-map/. If you rename the
  // GitHub repo, change this to match the new name.
  base: '/travel-map/',
});
