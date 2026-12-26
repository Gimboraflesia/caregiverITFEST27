import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages menyajikan situs dari subfolder nama repo.
export default defineConfig({ base: '/caregiverITFEST27/', plugins: [react()] });
