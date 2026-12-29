import { APIConfigs } from './apiConfigs';
import { EnvConfigs } from './envConfigs';
import { GlobalConfigs } from './globalConfigs';
import {
	ButtonLabels,
	ErrorLabels,
	MiscLabels,
	PlaceholderLabels,
	TooltipLabels
} from './labelConfigs';
import { MeasurementConfigs } from './measurementConfigs';

export const AppConfig = {
	global: GlobalConfigs,
	measurements: MeasurementConfigs,
	labels: {
		button: ButtonLabels,
		tooltip: TooltipLabels,
		error: ErrorLabels,
		misc: MiscLabels,
		placeholder: PlaceholderLabels
	},
	api: APIConfigs,
	env: EnvConfigs
};
