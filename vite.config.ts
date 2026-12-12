import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Laluan relatif: berfungsi di github.io/<repo>/ dan di domain sendiri.
  base: './',
  plugins: [react(), tailwindcss()],
});
