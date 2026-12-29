import { InternalError } from './InternalError';

/** An IPC handler could not be registered, for example a duplicate or missing handler. */
export class IpcRegistrationError extends InternalError {}
