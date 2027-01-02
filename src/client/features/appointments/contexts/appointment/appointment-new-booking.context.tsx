import type { FormValidateFn } from "@tanstack/react-form";
import { useSelector } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { useAppointmentClientRegistrationContext } from "#/client/features/appointments/contexts/appointment/appointment-client-registration.context";
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import type {
	AppointmentServicesPickerContextValue,
	CreatedAppointmentServiceRef,
} from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import { AppointmentServicesPickerProvider } from "#/client/features/appointments/contexts/appointment/appointment-services-picker.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { buildTimeSlotMinutes } from "#/client/features/appointments/helpers/appointment/appointment-calendar.helper";
import { getPetStatusBookingMeta } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { mapRegistryPetToAppointmentPatient } from "#/client/features/appointments/helpers/appointment/appointment-patient-mapper.helper";
import type {
	ServiceConsistencyEvaluation,
	ServicesDurationSummary,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import {
	calculateServicesDurationSummary,
	evaluateServiceConsistency,
	getParentCategoryIdForAppointmentType,
} from "#/client/features/appointments/helpers/appointment/appointment-service-matching.helper";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import type { AppointmentSelectedPatientState } from "#/client/features/appointments/models/appointment/appointment.model";
import type { AppointmentNewFormValues } from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import {
	APPOINTMENT_NEW_STEP_SCHEMAS,
	appointmentNewFormFullSchema,
	formatVeterinarianFieldValue,
	INITIAL_APPOINTMENT_NEW_FORM_VALUES,
	parseVeterinarianFieldValue,
	resolveAppointmentNewFieldStep,
} from "#/client/features/appointments/models/appointment/appointment-new-form.model";
import { useAppForm } from "#/client/shared/components/app-form";
import type { SlotAvailabilityEvaluation } from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	evaluateSlotAvailability,
	findNextAvailableSlots,
} from "#/client/shared/helpers/appointment-slot-availability.helper";
import {
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
} from "#/client/shared/helpers/bangkok-time.helper";
import { flattenServiceCategoryTree } from "#/client/shared/helpers/service-category-tree.helper";
import type {
	MultiStepFormApi,
	WizardStepNumber,
} from "#/client/shared/hooks/use-multi-step-form";
import {
	createStepFormSubmitValidator,
	resolveFirstFailedWizardStep,
	useFormValues,
	useMultiStepForm,
} from "#/client/shared/hooks/use-multi-step-form";
import type {
	ServiceCatalogItemDto,
	ServiceCategoryDto,
} from "#/shared/schemas/core/core-responses.schema";

export const APPOINTMENT_NEW_FORM_ID = "appointment-new-booking-form";

export interface SuggestedSlotOption {
	appointmentDate: string;
	startMinuteOfDay: number;
	endMinuteOfDay: number;
	veterinarianId: number | null;
	vetName: string;
	timeRangeLabel: string;
}

interface AppointmentNewBookingContextValue {
	form: MultiStepFormApi<AppointmentNewFormValues>;
	formId: string;
	currentStep: WizardStepNumber;
	isFirstStep: boolean;
	isLastStep: boolean;
	setFieldValue: <TField extends keyof AppointmentNewFormValues>(
		field: TField,
		value: AppointmentNewFormValues[TField],
	) => void;
	setMultipleFields: (patch: Partial<AppointmentNewFormValues>) => void;
	setFieldSubmitError: (
		field: Extract<keyof AppointmentNewFormValues, string>,
		message: string,
	) => void;
	clearFieldError: (
		field: Extract<keyof AppointmentNewFormValues, string>,
	) => void;
	selectedServices: readonly ServiceCatalogItemDto[];
	serviceCatalogs: readonly ServiceCatalogItemDto[];
	serviceCategories: readonly ServiceCategoryDto[];
	selectedCategoryId: number | "ALL";
	setSelectedCategoryId: (id: number | "ALL") => void;
	durationManuallyEdited: boolean;
	setDurationManuallyEdited: (manual: boolean) => void;
	durationSummary: ServicesDurationSummary;
	serviceConsistency: ServiceConsistencyEvaluation;
	slotEvaluation: SlotAvailabilityEvaluation;
	nextAvailableSlots: readonly SuggestedSlotOption[];
	isDirty: boolean;
	isSubmitting: boolean;
	isDiscardDialogOpen: boolean;
	setIsDiscardDialogOpen: (open: boolean) => void;
	confirmDiscardAndClose: () => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	handleTryNextStep: () => void;
	handlePrevStep: () => void;
	handleStepSelect: (targetStep: WizardStepNumber) => void;
	submitBooking: () => Promise<void>;
}

