import { useQueueDeepLink } from "#/client/features/queues/hooks/use-queue-deep-link";

export function QueueDeepLinkSync() {
	useQueueDeepLink();
	return null;
}
