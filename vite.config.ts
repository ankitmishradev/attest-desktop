import { defineConfig } from 'vite';
import path from 'node:path';
import electron from 'vite-plugin-electron/simple';
import react from '@vitejs/plugin-react';

const alias = {
	'@/src': path.join(__dirname, 'src'),
	'@/shared': path.join(__dirname, 'shared'),
	'@/electron': path.join(__dirname, 'electron')
};

const electronBuild = {
	resolve: { alias },
	build: { outDir: 'dist/electron', emptyOutDir: false }
};

export default defineConfig({
	resolve: { alias },
	build: { outDir: 'dist/client', emptyOutDir: true },
	plugins: [
		react(),
		electron({
			main: {
				entry: 'electron/main.ts',
				vite: electronBuild
			},
			preload: {
				input: path.join(__dirname, 'electron/preload.ts'),
				vite: {
					...electronBuild,
					build: {
						...electronBuild.build,
						rollupOptions: {
							output: {
								format: 'cjs',
								entryFileNames: 'preload.cjs'
							}
						}
					}
				}
			},
			renderer: process.env.NODE_ENV === 'test' ? undefined : {}
		})
	]
});
