import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetSpeciesQuery } from "#/client/caches/pets/queries/get-pet-species.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import { PetDetailsScreen } from "#/client/features/pets/screens/details";
import { PetDetailsErrorScreen } from "#/client/features/pets/screens/details-error";
import { PetDetailsScreenLoader } from "#/client/features/pets/screens/details-loader";
import { PetDetailsNotFoundScreen } from "#/client/features/pets/screens/details-not-found";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";

export const Route = createFileRoute("/_private/pets/$petId")({
	loader: async ({ context, params }) => {
		const petId = Number(params.petId);
		if (!Number.isInteger(petId) || petId <= 0) {
			throw notFound();
		}

		try {
			const [pet] = await Promise.all([
				context.queryClient.query({
					...getPetByIdQuery(petId),
					staleTime: "static",
				}),
				context.queryClient.query({
					...getPetWeightsQuery(petId),
					staleTime: "static",
				}),
				context.queryClient
					.query({
						...getPetSpeciesQuery(),
						staleTime: "static",
					})
					.catch(() => undefined),
			]);
			return pet;
		} catch (error) {
			const parsed = parseRpcError(error);
			if (parsed?.code === "NOT_FOUND") {
				throw notFound();
			}
			throw error;
		}
	},
	component: PetDetailsScreen,
	pendingComponent: PetDetailsScreenLoader,
	errorComponent: PetDetailsErrorScreen,
	notFoundComponent: PetDetailsNotFoundScreen,
});
