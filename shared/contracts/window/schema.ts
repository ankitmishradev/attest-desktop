import z from 'zod';

export const windowStateSchema = z.object({
	isMaximized: z.boolean(),
	isFocused: z.boolean()
});

export type WindowState = z.infer<typeof windowStateSchema>;
