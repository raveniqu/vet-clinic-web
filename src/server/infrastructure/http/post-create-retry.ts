import { ValidationDomainError } from "#/server/domain/common/errors";
import { UpstreamServiceError } from "./errors";
import { getApiRequestContext } from "./request-context";

export const DEFAULT_POST_CREATE_RETRY_DELAYS_MS = [150, 350] as const;

export function assertPositiveIntId(value: number, fieldName: string): void {
	if (!Number.isInteger(value) || value <= 0) {
		throw new ValidationDomainError(`${fieldName} must be a positive integer.`);
	}
}

export async function sleepWithAbort(
	delayMs: number,
	signal?: AbortSignal,
): Promise<void> {
	if (signal?.aborted) {
		throw new UpstreamServiceError("Upstream API request was cancelled.");
	}
	if (delayMs <= 0) {
		return;
	}

	await new Promise<void>((resolve, reject) => {
		const onAbort = () => {
			clearTimeout(timer);
			reject(new UpstreamServiceError("Upstream API request was cancelled."));
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, delayMs);

		signal?.addEventListener("abort", onAbort, { once: true });
	});
}

export async function findCreatedResourceWithRetry<T>(options: {
	id: number;
	resourceName: string;
	fetchById: (id: number) => Promise<T | null>;
	retryDelaysMs?: readonly number[];
}): Promise<T> {
	const signal = getApiRequestContext()?.signal;

	const immediate = await options.fetchById(options.id);
	if (immediate) {
		return immediate;
	}

	// Bounded backoff absorbs db.rw -> db.ro read-replica lag right after POST 201.
	const delays = options.retryDelaysMs ?? DEFAULT_POST_CREATE_RETRY_DELAYS_MS;
	for (const delayMs of delays) {
		await sleepWithAbort(delayMs, signal);
		const retried = await options.fetchById(options.id);
		if (retried) {
			return retried;
		}
	}

	throw new UpstreamServiceError(
		`Created ${options.resourceName} ${options.id} could not be retrieved from upstream API.`,
	);
}
