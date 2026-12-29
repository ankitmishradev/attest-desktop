import z from 'zod';

export const openExternalRequestSchema = z.object({
	url: z.url({ protocol: /^https$/ })
});

export type OpenExternalRequest = z.infer<typeof openExternalRequestSchema>;
