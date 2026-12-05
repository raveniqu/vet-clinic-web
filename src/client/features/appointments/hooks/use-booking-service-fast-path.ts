import { useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { useBookingServicesFilterContext } from "#/client/features/appointments/contexts/booking-services-filter.context";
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
	const { selectedCategoryId, selectedCategory } =
		useBookingServicesFilterContext();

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
		const items = getFastPathServices({
			appointmentType: bookingDraft.appointmentType,
			petSpeciesGroup: selectedPet?.speciesGroup ?? null,
			serviceCatalogs,
			categories: serviceCategories,
			limit: 5,
		});

		const filteredItems =
			selectedCategoryId === "ALL"
				? items
				: items.filter(
						(item) =>
							item.matchRole === "COMPANION" ||
							item.service.serviceCategoryId === selectedCategoryId,
					);

		return filteredItems.map(({ service, categoryName, matchRole }) => ({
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
		selectedCategoryId,
		selectedPet?.speciesGroup,
		serviceCatalogs,
		serviceCategories,
	]);

	const sectionCaption = useMemo(() => {
		if (!bookingDraft) return "";
		const contextLabel = selectedCategory
			? selectedCategory.categoryName
			: getAppointmentTypeLabel(bookingDraft.appointmentType);
		if (selectedPet) {
			return `แนะนำสำหรับ "${contextLabel}" · ${selectedPet.speciesName}`;
		}
		return `บริการแนะนำสำหรับ "${contextLabel}"`;
	}, [bookingDraft, selectedCategory, selectedPet]);

	return {
		hasDraft: bookingDraft !== null,
		sectionCaption,
		fastPathItems,
		toggleService: toggleBookingServiceId,
	};
}
