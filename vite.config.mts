import { defineConfig } from 'vite';
import vinext from 'vinext';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  environments: {
    rsc: {
      // The pinned runtime imports its generated manifests from the chunk directory.
      build: { rolldownOptions: { output: { chunkFileNames: '[name]-[hash].js' } } },
    },
  },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    }),
  ],
});
