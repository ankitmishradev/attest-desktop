import { defineFeature, declareInvoke } from '../core';

import { appInfoSchema } from './schema';

export const appContract = defineFeature('app', {
	invoke: {
		getInfo: declareInvoke({ response: appInfoSchema })
	}
});
