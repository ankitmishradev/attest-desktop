/** Channels currently registered with `ipcMain`. */
const channels = new Set<string>();

/** Retrieves all currently registered channels. */
export const getChannels = () => Array.from(channels);

/** Adds a channel to the set of registered channels. */
export const addChannel = (channel: string) => channels.add(channel);

/** Removes a channel from the set of registered channels. */
export const removeChannel = (channel: string) => channels.delete(channel);

/** Clears all registered channels. */
export const clearChannels = () => channels.clear();

/** Checks if a channel is currently registered. */
export const hasChannel = (channel: string) => channels.has(channel);

/** Retrieves the count of currently registered channels. */
export const channelsSize = () => channels.size;
