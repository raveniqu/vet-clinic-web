import { createFileRoute, notFound } from "@tanstack/react-router";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import { getEncounterByIdQuery } from "#/client/caches/encounters/queries/get-encounter-by-id.query";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { getPetAllergyRecordsQuery } from "#/client/caches/pets/queries/get-pet-allergy-records.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetVaccineBookQuery } from "#/client/caches/pets/queries/get-pet-vaccine-book.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import { listPharmacyProductLotsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-product-lots.query";
import { listPharmacyProductsQuery } from "#/client/caches/pharmacy/queries/list-pharmacy-products.query";
import { encounterDetailRouteSearchSchema } from "#/client/features/encounters/models/encounters-route-search.model";
import { EncounterDetailsScreen } from "#/client/features/encounters/screens/details";
import { EncounterDetailsErrorScreen } from "#/client/features/encounters/screens/details-error";
import { EncounterDetailsScreenLoader } from "#/client/features/encounters/screens/details-loader";
import { EncounterDetailsNotFoundScreen } from "#/client/features/encounters/screens/details-not-found";
import {
	isSyntheticMockOwner,
	isSyntheticMockPet,
} from "#/client/shared/helpers/mock-patient-guard.helper";
import { parseRpcError } from "#/client/shared/helpers/rpc-error";

export const Route = createFileRoute("/_private/encounters/$encounterId")({
	validateSearch: encounterDetailRouteSearchSchema,
	loader: async ({ context, params }) => {
		const encounterId = Number(params.encounterId);
		if (!Number.isInteger(encounterId) || encounterId <= 0) {
			throw notFound();
		}

		try {
			const detail = await context.queryClient.query(
				getEncounterByIdQuery(encounterId),
			);

			const isSyntheticPet = isSyntheticMockPet({
				petId: detail.encounter.petId,
				petCode: detail.encounter.petCode,
			});
			const isSyntheticOwner = isSyntheticMockOwner({
				ownerId: detail.encounter.ownerId,
				ownerCode: detail.encounter.ownerCode,
			});

			const preloadTasks: Promise<unknown>[] = [
				context.queryClient
					.query(getPetAllergyRecordsQuery(detail.encounter.petId))
					.catch(() => undefined),
				context.queryClient
					.query(getPetVaccineBookQuery(detail.encounter.petId))
					.catch(() => undefined),
				context.queryClient
					.query(getAppointmentsBoardQuery())
					.catch(() => undefined),
				context.queryClient
					.query(listServiceCatalogsQuery())
					.catch(() => undefined),
				context.queryClient
					.query(listServicePricesQuery())
					.catch(() => undefined),
				context.queryClient
					.query(listPharmacyProductsQuery({ status: "ACTIVE" }))
					.catch(() => undefined),
				context.queryClient
					.query(listPharmacyProductLotsQuery({ includeUnavailable: true }))
					.catch(() => undefined),
			];

			if (!isSyntheticPet) {
				preloadTasks.push(
					context.queryClient
						.query({
							...getPetByIdQuery(detail.encounter.petId),
							staleTime: "static",
						})
						.catch(() => undefined),
					context.queryClient
						.query(getPetWeightsQuery(detail.encounter.petId))
						.catch(() => undefined),
				);
			}

			if (!isSyntheticOwner) {
				preloadTasks.push(
					context.queryClient
						.query({
							...getOwnerByIdQuery(detail.encounter.ownerId),
							staleTime: "static",
						})
						.catch(() => undefined),
				);
			}

			await Promise.all(preloadTasks);
			return detail;
		} catch (error) {
			if (error instanceof Error && error.message === "ENCOUNTER_NOT_FOUND") {
				throw notFound();
			}
			const parsed = parseRpcError(error);
			if (parsed?.code === "NOT_FOUND") {
				throw notFound();
			}
			throw error;
		}
	},
	component: EncounterDetailsScreen,
	pendingComponent: EncounterDetailsScreenLoader,
	errorComponent: EncounterDetailsErrorScreen,
	notFoundComponent: EncounterDetailsNotFoundScreen,
});
