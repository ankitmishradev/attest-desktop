import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import { defineConfig, globalIgnores } from 'eslint/config';

const layerBoundary = (restrictions) => ['error', restrictions];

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
			'no-restricted-imports': layerBoundary({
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
			})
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
