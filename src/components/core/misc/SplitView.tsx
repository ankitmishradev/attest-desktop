import { Box, Stack } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { SplitViewProps } from './types';

export const SplitView = ({
	orientation,
	items,
	applyOn,
	minSize,
	defaultSize,
	maxSize
}: SplitViewProps) => {
	const containerRef = useRef<HTMLDivElement>(null);

	const [size, setSize] = useState(defaultSize);
	const [previewSize, setPreviewSize] = useState(defaultSize);

	const latestPreviewSize = useRef(defaultSize);
	const isDragging = useRef(false);
	const startPointer = useRef(0);
	const startSize = useRef(0);

	const isVertical = orientation === 'vertical';

	const displaySize = useMemo(
		// eslint-disable-next-line react-hooks/refs
		() => (isDragging.current ? previewSize : size),
		[previewSize, size]
	);

	const handleMouseDown = (e: React.MouseEvent) => {
		isDragging.current = true;
		startPointer.current = isVertical ? e.clientY : e.clientX;
		startSize.current = size;

		document.body.style.userSelect = 'none';
		document.body.style.cursor = isVertical ? 'row-resize' : 'col-resize';
	};

	useEffect(() => {
		const handleMouseMove = (e: MouseEvent) => {
			if (!isDragging.current) return;

			const currentPointer = isVertical ? e.clientY : e.clientX;
			const rawDelta = currentPointer - startPointer.current;
			const delta = applyOn === 0 ? rawDelta : -rawDelta;

			const nextSize = Math.max(
				minSize,
				Math.min(maxSize, startSize.current + delta)
			);

			latestPreviewSize.current = nextSize;
			setPreviewSize(nextSize);
		};

		const handleMouseUp = () => {
			if (!isDragging.current) return;

			isDragging.current = false;
			setSize(latestPreviewSize.current);

			document.body.style.userSelect = '';
			document.body.style.cursor = '';
		};

		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);

		return () => {
			window.removeEventListener('mousemove', handleMouseMove);
			window.removeEventListener('mouseup', handleMouseUp);
		};
	}, [applyOn, isVertical, maxSize, minSize]);

	const getResizableSx = (index: 0 | 1) => ({
		position: 'relative',
		overflow: 'auto',
		flexShrink: 0,
		minWidth: 0,
		minHeight: 0,
		...(applyOn === index
			? isVertical
				? { height: displaySize }
				: { width: displaySize }
			: { flex: 1 })
	});

	const handlePositionSx = isVertical
		? {
				left: 0,
				width: '100%',
				height: 10,
				cursor: 'row-resize',
				...(applyOn === 0 ? { bottom: 0 } : { top: 0 })
			}
		: {
				top: 0,
				height: '100%',
				width: 10,
				cursor: 'col-resize',
				...(applyOn === 0 ? { right: 0 } : { left: 0 })
			};

	return (
		<Stack
			ref={containerRef}
			sx={{
				gap: 2,
				flexDirection: isVertical ? 'column' : 'row',
				width: '100%',
				height: '100%',
				minWidth: 0,
				minHeight: 0
			}}
		>
			{items.map((item, index) => {
				const itemIndex = index as 0 | 1;
				const isResizable = applyOn === itemIndex;

				return (
					<Box key={index} sx={getResizableSx(itemIndex)}>
						{item}

						{isResizable && (
							<Box
								onMouseDown={handleMouseDown}
								sx={{
									zIndex: 999,
									position: 'absolute',
									overflow: 'hidden',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									...handlePositionSx
								}}
							>
								<Box
									sx={{
										height: isVertical
											? '100%'
											: 'max(100px, 10%)',
										width: isVertical
											? 'max(100px, 10%)'
											: '100%',
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										borderRadius: 2,
										':hover': {
											backgroundColor: (t) =>
												t.palette.grey[100]
										}
									}}
								>
									<Box
										sx={{
											width: isVertical ? 40 : 4,
											height: isVertical ? 4 : 40,
											borderRadius: 2,
											backgroundColor: (t) =>
												t.palette.grey[300]
										}}
									/>
								</Box>
							</Box>
						)}
					</Box>
				);
			})}
		</Stack>
	);
};
