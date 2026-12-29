import { logger } from '@/shared/logger';

export const ipcLogger = logger.child({ actor: 'ipc' });

export const configLogger = logger.child({ actor: 'config' });
