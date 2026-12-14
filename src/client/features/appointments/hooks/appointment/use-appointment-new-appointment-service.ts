import { useCallback, useMemo } from "react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import {
	buildCategoriesByIdMap,
	calculateServicesDurationSummary,
	getFastPathServices,
	getParentCategoryIdForAppointmentType,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import {
	useFormFieldError,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";

export function useAppointmentNewAppointmentService() {
	const { open } = useAppointmentNewSheetContext();
	const {
		form,
		setFieldValue,
		setMultipleFields,
		selectedServices,
		serviceCatalogs,
		serviceCategories,
		selectedCategoryId,
		setSelectedCategoryId,
		durationManuallyEdited,
		setDurationManuallyEdited,
		durationSummary,
		serviceConsistency,
		clearFieldError,
	} = useAppointmentNewBookingContext();

	const {
		appointmentType,
		selectedServiceIds,
		selectedPatient,
		durationMinutes,
	} = useFormValues(form, [
		"appointmentType",
		"selectedServiceIds",
		"selectedPatient",
		"durationMinutes",
	] as const);

	const servicesFieldError =
		useFormFieldError(form, "selectedServiceIds") ?? null;

	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);

	const selectedIdSet = useMemo(
		() => new Set(selectedServiceIds),
		[selectedServiceIds],
	);

	const selectedSpeciesGroup = selectedPatient?.patientSnapshot.speciesGroup;

	const fastPathServices = useMemo(() => {
		if (!open) return [];
		return getFastPathServices({
			appointmentType,
			petSpeciesGroup: selectedSpeciesGroup,
			serviceCatalogs,
			categories: serviceCategories,
			excludeServiceIds: selectedIdSet,
			selectedCategoryId,
			limit: 6,
		});
	}, [
		appointmentType,
		open,
		selectedCategoryId,
		selectedIdSet,
		selectedSpeciesGroup,
		serviceCatalogs,
		serviceCategories,
	]);

	const selectedServiceItems = useMemo(
		() =>
			selectedServices.map((srv) => ({
				service: srv,
				categoryName:
					categoriesById.get(srv.serviceCategoryId)?.categoryName ??
					"บริการอื่น ๆ",
			})),
		[categoriesById, selectedServices],
	);

	const handleToggleService = useCallback(
		(serviceId: number) => {
			clearFieldError("selectedServiceIds");
			const currentIds = form.state.values.selectedServiceIds;
			const exists = currentIds.includes(serviceId);
			const nextIds = exists
				? currentIds.filter((id) => id !== serviceId)
				: [...currentIds, serviceId];

			if (durationManuallyEdited) {
				setFieldValue("selectedServiceIds", nextIds);
				return;
			}

			const nextServices = serviceCatalogs.filter((srv) =>
				nextIds.includes(srv.serviceCatalogId),
			);
			setMultipleFields({
				selectedServiceIds: nextIds,
				durationMinutes: String(
					calculateServicesDurationSummary(nextServices).totalDurationMinutes,
				),
			});
		},
		[
			clearFieldError,
			durationManuallyEdited,
			form,
			serviceCatalogs,
			setFieldValue,
			setMultipleFields,
		],
	);

	const handleResetDurationToServices = useCallback(() => {
		setDurationManuallyEdited(false);
		setFieldValue(
			"durationMinutes",
			String(durationSummary.totalDurationMinutes),
		);
	}, [
		durationSummary.totalDurationMinutes,
		setDurationManuallyEdited,
		setFieldValue,
	]);

	const handleSwitchAppointmentType = useCallback(
		(nextType: AppointmentTypeDto) => {
			clearFieldError("selectedServiceIds");
			setFieldValue("appointmentType", nextType);
			if (serviceCategories.length > 0) {
				setSelectedCategoryId(
					getParentCategoryIdForAppointmentType(nextType, serviceCategories),
				);
			}
		},
		[clearFieldError, serviceCategories, setFieldValue, setSelectedCategoryId],
	);

	return {
		hasDraft: open,
		fastPathServices,
		selectedServiceItems,
		durationSummary,
		durationMinutes: Number(durationMinutes) || 30,
		durationManuallyEdited,
		serviceConsistency,
		servicesFieldError,
		handleToggleService,
		handleResetDurationToServices,
		handleSwitchAppointmentType,
	};
}