const AppointmentNewBookingContext =
	createContext<AppointmentNewBookingContextValue | null>(null);

export function AppointmentNewBookingProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { open, prefill, openWithPrefill, resetAndClose } =
		useAppointmentNewSheetContext();
	const { selectedDateParam } = useAppointmentsHeaderContext();
	const {
		petsById,
		ownersById,
		fetchPetDetailOrNull,
		setOnPatientCreatedHandler,
	} = useAppointmentClientRegistrationContext();
	const {
		appointments,
		vets,
		getVetShortName,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
	} = useAppointmentsBoardData();
	const { createAppointment, isCreatingAppointment } = useAppointmentActions();

	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCatalogs = serviceCatalogsQuery.data ?? [];
	const serviceCategories = useMemo(
		() => flattenServiceCategoryTree(serviceCategoriesQuery.data ?? []),
		[serviceCategoriesQuery.data],
	);

	const [isDirty, setIsDirty] = useState(false);
	const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
	const [selectedCategoryId, setSelectedCategoryId] = useState<number | "ALL">(
		"ALL",
	);
	const [durationManuallyEdited, setDurationManuallyEdited] = useState(false);

	const submitHandlerRef = useRef<
		((values: AppointmentNewFormValues) => Promise<void>) | null
	>(null);
	const invalidHandlerRef = useRef<
		((failedKeys: readonly string[]) => void) | null
	>(null);

	const validateOnSubmit = useMemo(
		() => createStepFormSubmitValidator(appointmentNewFormFullSchema),
		[],
	);

	const form = useAppForm<
		AppointmentNewFormValues,
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
		FormValidateFn<AppointmentNewFormValues>,
		undefined,
		undefined,
		undefined,
		undefined,
		never
	>({
		defaultValues: INITIAL_APPOINTMENT_NEW_FORM_VALUES,
		validators: {
			onSubmit: validateOnSubmit,
		},
		onSubmit: async ({ value }) => {
			await submitHandlerRef.current?.(value);
		},
		onSubmitInvalid: ({ formApi }) => {
			const failedKeys = Object.keys(formApi.getAllErrors().fields);
			invalidHandlerRef.current?.(failedKeys);
		},
	});

	const multiStep = useMultiStepForm<AppointmentNewFormValues>({
		form: form as MultiStepFormApi<AppointmentNewFormValues>,
		resetValues: INITIAL_APPOINTMENT_NEW_FORM_VALUES,
		totalSteps: 3,
		stepSchemas: APPOINTMENT_NEW_STEP_SCHEMAS,
	});

	const serviceCatalogsById = useMemo(
		() => new Map(serviceCatalogs.map((srv) => [srv.serviceCatalogId, srv])),
		[serviceCatalogs],
	);

	const openDefaultsRef = useRef({
		selectedDateParam,
		vets,
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		serviceCategories,
		serviceCatalogs,
	});
	openDefaultsRef.current = {
		selectedDateParam,
		vets,
		appointments,
		businessHours,
		calendarBounds,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		serviceCategories,
		serviceCatalogs,
	};
	const rebookedPetHydratedRef = useRef<number | null>(null);
	const linkedFollowUpIdRef = useRef<number | null>(null);
	const linkedVaccinePlanIdRef = useRef<number | null>(null);

	// Initialize form state whenever sheet opens/closes
	useEffect(() => {
		if (!open) {
			rebookedPetHydratedRef.current = null;
			linkedFollowUpIdRef.current = null;
			linkedVaccinePlanIdRef.current = null;
			form.reset(INITIAL_APPOINTMENT_NEW_FORM_VALUES, {
				keepDefaultValues: true,
			});
			multiStep.setCurrentStep(1);
			setIsDirty(false);
			setSelectedCategoryId("ALL");
			setDurationManuallyEdited(false);
			setIsDiscardDialogOpen(false);
			return;
		}

		rebookedPetHydratedRef.current = null;
		linkedFollowUpIdRef.current = prefill?.linkedFollowUpId ?? null;
		linkedVaccinePlanIdRef.current = prefill?.linkedVaccinePlanId ?? null;
		const defaults = openDefaultsRef.current;
		const targetDate = prefill?.appointmentDate ?? defaults.selectedDateParam;
		const targetVetId =
			prefill?.veterinarianId !== undefined
				? prefill.veterinarianId
				: (defaults.vets[0]?.employeeId ?? null);
		const targetType = prefill?.appointmentType ?? "CONSULTATION";
		const prefillServiceIds = prefill?.selectedServiceIds
			? [...prefill.selectedServiceIds]
			: [];
		const prefillServiceOverrides = prefill?.selectedServiceOverrides
			? { ...prefill.selectedServiceOverrides }
			: {};
		const prefillServices = defaults.serviceCatalogs.filter((srv) =>
			prefillServiceIds.includes(srv.serviceCatalogId),
		);
		const targetDuration =
			prefill?.durationMinutes ??
			(prefillServices.length > 0
				? calculateServicesDurationSummary(
						prefillServices,
						prefillServiceOverrides,
					).totalDurationMinutes
				: 30);

		let initialStartMinute = prefill?.startMinuteOfDay;
		if (initialStartMinute === undefined) {
			const candidateSlots = buildTimeSlotMinutes(
				defaults.calendarBounds.startMinute,
				defaults.calendarBounds.endMinute - targetDuration,
				30,
			);
			const firstAvailable = candidateSlots.find(
				(slotMin) =>
					evaluateSlotAvailability({
						appointmentDate: targetDate,
						startMinuteOfDay: slotMin,
						endMinuteOfDay: slotMin + targetDuration,
						veterinarianId: targetVetId,
						petId: prefill?.petId ?? null,
						appointmentType: targetType,
						businessHours: defaults.businessHours,
						closures: defaults.closures,
						workSchedules: defaults.workSchedules,
						approvedLeaves: defaults.approvedLeaves,
						scheduleExceptions: defaults.scheduleExceptions,
						appointments: defaults.appointments,
					}).isAvailable,
			);
			initialStartMinute = firstAvailable ?? 9 * 60;
		}

		const initialValues: AppointmentNewFormValues = {
			ownerId: prefill?.ownerId ?? prefill?.fallbackPatient?.ownerId ?? null,
			petId: prefill?.petId ?? prefill?.fallbackPatient?.petId ?? null,
			selectedPatient: prefill?.fallbackPatient ?? null,
			appointmentType: targetType,
			appointmentDate: targetDate,
			startMinuteOfDay: String(initialStartMinute),
			durationMinutes: String(targetDuration),
			veterinarianId: formatVeterinarianFieldValue(targetVetId),
			appointmentReason: prefill?.appointmentReason ?? "",
			bookingChannel: prefill?.bookingChannel ?? "COUNTER",
			internalNotes: "",
			selectedServiceIds: prefillServiceIds,
			serviceOverrides: prefillServiceOverrides,
			confirmImmediately: false,
		};

		form.reset(initialValues, { keepDefaultValues: true });
		multiStep.setCurrentStep(1);
		multiStep.clearAllSubmitErrors();
		setIsDirty(false);
		setDurationManuallyEdited(false);
		setSelectedCategoryId(
			defaults.serviceCategories.length > 0
				? getParentCategoryIdForAppointmentType(
						targetType,
						defaults.serviceCategories,
					)
				: "ALL",
		);
	}, [
		open,
		prefill,
		form,
		multiStep.clearAllSubmitErrors,
		multiStep.setCurrentStep,
	]);

	const setFieldValue = useCallback(
		<TField extends keyof AppointmentNewFormValues>(
			field: TField,
			value: AppointmentNewFormValues[TField],
		) => {
			multiStep.setFieldValue(field, value);
			setIsDirty(true);
		},
		[multiStep],
	);

	const setMultipleFields = useCallback(
		(patch: Partial<AppointmentNewFormValues>) => {
			multiStep.setMultipleFields(patch);
			setIsDirty(true);
		},
		[multiStep],
	);

	// Register auto-select callback when creating a pet inline
	useEffect(() => {
		const handlePatientCreated = (patient: AppointmentSelectedPatientState) => {
			setMultipleFields({
				ownerId: patient.ownerId,
				petId: patient.petId,
				selectedPatient: patient,
			});
		};
		setOnPatientCreatedHandler(handlePatientCreated);
		return () => {
			setOnPatientCreatedHandler(null);
		};
	}, [setMultipleFields, setOnPatientCreatedHandler]);

	// Hydrate selectedPatient when rebooking with prefill.petId once client directory finishes loading
	useEffect(() => {
		const targetPetId = prefill?.petId;
		if (!open || !targetPetId) return;
		if (rebookedPetHydratedRef.current === targetPetId) return;
		const pet = petsById.get(targetPetId);
		if (!pet) return;

		rebookedPetHydratedRef.current = targetPetId;
		let cancelled = false;

		void (async () => {
			const detail = await fetchPetDetailOrNull(pet.petId);
			if (cancelled) return;
			const matchedOwner = ownersById.get(pet.owner.ownerId) ?? null;
			const patient = mapRegistryPetToAppointmentPatient(
				pet,
				detail,
				matchedOwner,
			);
			multiStep.setMultipleFields({
				ownerId: patient.ownerId,
				petId: patient.petId,
				selectedPatient: patient,
			});
		})();

		return () => {
			cancelled = true;
		};
	}, [
		fetchPetDetailOrNull,
		multiStep.setMultipleFields,
		open,
		ownersById,
		petsById,
		prefill?.petId,
	]);

	// Watch relevant reactive slices of TanStack Form store
	const watched = useFormValues(
		form as MultiStepFormApi<AppointmentNewFormValues>,
		[
			"petId",
			"selectedPatient",
			"appointmentType",
			"appointmentDate",
			"startMinuteOfDay",
			"durationMinutes",
			"veterinarianId",
			"selectedServiceIds",
			"serviceOverrides",
		] as const,
	);

	const startMinuteNum = Number(watched.startMinuteOfDay) || 9 * 60;
	const durationMinutesNum = Number(watched.durationMinutes) || 30;
	const vetIdNum = parseVeterinarianFieldValue(watched.veterinarianId);

	const selectedServices = useMemo<readonly ServiceCatalogItemDto[]>(() => {
		const resolved: ServiceCatalogItemDto[] = [];
		for (const serviceId of watched.selectedServiceIds) {
			const item = serviceCatalogsById.get(serviceId);
			if (item) resolved.push(item);
		}
		return resolved;
	}, [serviceCatalogsById, watched.selectedServiceIds]);

	const durationSummary = useMemo(
		() =>
			calculateServicesDurationSummary(
				selectedServices,
				watched.serviceOverrides,
			),
		[selectedServices, watched.serviceOverrides],
	);

	const serviceConsistency = useMemo(
		() =>
			evaluateServiceConsistency({
				appointmentType: watched.appointmentType,
				selectedServices,
				petSpeciesGroup: watched.selectedPatient?.patientSnapshot.speciesGroup,
				categories: serviceCategories,
			}),
		[
			selectedServices,
			serviceCategories,
			watched.appointmentType,
			watched.selectedPatient?.patientSnapshot.speciesGroup,
		],
	);

	const slotEvaluation = useMemo(() => {
		if (!watched.appointmentDate) {
			return { isAvailable: true, hardConflicts: [], advisories: [] };
		}
		return evaluateSlotAvailability({
			appointmentDate: watched.appointmentDate,
			startMinuteOfDay: startMinuteNum,
			endMinuteOfDay: startMinuteNum + durationMinutesNum,
			veterinarianId: vetIdNum,
			petId: watched.petId,
			petStatus: watched.selectedPatient?.petStatus ?? null,
			appointmentType: watched.appointmentType,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
		});
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		closures,
		durationMinutesNum,
		scheduleExceptions,
		startMinuteNum,
		vetIdNum,
		watched.appointmentDate,
		watched.appointmentType,
		watched.petId,
		watched.selectedPatient?.petStatus,
		workSchedules,
	]);

	const nextAvailableSlots = useMemo<readonly SuggestedSlotOption[]>(() => {
		if (!watched.appointmentDate || slotEvaluation.isAvailable) return [];
		const slots = findNextAvailableSlots({
			appointmentDate: watched.appointmentDate,
			fromMinuteOfDay: startMinuteNum,
			startBoundMinute: calendarBounds.startMinute,
			endBoundMinute: calendarBounds.endMinute,
			durationMinutes: durationMinutesNum,
			veterinarianId: vetIdNum,
			petId: watched.petId,
			petStatus: watched.selectedPatient?.petStatus ?? null,
			appointmentType: watched.appointmentType,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			scheduleExceptions,
			appointments,
			limit: 3,
		});
		const vetLabel = getVetShortName(vetIdNum);
		return slots.map((slot) => ({
			appointmentDate: watched.appointmentDate,
			startMinuteOfDay: slot.startMinuteOfDay,
			endMinuteOfDay: slot.endMinuteOfDay,
			veterinarianId: vetIdNum,
			vetName: vetLabel,
			timeRangeLabel: `${formatMinutesToHhMm(slot.startMinuteOfDay)} - ${formatMinutesToHhMm(slot.endMinuteOfDay)} น.`,
		}));
	}, [
		appointments,
		approvedLeaves,
		businessHours,
		calendarBounds,
		closures,
		durationMinutesNum,
		getVetShortName,
		scheduleExceptions,
		slotEvaluation.isAvailable,
		startMinuteNum,
		vetIdNum,
		watched.appointmentDate,
		watched.appointmentType,
		watched.petId,
		watched.selectedPatient?.petStatus,
		workSchedules,
	]);

	const validateStep1CustomGuards = useCallback((): boolean => {
		const vals = form.state.values;
		if (!vals.selectedPatient) {
			multiStep.setFieldSubmitError(
				"petId",
				"กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยงก่อนไปขั้นตอนถัดไป",
			);
			return false;
		}
		const statusMeta = getPetStatusBookingMeta(vals.selectedPatient.petStatus);
		if (!statusMeta.canBook) {
			multiStep.setFieldSubmitError(
				"petId",
				`ไม่สามารถสร้างนัดให้สัตว์เลี้ยงสถานะ "${statusMeta.label}" ได้`,
			);
			return false;
		}
		if (!slotEvaluation.isAvailable) {
			multiStep.setFieldSubmitError(
				"startMinuteOfDay",
				slotEvaluation.hardConflicts[0]?.message ?? "ช่วงเวลาที่เลือกไม่สามารถจองได้",
			);
			return false;
		}
		return true;
	}, [form, multiStep, slotEvaluation]);

	const handleTryNextStep = useCallback(() => {
		if (!multiStep.validateStep(multiStep.currentStep)) {
			return;
		}
		if (multiStep.currentStep === 1 && !validateStep1CustomGuards()) {
			return;
		}
		multiStep.nextStep();
	}, [multiStep, validateStep1CustomGuards]);

	const handlePrevStep = useCallback(() => {
		multiStep.prevStep();
	}, [multiStep]);

	const handleStepSelect = useCallback(
		(targetStep: WizardStepNumber) => {
			if (targetStep >= multiStep.currentStep) return;
			multiStep.goToStep(targetStep);
		},
		[multiStep],
	);

	const confirmDiscardAndClose = useCallback(() => {
		setIsDiscardDialogOpen(false);
		resetAndClose();
	}, [resetAndClose]);

	const formIsDirty = useSelector(form.store, (state) => state.isDirty);
	const effectiveIsDirty = isDirty || formIsDirty;

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				openWithPrefill();
				return;
			}
			if (isCreatingAppointment) return;
			if (effectiveIsDirty) {
				setIsDiscardDialogOpen(true);
				return;
			}
			resetAndClose();
		},
		[effectiveIsDirty, isCreatingAppointment, openWithPrefill, resetAndClose],
	);

	invalidHandlerRef.current = (failedKeys) => {
		const firstStep = resolveFirstFailedWizardStep(
			failedKeys,
			resolveAppointmentNewFieldStep,
			3,
		);
		if (firstStep !== multiStep.currentStep) {
			multiStep.setCurrentStep(firstStep);
		}
	};

	submitHandlerRef.current = async (values) => {
		if (isCreatingAppointment) return;
		if (!values.ownerId || !values.petId || !values.selectedPatient) {
			multiStep.setCurrentStep(1);
			multiStep.setFieldSubmitError("petId", "กรุณาเลือกเจ้าของสัตว์เลี้ยงและสัตว์เลี้ยง");
			return;
		}
		const statusMeta = getPetStatusBookingMeta(
			values.selectedPatient.petStatus,
		);
		if (!statusMeta.canBook) {
			multiStep.setCurrentStep(1);
			multiStep.setFieldSubmitError(
				"petId",
				`ไม่สามารถสร้างนัดให้สัตว์เลี้ยงสถานะ "${statusMeta.label}" ได้`,
			);
			return;
		}
		if (!slotEvaluation.isAvailable) {
			multiStep.setFieldSubmitError(
				"startMinuteOfDay",
				slotEvaluation.hardConflicts[0]?.message ??
					"ระยะเวลาบริการใหม่ทำให้ช่วงเวลาที่เลือกชนกับตารางอื่น กรุณาย้อนกลับ Step 1 เพื่อปรับเวลา",
			);
			return;
		}

		const sMin = Number(values.startMinuteOfDay) || 9 * 60;
		const dMin = Number(values.durationMinutes) || 30;
		const vId = parseVeterinarianFieldValue(values.veterinarianId);

		const mappedServices = values.selectedServiceIds
			.map((id) => serviceCatalogsById.get(id))
			.filter((srv): srv is ServiceCatalogItemDto => srv !== undefined)
			.map((srv) => {
				const override = values.serviceOverrides[String(srv.serviceCatalogId)];
				const trimmedNotes = override?.notes?.trim() ?? "";
				return {
					serviceCatalogId: srv.serviceCatalogId,
					durationMinutes:
						override?.durationMinutes && override.durationMinutes > 0
							? override.durationMinutes
							: srv.defaultDurationMinutes,
					notes: trimmedNotes.length > 0 ? trimmedNotes : null,
				};
			});

		if (mappedServices.length === 0) {
			multiStep.setCurrentStep(2);
			multiStep.setFieldSubmitError(
				"selectedServiceIds",
				"กรุณาเลือกบริการอย่างน้อย 1 รายการ",
			);
			return;
		}

		const response = await createAppointment({
			ownerId: values.ownerId,
			petId: values.petId,
			patientSnapshot: values.selectedPatient.patientSnapshot,
			appointmentType: values.appointmentType,
			appointmentDate: values.appointmentDate,
			scheduledStartAt: buildBangkokIsoDateTime(values.appointmentDate, sMin),
			scheduledEndAt: buildBangkokIsoDateTime(
				values.appointmentDate,
				sMin + dMin,
			),
			veterinarianId: vId,
			appointmentReason: values.appointmentReason.trim(),
			bookingChannel: values.bookingChannel,
			internalNotes: values.internalNotes.trim() || null,
			services: mappedServices,
			confirmImmediately: values.confirmImmediately,
			linkedFollowUpId: linkedFollowUpIdRef.current,
			linkedVaccinePlanId: linkedVaccinePlanIdRef.current,
		});

		if (response) {
			resetAndClose();
		}
	};

	const submitBooking = useCallback(async () => {
		await multiStep.submitForm();
	}, [multiStep]);

	const handleTogglePickerService = useCallback(
		(serviceId: number) => {
			multiStep.clearFieldError("selectedServiceIds");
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
			const summary = calculateServicesDurationSummary(
				nextServices,
				nextOverrides,
			);
			setMultipleFields({
				selectedServiceIds: nextIds,
				serviceOverrides: nextOverrides,
				durationMinutes: String(summary.totalDurationMinutes),
			});
		},
		[
			durationManuallyEdited,
			form,
			multiStep,
			serviceCatalogs,
			setMultipleFields,
		],
	);

	const handleAfterPickerServiceCreated = useCallback(
		(created: CreatedAppointmentServiceRef) => {
			multiStep.clearFieldError("selectedServiceIds");
			const currentIds = form.state.values.selectedServiceIds;
			const nextIds = currentIds.includes(created.serviceCatalogId)
				? currentIds
				: [...currentIds, created.serviceCatalogId];
			if (durationManuallyEdited) {
				setFieldValue("selectedServiceIds", nextIds);
				return;
			}
			const nextServices = [...serviceCatalogs, created].filter((srv) =>
				nextIds.includes(srv.serviceCatalogId),
			);
			setMultipleFields({
				selectedServiceIds: nextIds,
				durationMinutes: String(
					calculateServicesDurationSummary(
						nextServices,
						form.state.values.serviceOverrides,
					).totalDurationMinutes,
				),
			});
		},
		[
			durationManuallyEdited,
			form,
			multiStep,
			serviceCatalogs,
			setFieldValue,
			setMultipleFields,
		],
	);

	const servicesPickerValue = useMemo<AppointmentServicesPickerContextValue>(
		() => ({
			hasDraft: open,
			appointmentType: watched.appointmentType,
			selectedServiceIds: watched.selectedServiceIds,
			selectedSpeciesGroup:
				watched.selectedPatient?.patientSnapshot.speciesGroup,
			serviceCatalogs,
			serviceCategories,
			selectedCategoryId,
			setSelectedCategoryId,
			onToggleService: handleTogglePickerService,
			onAfterServiceCreated: handleAfterPickerServiceCreated,
		}),
		[
			handleAfterPickerServiceCreated,
			handleTogglePickerService,
			open,
			selectedCategoryId,
			serviceCatalogs,
			serviceCategories,
			watched.appointmentType,
			watched.selectedPatient?.patientSnapshot.speciesGroup,
			watched.selectedServiceIds,
		],
	);

	const value = useMemo<AppointmentNewBookingContextValue>(
		() => ({
			form: form as MultiStepFormApi<AppointmentNewFormValues>,
			formId: APPOINTMENT_NEW_FORM_ID,
			currentStep: multiStep.currentStep,
			isFirstStep: multiStep.currentStep === 1,
			isLastStep: multiStep.currentStep === 3,
			setFieldValue,
			setMultipleFields,
			setFieldSubmitError: multiStep.setFieldSubmitError,
			clearFieldError: multiStep.clearFieldError,
			selectedServices,
			serviceCatalogs,
			serviceCategories,
			selectedCategoryId,
			setSelectedCategoryId,
			durationManuallyEdited,
			setDurationManuallyEdited,
			durationSummary,
			serviceConsistency,
			slotEvaluation,
			nextAvailableSlots,
			isDirty: effectiveIsDirty,
			isSubmitting: isCreatingAppointment,
			isDiscardDialogOpen,
			setIsDiscardDialogOpen,
			confirmDiscardAndClose,
			handleSheetOpenChange,
			handleTryNextStep,
			handlePrevStep,
			handleStepSelect,
			submitBooking,
		}),
		[
			confirmDiscardAndClose,
			durationManuallyEdited,
			durationSummary,
			form,
			handlePrevStep,
			handleSheetOpenChange,
			handleStepSelect,
			handleTryNextStep,
			isCreatingAppointment,
			isDiscardDialogOpen,
			multiStep.clearFieldError,
			multiStep.currentStep,
			multiStep.setFieldSubmitError,
			nextAvailableSlots,
			selectedCategoryId,
			selectedServices,
			serviceCatalogs,
			serviceCategories,
			serviceConsistency,
			setFieldValue,
			setMultipleFields,
			slotEvaluation,
			submitBooking,
			effectiveIsDirty,
		],
	);

	return (
		<AppointmentNewBookingContext.Provider value={value}>
			<AppointmentServicesPickerProvider value={servicesPickerValue}>
				<form.AppForm>{children}</form.AppForm>
			</AppointmentServicesPickerProvider>
		</AppointmentNewBookingContext.Provider>
	);
}

export function useAppointmentNewBookingContext() {
	const context = useContext(AppointmentNewBookingContext);
	if (!context) {
		throw new Error(
			"useAppointmentNewBookingContext must be used within AppointmentNewBookingProvider",
		);
	}
	return context;
}
