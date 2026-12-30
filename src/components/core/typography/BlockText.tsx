import { useEffect, useRef, useState } from 'react';
import { Box, Button, Tooltip } from '@mui/material';

/**
 * Boxed monospace text for snippets such as paths, IDs or log lines.
 * Surrounding whitespace is trimmed. With `enableCopy` a small button copies
 * the text to the clipboard and briefly shows "Copied".
 *
 * @example
 * <BlockText text={filePath} enableCopy dense />
 */
export const BlockText = ({
	text,
	dense,
	enableCopy
}: {
	text: string;
	dense?: boolean;
	enableCopy?: boolean;
}) => {
	const [isCopied, setIsCopied] = useState(false);
	const [isCopying, setIsCopying] = useState(false);
	const copiedTimeoutRef = useRef<number | null>(null);
	const trimmedText = text.trim();

	useEffect(() => {
		return () => {
			if (copiedTimeoutRef.current) {
				window.clearTimeout(copiedTimeoutRef.current);
			}
		};
	}, []);

	const handleCopy = async () => {
		if (!trimmedText || isCopying) {
			return;
		}

		try {
			setIsCopying(true);
			await navigator.clipboard.writeText(trimmedText);

			if (copiedTimeoutRef.current) {
				window.clearTimeout(copiedTimeoutRef.current);
			}

			setIsCopied(true);
			copiedTimeoutRef.current = window.setTimeout(() => {
				setIsCopied(false);
				copiedTimeoutRef.current = null;
			}, 1200);
		} catch {
			// Intentionally no-op: copy availability depends on browser context.
		} finally {
			setIsCopying(false);
		}
	};

	return (
		<Box
			sx={{
				position: 'relative',
				px: dense ? 1 : 2,
				py: dense ? 0.25 : 1.4,
				borderRadius: (t) => `${t.shape.borderRadius}px`,
				fontSize: 12,
				fontFamily: 'monospace',
				border: (t) => `1px solid ${t.palette.divider}`,
				color: (t) => t.palette.text.secondary,
				bgcolor: (t) => t.palette.background.paper,
				overflow: 'hidden'
			}}
		>
			{enableCopy && (
				<Tooltip title={isCopied ? 'Copied' : 'Copy text'}>
					<Button
						size="small"
						onClick={() => void handleCopy()}
						disabled={isCopying}
						sx={{
							position: 'absolute',
							top: 0,
							right: 0,
							minWidth: 0,
							px: dense ? 0.75 : 1,
							py: dense ? 0.25 : 0.35,
							borderRadius: 0,
							borderTopRightRadius: 4,
							borderBottomLeftRadius: 4,
							borderLeft: 1,
							borderBottom: 1,
							borderColor: 'divider',
							bgcolor: 'background.paper',
							color: isCopied ? 'success.main' : 'text.secondary',
							fontSize: 11,
							fontWeight: 700,
							lineHeight: 1,
							textTransform: 'none'
						}}
					>
						{isCopied ? 'Copied' : 'Copy'}
					</Button>
				</Tooltip>
			)}

			{trimmedText}
		</Box>
	);
};
