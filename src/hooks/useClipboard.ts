export const useClipboard = () => {
	const copy = async (content: string) => {
		if (!content) {
			return false;
		}

		try {
			await navigator.clipboard.writeText(content);
			return true;
		} catch {
			return false;
		}
	};

	return { copy };
};
