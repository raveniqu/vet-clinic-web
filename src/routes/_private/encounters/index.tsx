import { createFileRoute } from "@tanstack/react-router";
import { getEncountersQuery } from "#/client/caches/encounters/queries/get-encounters.query";
import { getEncountersSummaryQuery } from "#/client/caches/encounters/queries/get-encounters-summary.query";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import {
	encountersRouteSearchSchema,
	pickEncountersApiSearchParams,
} from "#/client/features/encounters/models/encounters-route-search.model";
import { EncountersScreen } from "#/client/features/encounters/screens";
import { EncountersScreenLoader } from "#/client/features/encounters/screens/loader";

export const Route = createFileRoute("/_private/encounters/")({
	head: () => ({
		meta: [{ title: "ห้องตรวจ OPD — Vet Care Clinic" }],
	}),
	validateSearch: encountersRouteSearchSchema,
	loaderDeps: ({ search }) => pickEncountersApiSearchParams(search),
	loader: async ({ context, deps, cause }) => {
		if (cause === "stay") {
			void Promise.all([
				context.queryClient
					.query(getEncountersQuery(deps))
					.catch(() => undefined),
				context.queryClient
					.query(getEncountersSummaryQuery())
					.catch(() => undefined),
				context.queryClient.query(getQueueBoardQuery()).catch(() => undefined),
			]);
			return;
		}

		await Promise.all([
			context.queryClient.query(getEncountersQuery(deps)),
			context.queryClient.query(getEncountersSummaryQuery()),
			context.queryClient.query(getQueueBoardQuery()),
		]);
	},
	component: EncountersScreen,
	pendingComponent: EncountersScreenLoader,
});
