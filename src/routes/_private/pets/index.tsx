import { createFileRoute } from "@tanstack/react-router";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import { getPetsQuery } from "#/client/caches/pets/queries/get-pets.query";
import { getPetsStatisticsQuery } from "#/client/caches/pets/queries/get-pets-statistics.query";
import {
	petsRouteSearchSchema,
	pickPetsApiSearchParams,
} from "#/client/features/pets/models/pets-route-search.model";
import { PetsScreen } from "#/client/features/pets/screens";
import { PetsScreenLoader } from "#/client/features/pets/screens/loader";

export const Route = createFileRoute("/_private/pets/")({
	validateSearch: petsRouteSearchSchema,
	loaderDeps: ({ search }) => pickPetsApiSearchParams(search),
	loader: async ({ context, deps, cause }) => {
		if (deps.ownerId) {
			void context.queryClient
				.query(getOwnerByIdQuery(deps.ownerId))
				.catch(() => undefined);
		}

		if (cause === "stay") {
			void Promise.all([
				context.queryClient.query(getPetsQuery(deps)).catch(() => undefined),
				context.queryClient
					.query(getPetsStatisticsQuery())
					.catch(() => undefined),
				context.queryClient.query(getPetSpeciesQuery()).catch(() => undefined),
			]);
			return;
		}
		await Promise.all([
			context.queryClient.query(getPetsQuery(deps)),
			context.queryClient.query(getPetsStatisticsQuery()),
			context.queryClient.query(getPetSpeciesQuery()),
		]);
	},
	component: PetsScreen,
	pendingComponent: PetsScreenLoader,
});
