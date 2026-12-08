import { createFileRoute } from "@tanstack/react-router";
import { getOwnersQuery } from "#/client/caches/owners/queries/get-owners.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { OWNER_PET_COUNTS_QUERY_PARAMS } from "#/client/features/owners/models/owners-pet-count.model";
import {
	ownersRouteSearchSchema,
	pickOwnersApiSearchParams,
} from "#/client/features/owners/models/owners-route-search.model";
import { OwnersScreen } from "#/client/features/owners/screens";
import { OwnersScreenLoader } from "#/client/features/owners/screens/loader";

export const Route = createFileRoute("/_private/owners/")({
	validateSearch: ownersRouteSearchSchema,
	loaderDeps: ({ search }) => pickOwnersApiSearchParams(search),
	loader: async ({ context, deps, cause }) => {
		void context.queryClient
			.query(getPetsQuery(OWNER_PET_COUNTS_QUERY_PARAMS))
			.catch(() => undefined);
		void context.queryClient.query(getPetSpeciesQuery()).catch(() => undefined);

		if (cause === "stay") {
			void context.queryClient
				.query(getOwnersQuery(deps))
				.catch(() => undefined);
			return;
		}
		return context.queryClient.query(getOwnersQuery(deps));
	},
	component: OwnersScreen,
	pendingComponent: OwnersScreenLoader,
});
