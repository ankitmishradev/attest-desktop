export default {
	'*.{ts,tsx}': ['npm run lint:fix', 'npm run format'],
	'*.{json,json5,md,yml,yaml,css,html,mjs}': ['npm run format']
};
