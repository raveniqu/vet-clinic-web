import { useCallback, useMemo } from "react";
import { useAppointmentNewBookingContext } from "#/client/features/appointments/contexts/appointment/appointment-new-booking.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import type {
	AppointmentSelectedServiceRow,
	AppointmentSelectedServicesContextValue,
} from "#/client/features/appointments/contexts/appointment/appointment-selected-services.context";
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
		serviceOverrides,
		selectedPatient,
		durationMinutes,
	} = useFormValues(form, [
		"appointmentType",
		"selectedServiceIds",
		"serviceOverrides",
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

	const selectedServiceRows = useMemo<readonly AppointmentSelectedServiceRow[]>(
		() =>
			selectedServices.map((srv) => {
				const override = serviceOverrides[String(srv.serviceCatalogId)];
				return {
					serviceCatalogId: srv.serviceCatalogId,
					serviceName: srv.serviceName,
					categoryName:
						categoriesById.get(srv.serviceCategoryId)?.categoryName ??
						"บริการอื่น ๆ",
					defaultDurationMinutes: srv.defaultDurationMinutes,
					durationMinutes:
						override?.durationMinutes && override.durationMinutes > 0
							? override.durationMinutes
							: srv.defaultDurationMinutes,
					notes: override?.notes ?? "",
				};
			}),
		[categoriesById, selectedServices, serviceOverrides],
	);

	const handleToggleService = useCallback(
		(serviceId: number) => {
			clearFieldError("selectedServiceIds");
			const currentIds = form.state.values.selectedServiceIds;
			const exists = currentIds.includes(serviceId);
			const nextIds = exists
				? currentIds.filter((id) => id !== serviceId)
				: [...currentIds, serviceId];
			const nextOverrides = { ...form.state.values.serviceOverrides };
			if (exists) {
				delete nextOverrides[String(serviceId)];
			}

			if (durationManuallyEdited) {
				setMultipleFields({
					selectedServiceIds: nextIds,
					serviceOverrides: nextOverrides,
				});
				return;
			}

			const nextServices = serviceCatalogs.filter((srv) =>
				nextIds.includes(srv.serviceCatalogId),
			);
			setMultipleFields({
				selectedServiceIds: nextIds,
				serviceOverrides: nextOverrides,
				durationMinutes: String(
					calculateServicesDurationSummary(nextServices, nextOverrides)
						.totalDurationMinutes,
				),
			});
		},
		[
			clearFieldError,
			durationManuallyEdited,
			form,
			serviceCatalogs,
			setMultipleFields,
		],
	);

	const handleUpdateServiceDetail = useCallback(
		(
			serviceCatalogId: number,
			patch: { readonly durationMinutes: number; readonly notes: string },
		) => {
			const nextOverrides = {
				...form.state.values.serviceOverrides,
				[String(serviceCatalogId)]: {
					durationMinutes: patch.durationMinutes,
					notes: patch.notes,
				},
			};

			if (durationManuallyEdited) {
				setFieldValue("serviceOverrides", nextOverrides);
				return;
			}

			const nextSummary = calculateServicesDurationSummary(
				selectedServices,
				nextOverrides,
			);
			setMultipleFields({
				serviceOverrides: nextOverrides,
				durationMinutes: String(nextSummary.totalDurationMinutes),
			});
		},
		[
			durationManuallyEdited,
			form,
			selectedServices,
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

	const numericDurationMinutes = Number(durationMinutes) || 30;

	const selectedServicesContextValue =
		useMemo<AppointmentSelectedServicesContextValue>(
			() => ({
				items: selectedServiceRows,
				totalDurationMinutes: durationSummary.totalDurationMinutes,
				headerAction:
					durationManuallyEdited &&
					numericDurationMinutes !== durationSummary.totalDurationMinutes
						? {
								label: `ใช้ ${durationSummary.totalDurationMinutes} นาที`,
								onClick: handleResetDurationToServices,
							}
						: null,
				onUpdateService: handleUpdateServiceDetail,
				onRemoveService: handleToggleService,
			}),
			[
				durationManuallyEdited,
				durationSummary.totalDurationMinutes,
				handleResetDurationToServices,
				handleToggleService,
				handleUpdateServiceDetail,
				numericDurationMinutes,
				selectedServiceRows,
			],
		);

	return {
		hasDraft: open,
		fastPathServices,
		selectedServicesContextValue,
		serviceConsistency,
		servicesFieldError,
		handleToggleService,
		handleSwitchAppointmentType,
	};
}
