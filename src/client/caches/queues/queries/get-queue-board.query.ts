import { queryOptions } from "@tanstack/react-query";
import { queueKeys } from "../keys";
import {
	getQueueBoardSnapshot,
	getQueueBoardSnapshotSync,
} from "../mocks/queues.mock-store";

export function getQueueBoardQuery() {
	return queryOptions({
		queryKey: queueKeys.board(),
		queryFn: () => getQueueBoardSnapshot(),
		initialData: () => getQueueBoardSnapshotSync(),
	});
}
