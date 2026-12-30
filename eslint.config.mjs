import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import { defineConfig, globalIgnores } from 'eslint/config';

const layerBoundary = (restrictions) => ['error', restrictions];

const noElectron = {
	paths: [
		{
			name: 'electron',
			message:
				'The client must not use Electron directly. Go through window.api.'
		}
	],
	patterns: [
		{
			group: ['@/electron', '@/electron/*', '**/electron/**'],
			message:
				'The client must not import from electron/. Use @/shared contracts.'
		}
	]
};

const deepRelativeImport = {
	group: ['../../*'],
	message:
		'Import across folders with the @/src alias; use relative paths only within the same folder or its parent.'
};

const deepAliasImport = {
	group: ['@/src/*/*/*'],
	message:
		'Import the module barrel (@/src/<area>/<module>), not files or folders inside it.'
};

/** Sibling folders are imported through their barrel: `../inputs`, never `../inputs/TextField`. */
const siblingInternals = {
	group: ['../*/*'],
	message:
		'Import a sibling folder through its index (../folder), not its files.'
};

/** Container folders have no barrel; import one level inside them. */
const containerPaths = ['components', 'hooks', 'services', 'pages'].map(
	(name) => ({
		name: `@/src/${name}`,
		message: `src/${name}/ has no index. Import @/src/${name}/<module>.`
	})
);

/** Layers a `src` folder must not depend on, so dependencies only point one way. */
const clientLayer = (blocked, extraPaths = []) =>
	layerBoundary({
		paths: [...noElectron.paths, ...containerPaths, ...extraPaths],
		patterns: [
			...noElectron.patterns,
			deepRelativeImport,
			siblingInternals,
			deepAliasImport,
			...blocked.map((layer) => ({
				group: [`@/src/${layer}`, `@/src/${layer}/*`],
				message: `This folder must not import from src/${layer}/.`
			}))
		]
	});

export default defineConfig([
	globalIgnores(['dist/**', 'dist-ssr/**', 'release/**', 'output/**']),

	{
		linterOptions: {
			reportUnusedDisableDirectives: 'error'
		}
	},

	{
		files: ['**/*.{ts,tsx}'],
		extends: [
			js.configs.recommended,
			tseslint.configs.recommendedTypeChecked,
			tseslint.configs.stylistic
		],
		languageOptions: {
			ecmaVersion: 2022,
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname
			}
		},
		rules: {
			// Correctness and safety
			eqeqeq: ['error', 'always', { null: 'ignore' }],
			'no-var': 'error',
			'prefer-const': 'error',
			'no-eval': 'error',
			'no-implied-eval': 'error',
			'no-new-func': 'error',
			'no-throw-literal': 'error',
			'no-return-await': 'off',
			'@typescript-eslint/return-await': ['error', 'in-try-catch'],
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-misused-promises': 'error',
			'@typescript-eslint/only-throw-error': 'error',
			'@typescript-eslint/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					varsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_'
				}
			],

			// Consistency
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{ prefer: 'type-imports', fixStyle: 'inline-type-imports' }
			],
			'@typescript-eslint/consistent-type-definitions': 'off',
			'@typescript-eslint/no-import-type-side-effects': 'error'
		}
	},

	{
		files: ['src/**/*.{ts,tsx}'],
		extends: [reactHooks.configs.flat.recommended],
		plugins: { 'react-refresh': reactRefresh },
		languageOptions: { globals: globals.browser },
		rules: {
			'react-refresh/only-export-components': [
				'warn',
				{ allowConstantExport: true }
			],
			'no-console': 'error',
			'no-restricted-imports': clientLayer([])
		}
	},

	// services/ is plain TypeScript: no React, no hooks, no UI, no store.
	{
		files: ['src/services/**/*.ts'],
		rules: {
			'no-restricted-imports': clientLayer(
				['hooks', 'components', 'layout', 'pages', 'store'],
				[
					{
						name: 'react',
						message: 'services/ must stay free of React.'
					},
					{
						name: '@tanstack/react-query',
						message: 'services/ must stay free of React.'
					}
				]
			)
		}
	},

	// store/ owns state only. Its own folder structure may use deep relative paths.
	{
		files: ['src/store/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': layerBoundary({
				paths: [...noElectron.paths, ...containerPaths],
				patterns: [
					...noElectron.patterns,
					deepAliasImport,
					...['hooks', 'components', 'layout', 'pages'].map(
						(layer) => ({
							group: [`@/src/${layer}`, `@/src/${layer}/*`],
							message: `store/ must not import from src/${layer}/.`
						})
					)
				]
			})
		}
	},

	// hooks/ may use services and the store, but never layout or pages.
	{
		files: ['src/hooks/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': clientLayer(['layout', 'pages'])
		}
	},

	// An index.ts only re-exports; real code lives in named files.
	{
		files: ['src/**/index.ts'],
		rules: {
			'no-restricted-syntax': [
				'error',
				{
					selector:
						'Program > :not(ExportAllDeclaration, ExportNamedDeclaration)',
					message: 'index.ts may only contain export statements.'
				},
				{
					selector: 'ExportNamedDeclaration[declaration]',
					message:
						'index.ts must re-export from other files, not declare code.'
				}
			]
		}
	},

	{
		files: ['electron/**/*.ts'],
		languageOptions: { globals: globals.node },
		rules: {
			'no-console': 'error',
			'no-restricted-imports': layerBoundary({
				patterns: [
					{
						group: ['@/src', '@/src/*', '**/src/**'],
						message: 'electron/ must not import from src/.'
					}
				]
			})
		}
	},

	{
		files: ['shared/**/*.ts'],
		languageOptions: { globals: { ...globals.node, ...globals.browser } },
		rules: {
			'no-console': 'error',
			'no-restricted-imports': layerBoundary({
				paths: [
					{
						name: 'electron',
						message: 'shared/ must stay environment-neutral.'
					},
					{
						name: 'react',
						message: 'shared/ must stay environment-neutral.'
					}
				],
				patterns: [
					{
						group: [
							'@/src',
							'@/src/*',
							'@/electron',
							'@/electron/*',
							'**/src/**',
							'**/electron/**'
						],
						message: 'shared/ must not depend on src/ or electron/.'
					}
				]
			})
		}
	},

	{
		files: ['**/*.d.ts'],
		rules: {
			// Ambient global declarations must use import() to stay global.
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{ disallowTypeAnnotations: false }
			]
		}
	},

	{
		files: ['*.config.{ts,mjs}'],
		languageOptions: { globals: globals.node }
	},

	// Keep last: turns off rules that conflict with Prettier and reports formatting.
	prettierRecommended
]);
