import { queryOptions } from "@tanstack/react-query";
import { ensureRealPatientsHydrated } from "#/client/caches/shared/real-patient-hydration";
import { queueKeys } from "../keys";
import {
	getQueueBoardSnapshot,
	getQueueBoardSnapshotSync,
} from "../mocks/queues.mock-store";

export function getQueueBoardQuery() {
	return queryOptions({
		queryKey: queueKeys.board(),
		queryFn: async () => {
			await ensureRealPatientsHydrated();
			return getQueueBoardSnapshot();
		},
		initialData: () => getQueueBoardSnapshotSync(),
		initialDataUpdatedAt: 0,
	});
}
