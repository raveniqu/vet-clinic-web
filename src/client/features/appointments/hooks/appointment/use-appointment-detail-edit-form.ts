import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";
import type {
	AppointmentSelectedServiceRow,
	AppointmentSelectedServicesContextValue,
} from "#/client/features/appointments/contexts/appointment/appointment-selected-services.context";
import type {
	AppointmentServicesPickerContextValue,
	CreatedAppointmentServiceRef,
} from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import {
	BOOKING_CHANNEL_LABEL_MAP,
	getAppointmentTypeVisualMeta,
} from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	ALL_APPOINTMENT_TYPE_CHOICES,
	buildCategoriesByIdMap,
	calculateServicesDurationSummary,
	evaluateServiceConsistency,
	getParentCategoryIdForAppointmentType,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentServiceOverridesMap } from "#/client/features/appointments/models/appointment/appointment.model";
import type { AppointmentDetailEditFormValues } from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import {
	appointmentDetailEditFormSchema,
	INITIAL_APPOINTMENT_DETAIL_EDIT_FORM_VALUES,
} from "#/client/features/appointments/models/appointment/appointment-detail-form.model";
import {
	formatVeterinarianFieldValue,
	parseVeterinarianFieldValue,
} from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";
import type { AppointmentTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import { appointmentBookingChannelSchema } from "#/shared/schemas/appointments/appointment-enums.schema";
import type { AppointmentItemDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import { APPOINTMENT_DETAIL_EDIT_FORM_ID } from "./use-appointment-detail-footer";

function buildDefaultEditValues(
	appointment: AppointmentItemDto | null,
): AppointmentDetailEditFormValues {
	if (!appointment) {
		return INITIAL_APPOINTMENT_DETAIL_EDIT_FORM_VALUES;
	}
	const serviceOverrides: AppointmentServiceOverridesMap = {};
	for (const service of appointment.services) {
		serviceOverrides[String(service.serviceCatalogId)] = {
			durationMinutes: service.durationMinutes,
			notes: service.notes ?? "",
		};
	}
	return {
		appointmentType: appointment.appointmentType,
		veterinarianId: formatVeterinarianFieldValue(appointment.veterinarianId),
		bookingChannel: appointment.bookingChannel,
		appointmentReason: appointment.appointmentReason,
		internalNotes: appointment.internalNotes ?? "",
		selectedServiceIds: appointment.services.map(
			(service) => service.serviceCatalogId,
		),
		serviceOverrides,
	};
}

function areEditValuesEqual(
	a: AppointmentDetailEditFormValues,
	b: AppointmentDetailEditFormValues,
): boolean {
	if (
		a.appointmentType !== b.appointmentType ||
		a.veterinarianId !== b.veterinarianId ||
		a.bookingChannel !== b.bookingChannel ||
		a.appointmentReason !== b.appointmentReason ||
		a.internalNotes !== b.internalNotes ||
		a.selectedServiceIds.length !== b.selectedServiceIds.length
	) {
		return false;
	}
	for (let i = 0; i < a.selectedServiceIds.length; i += 1) {
		const id = a.selectedServiceIds[i];
		if (id !== b.selectedServiceIds[i]) {
			return false;
		}
		const key = String(id);
		const aOv = a.serviceOverrides[key];
		const bOv = b.serviceOverrides[key];
		if (
			(aOv?.durationMinutes ?? null) !== (bOv?.durationMinutes ?? null) ||
			(aOv?.notes ?? "") !== (bOv?.notes ?? "")
		) {
			return false;
		}
	}
	return true;
}

export function useAppointmentDetailEditForm() {
	const {
		appointment,
		appointments,
		vets,
		workSchedules,
		approvedLeaves,
		businessHours,
		closures,
		scheduleExceptions,
		isEditMode,
		setIsEditDirty,
		exitEditModeImmediately,
		requestCancelEdit,
	} = useAppointmentDetailContext();
	const { updateAppointment, isUpdatingAppointment } = useAppointmentActions();

	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCatalogs = serviceCatalogsQuery.data ?? [];
	const serviceCategories = useMemo(
		() => flattenServiceCategoryTree(serviceCategoriesQuery.data ?? []),
		[serviceCategoriesQuery.data],
	);

	const [selectedCategoryId, setSelectedCategoryId] = useState<number | "ALL">(
		"ALL",
	);
	const initialSnapshotRef = useRef<AppointmentDetailEditFormValues>(
		buildDefaultEditValues(appointment),
	);
	const appointmentRef = useRef(appointment);
	appointmentRef.current = appointment;
	const serviceCatalogsRef = useRef(serviceCatalogs);
	serviceCatalogsRef.current = serviceCatalogs;

	const form = useAppForm({
		defaultValues: INITIAL_APPOINTMENT_DETAIL_EDIT_FORM_VALUES,
		validators: {
			onSubmit: appointmentDetailEditFormSchema,
		},
		onSubmit: async ({ value }) => {
			const current = appointmentRef.current;
			if (!current) return;

			const catalogsById = new Map(
				serviceCatalogsRef.current.map((srv) => [srv.serviceCatalogId, srv]),
			);
			const existingById = new Map(
				current.services.map((srv) => [srv.serviceCatalogId, srv]),
			);

			const mappedServices = value.selectedServiceIds
				.map((serviceId) => {
					const catalogItem = catalogsById.get(serviceId);
					const prevItem = existingById.get(serviceId);
					if (!catalogItem && !prevItem) return null;

					const override = value.serviceOverrides[String(serviceId)];
					const trimmedNotes = override?.notes?.trim() ?? "";
					const fallbackDuration =
						prevItem?.durationMinutes ??
						catalogItem?.defaultDurationMinutes ??
						30;
					const durationMinutes =
						override?.durationMinutes && override.durationMinutes > 0
							? override.durationMinutes
							: fallbackDuration;

					return {
						serviceCatalogId: serviceId,
						durationMinutes,
						notes: trimmedNotes.length > 0 ? trimmedNotes : null,
					};
				})
				.filter((item): item is NonNullable<typeof item> => item !== null);

			await updateAppointment({
				appointmentId: current.appointmentId,
				appointmentType: value.appointmentType,
				veterinarianId: parseVeterinarianFieldValue(value.veterinarianId),
				appointmentReason: value.appointmentReason.trim(),
				bookingChannel: value.bookingChannel,
				internalNotes: value.internalNotes.trim() || null,
				services: mappedServices,
			});

			setIsEditDirty(false);
			exitEditModeImmediately();
		},
	});

	// Initialize edit snapshot cleanly whenever entering edit mode or changing appointment
	const activeAppointmentId = appointment?.appointmentId ?? null;
	useEffect(() => {
		if (!isEditMode || !activeAppointmentId || !appointmentRef.current) return;
		const snapshot = buildDefaultEditValues(appointmentRef.current);
		initialSnapshotRef.current = snapshot;
		form.reset(snapshot, { keepDefaultValues: true });
		setIsEditDirty(false);
		setSelectedCategoryId(
			serviceCategories.length > 0
				? getParentCategoryIdForAppointmentType(
						snapshot.appointmentType,
						serviceCategories,
					)
				: "ALL",
		);
	}, [
		activeAppointmentId,
		form,
		isEditMode,
		serviceCategories,
		setIsEditDirty,
	]);

	const currentValues = useStore(form.store, (state) => state.values);

	useEffect(() => {
		if (!isEditMode) return;
		setIsEditDirty(
			!areEditValuesEqual(currentValues, initialSnapshotRef.current),
		);
	}, [currentValues, isEditMode, setIsEditDirty]);

	const serviceCatalogsById = useMemo(
		() => new Map(serviceCatalogs.map((srv) => [srv.serviceCatalogId, srv])),
		[serviceCatalogs],
	);
	const categoriesById = useMemo(
		() => buildCategoriesByIdMap(serviceCategories),
		[serviceCategories],
	);
	const existingServicesById = useMemo(
		() =>
			new Map(
				(appointment?.services ?? []).map((srv) => [srv.serviceCatalogId, srv]),
			),
		[appointment?.services],
	);

	const selectedServices = useMemo<readonly ServiceCatalogItemDto[]>(() => {
		const resolved: ServiceCatalogItemDto[] = [];
		for (const id of currentValues.selectedServiceIds) {
			const item = serviceCatalogsById.get(id);
			if (item) resolved.push(item);
		}
		return resolved;
	}, [currentValues.selectedServiceIds, serviceCatalogsById]);

	const selectedServiceRows = useMemo<
		readonly AppointmentSelectedServiceRow[]
	>(() => {
		const rows: AppointmentSelectedServiceRow[] = [];
		for (const id of currentValues.selectedServiceIds) {
			const catalogItem = serviceCatalogsById.get(id);
			const existingItem = existingServicesById.get(id);
			if (!catalogItem && !existingItem) continue;

			const override = currentValues.serviceOverrides[String(id)];
			const defaultDurationMinutes =
				catalogItem?.defaultDurationMinutes ??
				existingItem?.durationMinutes ??
				30;
			const durationMinutes =
				override?.durationMinutes && override.durationMinutes > 0
					? override.durationMinutes
					: (existingItem?.durationMinutes ?? defaultDurationMinutes);
			const notes = override?.notes ?? existingItem?.notes ?? "";

			rows.push({
				serviceCatalogId: id,
				serviceName:
					catalogItem?.serviceName ??
					existingItem?.serviceNameSnapshot ??
					`บริการ #${id}`,
				categoryName: catalogItem
					? (categoriesById.get(catalogItem.serviceCategoryId)?.categoryName ??
						"บริการอื่น ๆ")
					: "บริการที่บันทึกไว้",
				defaultDurationMinutes,
				durationMinutes,
				notes,
			});
		}
		return rows;
	}, [
		categoriesById,
		currentValues.selectedServiceIds,
		currentValues.serviceOverrides,
		existingServicesById,
		serviceCatalogsById,
	]);

	const durationSummary = useMemo(() => {
		const durationInputs = currentValues.selectedServiceIds
			.map((id) => {
				const catalogItem = serviceCatalogsById.get(id);
				const existingItem = existingServicesById.get(id);
				if (catalogItem) return catalogItem;
				if (existingItem) {
					return {
						serviceCatalogId: id,
						defaultDurationMinutes: existingItem.durationMinutes,
						preBufferMinutes: 0,
						postBufferMinutes: 0,
					};
				}
				return null;
			})
			.filter((item): item is NonNullable<typeof item> => item !== null);
		return calculateServicesDurationSummary(
			durationInputs,
			currentValues.serviceOverrides,
		);
	}, [
		currentValues.selectedServiceIds,
		currentValues.serviceOverrides,
		existingServicesById,
		serviceCatalogsById,
	]);

	const appointmentTypeOptions = useMemo(
		() =>
			ALL_APPOINTMENT_TYPE_CHOICES.map((type) => ({
				value: type,
				label: getAppointmentTypeVisualMeta(type).label,
			})),
		[],
	);

	const bookingChannelOptions = useMemo(
		() =>
			appointmentBookingChannelSchema.options.map((channel) => ({
				value: channel,
				label: BOOKING_CHANNEL_LABEL_MAP[channel],
			})),
		[],
	);

	const slotMinuteBounds = useMemo(() => {
		if (!appointment) return null;
		const startMin = getBangkokMinuteOfDay(appointment.scheduledStartAt);
		const endMin = getBangkokMinuteOfDay(appointment.scheduledEndAt);
		if (startMin === null || endMin === null) return null;
		return { startMin, endMin };
	}, [appointment]);

	const vetOptions = useMemo(() => {
		if (!appointment || !slotMinuteBounds) {
			return [
				{
					value: "UNASSIGNED",
					label: "ไม่ระบุสัตวแพทย์ (จัดคิวรอหมอว่าง)",
				},
			];
		}

		return [
			{
				value: "UNASSIGNED",
				label: "ไม่ระบุสัตวแพทย์ (จัดคิวรอหมอว่าง)",
			},
			...vets.map((vet) => {
				const evaluation = evaluateSlotAvailability({
					appointmentDate: appointment.appointmentDate,
					startMinuteOfDay: slotMinuteBounds.startMin,
					endMinuteOfDay: slotMinuteBounds.endMin,
					veterinarianId: vet.employeeId,
					petId: appointment.petId,
					petStatus: appointment.petStatus,
					appointmentType: currentValues.appointmentType,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
					ignoreAppointmentId: appointment.appointmentId,
				});
				const isCurrentAssignedVet =
					appointment.veterinarianId === vet.employeeId;
				const firstConflict = evaluation.hardConflicts[0];
				const suffix =
					!evaluation.isAvailable && firstConflict
						? ` (${firstConflict.message})`
						: "";
				return {
					value: String(vet.employeeId),
					label: `${vet.fullName}${suffix}`,
					disabled: !evaluation.isAvailable && !isCurrentAssignedVet,
				};
			}),
		];
	}, [
		appointment,
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		currentValues.appointmentType,
		scheduleExceptions,
		slotMinuteBounds,
		vets,
		workSchedules,
	]);

	const serviceConsistency = useMemo(
		() =>
			evaluateServiceConsistency({
				appointmentType: currentValues.appointmentType,
				selectedServices,
				petSpeciesGroup: appointment?.speciesGroup,
				categories: serviceCategories,
			}),
		[
			appointment?.speciesGroup,
			currentValues.appointmentType,
			selectedServices,
			serviceCategories,
		],
	);

	const applyNextServiceIds = useCallback(
		(nextIds: number[]) => {
			form.setFieldValue("selectedServiceIds", nextIds);
		},
		[form],
	);

	const handleTogglePickerService = useCallback(
		(serviceId: number) => {
			const current = form.state.values.selectedServiceIds;
			const exists = current.includes(serviceId);
			const nextIds = exists
				? current.filter((id) => id !== serviceId)
				: [...current, serviceId];
			applyNextServiceIds(nextIds);
			if (exists) {
				const nextOverrides = { ...form.state.values.serviceOverrides };
				delete nextOverrides[String(serviceId)];
				form.setFieldValue("serviceOverrides", nextOverrides);
			}
		},
		[applyNextServiceIds, form],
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
			form.setFieldValue("serviceOverrides", nextOverrides);
		},
		[form],
	);

	const slotDurationMinutes = useMemo(() => {
		if (!slotMinuteBounds) return null;
		return Math.max(15, slotMinuteBounds.endMin - slotMinuteBounds.startMin);
	}, [slotMinuteBounds]);

	const durationExceedsSlotNotice = useMemo(() => {
		if (
			selectedServiceRows.length === 0 ||
			slotDurationMinutes === null ||
			durationSummary.totalDurationMinutes <= slotDurationMinutes
		) {
			return null;
		}
		return `เวลารวมของบริการ (${durationSummary.totalDurationMinutes} นาที) มากกว่าสล็อตเวลานัดเดิม (${slotDurationMinutes} นาที) ระบบจะคงเวลาสิ้นสุดเดิมไว้ หากต้องการขยายเวลานัด กรุณาใช้เมนู “เลื่อนนัดหมาย”`;
	}, [
		durationSummary.totalDurationMinutes,
		selectedServiceRows.length,
		slotDurationMinutes,
	]);

	const selectedServicesContextValue =
		useMemo<AppointmentSelectedServicesContextValue>(
			() => ({
				items: selectedServiceRows,
				totalDurationMinutes: durationSummary.totalDurationMinutes,
				isDisabled: isUpdatingAppointment,
				durationExceedsSlotNotice,
				onUpdateService: handleUpdateServiceDetail,
				onRemoveService: handleTogglePickerService,
			}),
			[
				durationExceedsSlotNotice,
				durationSummary.totalDurationMinutes,
				handleTogglePickerService,
				handleUpdateServiceDetail,
				isUpdatingAppointment,
				selectedServiceRows,
			],
		);

	const handleAfterPickerServiceCreated = useCallback(
		(created: CreatedAppointmentServiceRef) => {
			const current = form.state.values.selectedServiceIds;
			const nextIds = current.includes(created.serviceCatalogId)
				? current
				: [...current, created.serviceCatalogId];
			applyNextServiceIds(nextIds);
		},
		[applyNextServiceIds, form],
	);

	const handleSwitchSuggestedType = useCallback(
		(targetType: AppointmentTypeDto) => {
			form.setFieldValue("appointmentType", targetType);
			if (serviceCategories.length > 0) {
				setSelectedCategoryId(
					getParentCategoryIdForAppointmentType(targetType, serviceCategories),
				);
			}
		},
		[form, serviceCategories],
	);

	const servicesPickerValue = useMemo<AppointmentServicesPickerContextValue>(
		() => ({
			hasDraft: Boolean(appointment && isEditMode),
			appointmentType: currentValues.appointmentType,
			selectedServiceIds: currentValues.selectedServiceIds,
			selectedSpeciesGroup: appointment?.speciesGroup,
			serviceCatalogs,
			serviceCategories,
			selectedCategoryId,
			setSelectedCategoryId,
			onToggleService: handleTogglePickerService,
			onAfterServiceCreated: handleAfterPickerServiceCreated,
		}),
		[
			appointment,
			currentValues.appointmentType,
			currentValues.selectedServiceIds,
			handleAfterPickerServiceCreated,
			handleTogglePickerService,
			isEditMode,
			selectedCategoryId,
			serviceCatalogs,
			serviceCategories,
		],
	);

	return {
		hasAppointment: Boolean(appointment),
		formId: APPOINTMENT_DETAIL_EDIT_FORM_ID,
		form,
		isPending: isUpdatingAppointment,
		servicesPickerValue,
		selectedServicesContextValue,
		appointmentTypeOptions,
		bookingChannelOptions,
		vetOptions,
		serviceConsistency,
		handleSwitchSuggestedType,
		handleCancelEdit: requestCancelEdit,
	};
}
