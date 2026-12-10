import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import {
	buildCategoriesByIdMap,
	calculateServicesDurationSummary,
	evaluateServiceConsistency,
	isServiceApplicableToSpecies,
} from "#/client/features/appointments-old/models/appointment-service-matching.helpers";

export interface SelectedBookingServiceView {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly categoryName: string;
	readonly defaultDurationMinutes: number;
	readonly bufferMinutes: number;
	readonly totalMinutes: number;
	readonly isCustom: boolean;
	readonly isSpeciesMismatch: boolean;
}

export function useBookingSelectedServices() {
	const { serviceCategories, serviceCatalogs, pets } =
		useAppointmentsWorkspaceContext();
	const {
		bookingDraft,
		bookingValidationError,
		toggleBookingServiceId,
		setBookingAppointmentType,
	} = useAppointmentsOverlaysContext();

	const selectedPet = useMemo(
		() =>
			bookingDraft?.petId
				? (pets.find((pet) => pet.petId === bookingDraft.petId) ?? null)
				: null,
		[bookingDraft?.petId, pets],
	);

	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);

	const selectedServicesRaw = useMemo(() => {
		if (!bookingDraft) return [];
		const catalogById = new Map(
			serviceCatalogs.map((srv) => [srv.serviceCatalogId, srv]),
		);
		return bookingDraft.selectedServiceIds
			.map((id) => catalogById.get(id))
			.filter((srv): srv is NonNullable<typeof srv> => Boolean(srv));
	}, [bookingDraft, serviceCatalogs]);

	const selectedServiceItems = useMemo<readonly SelectedBookingServiceView[]>(
		() =>
			selectedServicesRaw.map((srv) => {
				const category = categoriesById.get(srv.serviceCategoryId);
				const bufferMinutes = srv.preBufferMinutes + srv.postBufferMinutes;
				return {
					serviceCatalogId: srv.serviceCatalogId,
					serviceName: srv.serviceName,
					categoryName: category?.categoryName ?? "บริการอื่น ๆ",
					defaultDurationMinutes: srv.defaultDurationMinutes,
					bufferMinutes,
					totalMinutes: srv.defaultDurationMinutes + bufferMinutes,
					isCustom: Boolean(srv.metadata?.isCustom),
					isSpeciesMismatch: Boolean(
						selectedPet &&
							!isServiceApplicableToSpecies(srv, selectedPet.speciesGroup),
					),
				};
			}),
		[categoriesById, selectedPet, selectedServicesRaw],
	);

	const durationSummary = useMemo(
		() => calculateServicesDurationSummary(selectedServicesRaw),
		[selectedServicesRaw],
	);

	const consistency = useMemo(() => {
		if (!bookingDraft) {
			return {
				typeMismatch: null,
				crossProcedureNotice: null,
				speciesMismatches: [],
			};
		}
		return evaluateServiceConsistency({
			appointmentType: bookingDraft.appointmentType,
			selectedServices: selectedServicesRaw,
			petSpeciesGroup: selectedPet?.speciesGroup ?? null,
			categories: serviceCategories,
		});
	}, [
		bookingDraft,
		selectedPet?.speciesGroup,
		selectedServicesRaw,
		serviceCategories,
	]);

	const handleRemoveService = useCallback(
		(serviceCatalogId: number) => {
			toggleBookingServiceId(serviceCatalogId);
		},
		[toggleBookingServiceId],
	);

	const handleApplySuggestedType = useCallback(() => {
		if (!consistency.typeMismatch) return;
		setBookingAppointmentType(consistency.typeMismatch.suggestedType);
	}, [consistency.typeMismatch, setBookingAppointmentType]);

	const handleApplyAlternateType = useCallback(() => {
		if (!consistency.crossProcedureNotice) return;
		setBookingAppointmentType(consistency.crossProcedureNotice.alternateType);
	}, [consistency.crossProcedureNotice, setBookingAppointmentType]);

	return {
		hasDraft: bookingDraft !== null,
		selectedServiceItems,
		selectedCount: selectedServiceItems.length,
		durationSummary,
		effectiveDurationMinutes:
			bookingDraft?.durationMinutes ?? durationSummary.totalDurationMinutes,
		consistency,
		selectedPetName: selectedPet?.petName ?? null,
		selectedPetSpeciesName: selectedPet?.speciesName ?? null,
		servicesError:
			bookingValidationError?.field === "services"
				? bookingValidationError.message
				: null,
		handleRemoveService,
		handleApplySuggestedType,
		handleApplyAlternateType,
	};
}
