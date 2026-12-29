import { defineFeature, declareInvoke } from '../core';

import { platformInfoSchema } from './schema';

export const systemContract = defineFeature('system', {
	invoke: {
		getPlatform: declareInvoke({ response: platformInfoSchema })
	}
});
