import { defineFeature, declareInvoke } from '../core';

import { openExternalRequestSchema } from './schema';

export const shellContract = defineFeature('shell', {
	invoke: {
		openExternal: declareInvoke({ request: openExternalRequestSchema })
	}
});
