export default {
	'*.{ts,tsx}': ['eslint --fix --max-warnings 0', 'prettier --write'],
	'*.{json,json5,md,yml,yaml,css,html,mjs}': ['prettier --write']
};
