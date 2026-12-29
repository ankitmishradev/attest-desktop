import { EnvConfigs } from './envConfigs';

const withServerUri = (path: string) => {
	return `${EnvConfigs.serverUri}/${EnvConfigs.serverVersion}${path}`;
};

export const APIConfigs = {
	auth: {
		signIn: withServerUri('/auth/signin'),
		signUp: withServerUri('/auth/signup'),
		signOut: withServerUri('/auth/signout')
	}
};
