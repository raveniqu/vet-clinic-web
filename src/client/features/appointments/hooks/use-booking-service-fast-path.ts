import { useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { getFastPathServices } from "#/client/features/appointments/models/appointment-service-matching.helpers";
import { getAppointmentTypeLabel } from "#/client/features/appointments/models/appointment-transitions.helpers";

export interface BookingFastPathButtonItem {
	readonly serviceCatalogId: number;
	readonly serviceName: string;
	readonly durationMinutes: number;
	readonly matchRole: "PRIMARY" | "COMPANION";
	readonly categoryName: string;
	readonly isSelected: boolean;
}

export function useBookingServiceFastPath() {
	const { serviceCategories, serviceCatalogs, pets } =
		useAppointmentsWorkspaceContext();
	const { bookingDraft, toggleBookingServiceId } =
		useAppointmentsOverlaysContext();

	const selectedPet = useMemo(
		() =>
			bookingDraft?.petId
				? (pets.find((pet) => pet.petId === bookingDraft.petId) ?? null)
				: null,
		[bookingDraft?.petId, pets],
	);

	const fastPathItems = useMemo<readonly BookingFastPathButtonItem[]>(() => {
		if (!bookingDraft) return [];
		const selectedSet = new Set(bookingDraft.selectedServiceIds);
		return getFastPathServices({
			appointmentType: bookingDraft.appointmentType,
			petSpeciesGroup: selectedPet?.speciesGroup ?? null,
			serviceCatalogs,
			categories: serviceCategories,
			limit: 5,
		}).map(({ service, categoryName, matchRole }) => ({
			serviceCatalogId: service.serviceCatalogId,
			serviceName: service.serviceName,
			durationMinutes:
				service.defaultDurationMinutes +
				service.preBufferMinutes +
				service.postBufferMinutes,
			matchRole,
			categoryName,
			isSelected: selectedSet.has(service.serviceCatalogId),
		}));
	}, [
		bookingDraft,
		selectedPet?.speciesGroup,
		serviceCatalogs,
		serviceCategories,
	]);

	const sectionCaption = useMemo(() => {
		if (!bookingDraft) return "";
		const typeLabel = getAppointmentTypeLabel(bookingDraft.appointmentType);
		if (selectedPet) {
			return `แนะนำสำหรับ "${typeLabel}" · ${selectedPet.speciesName}`;
		}
		return `บริการแนะนำสำหรับ "${typeLabel}"`;
	}, [bookingDraft, selectedPet]);

	return {
		hasDraft: bookingDraft !== null,
		sectionCaption,
		fastPathItems,
		toggleService: toggleBookingServiceId,
	};
}
