/**
 * Reconciles URL `search` param updates against locally dispatched debounced searches
 * so in-flight URL commits do not clobber newer keystrokes while external resets still sync.
 */
export function reconcileSearchInputSync(
	dispatchedQueue: string[],
	incomingQuerySearch: string,
): { shouldSyncInput: boolean; nextInput: string } {
	const matchIndex = dispatchedQueue.indexOf(incomingQuerySearch);
	if (matchIndex !== -1) {
		dispatchedQueue.splice(0, matchIndex + 1);
		return {
			shouldSyncInput: false,
			nextInput: incomingQuerySearch,
		};
	}

	dispatchedQueue.length = 0;
	return {
		shouldSyncInput: true,
		nextInput: incomingQuerySearch,
	};
}
