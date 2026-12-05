import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function syncDocsPlugin(): Plugin {
  return {
    name: 'sync-docs-bundle',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const docsDir = path.resolve(__dirname, 'docs');
      const distAssetsDir = path.join(distDir, 'assets');
      const docsAssetsDir = path.join(docsDir, 'assets');
      const distIndex = path.join(distDir, 'index.html');
      if (!fs.existsSync(distIndex)) return;

      fs.rmSync(docsDir, { recursive: true, force: true });
      fs.mkdirSync(docsAssetsDir, { recursive: true });
      fs.copyFileSync(distIndex, path.join(docsDir, 'index.html'));
      fs.copyFileSync(distIndex, path.join(docsDir, '404.html'));
      fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');

      if (fs.existsSync(distAssetsDir)) {
        for (const entry of fs.readdirSync(distAssetsDir, { withFileTypes: true })) {
          if (entry.isFile()) {
            fs.copyFileSync(
              path.join(distAssetsDir, entry.name),
              path.join(docsAssetsDir, entry.name)
            );
          }
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [react(), tailwindcss(), syncDocsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 950,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

