import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useCancelAppointmentMutation } from "#/client/caches/appointments-old/mutates/cancel-appointment.mutate";
import { useCancelFollowUpMutation } from "#/client/caches/appointments-old/mutates/cancel-follow-up.mutate";
import { useCancelScheduleExceptionMutation } from "#/client/caches/appointments-old/mutates/cancel-schedule-exception.mutate";
import { useCheckInAppointmentMutation } from "#/client/caches/appointments-old/mutates/check-in-appointment.mutate";
import { useCreateAppointmentMutation } from "#/client/caches/appointments-old/mutates/create-appointment.mutate";
import { useCreateScheduleExceptionMutation } from "#/client/caches/appointments-old/mutates/create-schedule-exception.mutate";
import { useMarkNoShowMutation } from "#/client/caches/appointments-old/mutates/mark-no-show.mutate";
import { useReassignAppointmentVetMutation } from "#/client/caches/appointments-old/mutates/reassign-appointment-vet.mutate";
import { useRecordFollowUpContactMutation } from "#/client/caches/appointments-old/mutates/record-follow-up-contact.mutate";
import { useRegisterDirectoryOwnerMutation } from "#/client/caches/appointments-old/mutates/register-directory-owner.mutate";
import { useRegisterDirectoryPetMutation } from "#/client/caches/appointments-old/mutates/register-directory-pet.mutate";
import { useRescheduleAppointmentMutation } from "#/client/caches/appointments-old/mutates/reschedule-appointment.mutate";
import { useResetAppointmentsMockMutation } from "#/client/caches/appointments-old/mutates/reset-appointments-mock.mutate";
import { useSendAppointmentReminderMutation } from "#/client/caches/appointments-old/mutates/send-appointment-reminder.mutate";
import { useSkipVaccinePlanMutation } from "#/client/caches/appointments-old/mutates/skip-vaccine-plan.mutate";
import { useUpdateAppointmentMutation } from "#/client/caches/appointments-old/mutates/update-appointment.mutate";
import { useUpdateConfirmationMutation } from "#/client/caches/appointments-old/mutates/update-confirmation.mutate";
import { getAppointmentsWorkspaceQuery } from "#/client/caches/appointments-old/queries/get-appointments-workspace.query";
import { useCreateServiceCatalogMutation } from "#/client/caches/core/mutates/create-service-catalog.mutate";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { useResetCoreMockMutation } from "#/client/caches/core/mutates/reset-core-mock.mutate";
import { getClinicScheduleConfigQuery } from "#/client/caches/core/queries/get-clinic-schedule-config.query";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import type {
	AppointmentOwnerDirectoryRecord,
	AppointmentPetDirectoryRecord,
	AppointmentsTab,
	CalendarMode,
	CalendarVetKey,
	MobileVetFilterKey,
} from "#/client/features/appointments-old/models/appointments.model";
import { addMonthsToIsoDate } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { appointmentsRouteSearchSchema } from "#/client/features/appointments-old/models/appointments-route-search.model";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import {
	addDaysToIsoDate,
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import { formatSpeciesDisplayLabel } from "#/client/shared/helpers/pet-display.helper";
import type {
	AppointmentDirectoryPetDto,
	AppointmentItemDto,
	AppointmentReminderItemDto,
	AppointmentVetSummaryDto,
	CancelAppointmentInput,
	CheckInAppointmentInput,
	ConfirmationStatusDto,
	CreateAppointmentInput,
	CreateAppointmentReminderInput,
	CreateScheduleExceptionInput,
	MarkNoShowInput,
	ReassignAppointmentVetInput,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	RescheduleAppointmentInput,
	UpdateAppointmentInput,
	VetApprovedLeaveDto,
	VeterinarianScheduleExceptionDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/appointments-old.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	CreateServiceCatalogInput,
	CreateServiceCategoryInput,
} from "#/shared/schemas/core/core-inputs.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core/core-responses.schema";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";

function mapPetGroupToAppointmentSpecies(
	speciesCode: string | undefined,
): CoreSpeciesGroupDto {
	switch (speciesCode?.trim().toUpperCase()) {
		case "CANINE":
		case "DOG":
		case "สุนัข":
			return "CANINE";
		case "FELINE":
		case "CAT":
		case "แมว":
			return "FELINE";
		case "RABBIT":
		case "กระต่าย":
			return "RABBIT";
		case "HAMSTER":
		case "แฮมสเตอร์":
			return "HAMSTER";
		case "AVIAN":
		case "BIRD":
		case "นก":
			return "AVIAN";
		case "SNAKE":
		case "งู":
			return "SNAKE";
		case "TURTLE":
		case "เต่า":
			return "TURTLE";
		default:
			return "EXOTIC";
	}
}

function mapDirectoryPetToRecord(
	pet: AppointmentDirectoryPetDto,
): AppointmentPetDirectoryRecord {
	return {
		petId: pet.petId,
		petCode: pet.petCode,
		ownerId: pet.ownerId,
		petName: pet.petName,
		speciesName: pet.speciesName,
		speciesGroup: pet.speciesGroup,
		breedName: pet.breedName,
		ageLabel: pet.ageLabel,
		status: pet.status,
		temperament: pet.demographics.temperament,
	};
}

export interface AppointmentsCheckInRequest
	extends Omit<CheckInAppointmentInput, "openEncounterImmediately"> {
	openEncounterImmediately?: boolean;
}

export interface AppointmentsWorkspaceContextValue {
	todayIso: string;
	vets: readonly AppointmentVetSummaryDto[];
	serviceCategories: readonly ServiceCategoryDto[];
	serviceCatalogs: readonly ServiceCatalogItemDto[];
	servicePrices: readonly ServicePriceDto[];
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly VetApprovedLeaveDto[];
	owners: readonly AppointmentOwnerDirectoryRecord[];
	ownerListItemsForPetDialog: readonly OwnerListItem[];
	pets: readonly AppointmentPetDirectoryRecord[];
	appointments: readonly AppointmentItemDto[];
	reminders: readonly AppointmentReminderItemDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	followUps: readonly RecallFollowUpItemDto[];
	vaccinePlans: readonly RecallVaccinePlanItemDto[];
	activeTab: AppointmentsTab;
	setActiveTab: (tab: AppointmentsTab) => void;
	calendarMode: CalendarMode;
	setCalendarMode: (mode: CalendarMode) => void;
	selectedDate: string;
	setSelectedDate: (isoDate: string) => void;
	navigateCalendarPeriod: (direction: -1 | 1) => void;
	jumpToToday: () => void;
	mobileVetFilter: MobileVetFilterKey;
	setMobileVetFilter: (key: MobileVetFilterKey) => void;
	visibleVetKeys: readonly CalendarVetKey[];
	toggleVisibleVetKey: (key: CalendarVetKey) => void;
	selectAllVets: () => void;
	clearAllVets: () => void;
	showScheduleOverlays: boolean;
	setShowScheduleOverlays: (show: boolean) => void;
	showInactiveAppointments: boolean;
	setShowInactiveAppointments: (show: boolean) => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
	getVetShortName: (veterinarianId: number | null) => string;
	getRemindersForAppointment: (
		appointmentId: number,
	) => readonly AppointmentReminderItemDto[];
	createAppointment: (
		input: CreateAppointmentInput,
	) => Promise<AppointmentItemDto | null>;
	updateAppointment: (
		input: UpdateAppointmentInput,
	) => Promise<AppointmentItemDto | null>;
	rescheduleAppointment: (
		input: RescheduleAppointmentInput,
	) => Promise<AppointmentItemDto | null>;
	reassignAppointmentVet: (
		input: ReassignAppointmentVetInput,
	) => Promise<AppointmentItemDto | null>;
	updateConfirmationStatus: (
		appointmentId: number,
		status: ConfirmationStatusDto,
	) => void;
	confirmBooking: (appointmentId: number) => void;
	checkInAppointment: (input: AppointmentsCheckInRequest) => Promise<void>;
	markNoShow: (input: MarkNoShowInput) => void;
	cancelAppointment: (input: CancelAppointmentInput) => void;
	createReminder: (input: CreateAppointmentReminderInput) => void;
	createScheduleException: (
		input: CreateScheduleExceptionInput,
	) => Promise<boolean>;
	cancelScheduleException: (scheduleExceptionId: number) => void;
	skipVaccinePlan: (vaccinationPlanId: number, reason: string) => void;
	recordFollowUpContact: (followUpId: number, note: string) => void;
	cancelFollowUp: (followUpId: number, reason: string) => void;
	registerOwnerFromDialog: (
		payload: OwnerWritePayload,
	) => Promise<OwnerDetailsResponse>;
	registerPetFromDialog: (
		payload: PetCreatedPayload,
	) => AppointmentPetDirectoryRecord | null;
	createServiceCategory: (
		input: CreateServiceCategoryInput,
	) => Promise<ServiceCategoryDto>;
	createServiceCatalog: (
		input: CreateServiceCatalogInput,
	) => Promise<ServiceCatalogItemDto>;
	isCreatingServiceCategory: boolean;
	isCreatingServiceCatalog: boolean;
	resetMockData: () => void;
}

const AppointmentsWorkspaceContext =
	createContext<AppointmentsWorkspaceContextValue | null>(null);

export function AppointmentsWorkspaceProvider({
	children,
}: {
	children: ReactNode;
}) {
	const navigate = useNavigate();
	const rawSearch = useSearch({ strict: false });
	const parsedSearch = useMemo(() => {
		const res = appointmentsRouteSearchSchema.safeParse(rawSearch);
		return res.success ? res.data : {};
	}, [rawSearch]);

	const workspaceQuery = useQuery(getAppointmentsWorkspaceQuery());
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const servicePricesQuery = useQuery(listServicePricesQuery());
	const clinicScheduleConfigQuery = useQuery(getClinicScheduleConfigQuery());

	const createAppointmentMutation = useCreateAppointmentMutation();
	const updateAppointmentMutation = useUpdateAppointmentMutation();
	const rescheduleAppointmentMutation = useRescheduleAppointmentMutation();
	const cancelAppointmentMutation = useCancelAppointmentMutation();
	const markNoShowMutation = useMarkNoShowMutation();
	const reassignAppointmentVetMutation = useReassignAppointmentVetMutation();
	const updateConfirmationMutation = useUpdateConfirmationMutation();
	const checkInAppointmentMutation = useCheckInAppointmentMutation();
	const sendReminderMutation = useSendAppointmentReminderMutation();
	const createScheduleExceptionMutation = useCreateScheduleExceptionMutation();
	const cancelScheduleExceptionMutation = useCancelScheduleExceptionMutation();
	const skipVaccinePlanMutation = useSkipVaccinePlanMutation();
	const recordFollowUpContactMutation = useRecordFollowUpContactMutation();
	const cancelFollowUpMutation = useCancelFollowUpMutation();
	const registerDirectoryOwnerMutation = useRegisterDirectoryOwnerMutation();
	const registerDirectoryPetMutation = useRegisterDirectoryPetMutation();
	const resetAppointmentsMockMutation = useResetAppointmentsMockMutation();
	const createServiceCategoryMutation = useCreateServiceCategoryMutation();
	const createServiceCatalogMutation = useCreateServiceCatalogMutation();
	const resetCoreMockMutation = useResetCoreMockMutation();

	const snapshot = workspaceQuery.data;
	const todayIso = snapshot.referenceTodayIso;
	const vets = snapshot.vets;
	const serviceCategories = serviceCategoriesQuery.data;
	const serviceCatalogs = serviceCatalogsQuery.data;
	const servicePrices = servicePricesQuery.data;
	const businessHours = clinicScheduleConfigQuery.data.businessHours;
	const closures = clinicScheduleConfigQuery.data.closures;

	const owners = useMemo<readonly AppointmentOwnerDirectoryRecord[]>(
		() =>
			snapshot.owners.map((owner) => ({
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				displayName: owner.displayName,
				phoneNumber: owner.phoneNumber,
				lineId: owner.lineId,
				email: owner.email,
				appointmentConsent: owner.appointmentConsent,
			})),
		[snapshot.owners],
	);

	const pets = useMemo<readonly AppointmentPetDirectoryRecord[]>(
		() => snapshot.pets.map(mapDirectoryPetToRecord),
		[snapshot.pets],
	);

	const [activeTab, setActiveTabState] = useState<AppointmentsTab>(() => {
		if (parsedSearch.view) return parsedSearch.view;
		if (parsedSearch.openCreate || parsedSearch.appointmentId !== undefined) {
			return "calendar";
		}
		return "today";
	});
	const [calendarMode, setCalendarModeState] = useState<CalendarMode>(
		() => parsedSearch.calendarMode ?? "day",
	);
	const [selectedDate, setSelectedDateState] = useState<string>(
		() => parsedSearch.date ?? todayIso,
	);
	const [mobileVetFilter, setMobileVetFilter] = useState<MobileVetFilterKey>(
		() => parsedSearch.vetId ?? "ALL",
	);
	const [visibleVetKeys, setVisibleVetKeys] = useState<CalendarVetKey[]>(() => {
		if (parsedSearch.vetId !== undefined) {
			return [parsedSearch.vetId];
		}
		return [...vets.map((vet) => vet.employeeId), "UNASSIGNED"];
	});
	const [showScheduleOverlays, setShowScheduleOverlays] = useState(true);
	const [showInactiveAppointments, setShowInactiveAppointments] =
		useState(false);

	const syncSearchParams = useCallback(
		(patch: Record<string, string | number | boolean | undefined>) => {
			void navigate({
				to: "/appointments-old",
				search: (prev) => ({
					...prev,
					...patch,
				}),
				replace: true,
			});
		},
		[navigate],
	);

	const setActiveTab = useCallback(
		(tab: AppointmentsTab) => {
			setActiveTabState(tab);
			syncSearchParams({ view: tab });
		},
		[syncSearchParams],
	);

	const setCalendarMode = useCallback(
		(mode: CalendarMode) => {
			setCalendarModeState(mode);
			syncSearchParams({ calendarMode: mode });
		},
		[syncSearchParams],
	);

	const setSelectedDate = useCallback(
		(isoDate: string) => {
			setSelectedDateState(isoDate);
			syncSearchParams({ date: isoDate });
		},
		[syncSearchParams],
	);

	const navigateCalendarPeriod = useCallback(
		(direction: -1 | 1) => {
			const nextDate =
				calendarMode === "day"
					? addDaysToIsoDate(selectedDate, direction)
					: calendarMode === "week"
						? addDaysToIsoDate(selectedDate, direction * 7)
						: addMonthsToIsoDate(selectedDate, direction);
			setSelectedDate(nextDate);
		},
		[calendarMode, selectedDate, setSelectedDate],
	);

	const jumpToToday = useCallback(() => {
		setSelectedDate(todayIso);
	}, [setSelectedDate, todayIso]);

	const toggleVisibleVetKey = useCallback((key: CalendarVetKey) => {
		setVisibleVetKeys((prev) =>
			prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
		);
	}, []);

	const selectAllVets = useCallback(() => {
		setVisibleVetKeys([...vets.map((vet) => vet.employeeId), "UNASSIGNED"]);
	}, [vets]);

	const clearAllVets = useCallback(() => {
		setVisibleVetKeys([]);
	}, []);

	const getVetDisplayName = useCallback(
		(veterinarianId: number | null) => {
			if (veterinarianId === null) return "ยังไม่ระบุสัตวแพทย์";
			const vet = vets.find((item) => item.employeeId === veterinarianId);
			return vet?.fullName ?? "ไม่ระบุชื่อ";
		},
		[vets],
	);

	const getVetShortName = useCallback(
		(veterinarianId: number | null) => {
			if (veterinarianId === null) return "ยังไม่ระบุหมอ";
			const vet = vets.find((item) => item.employeeId === veterinarianId);
			return vet?.shortName ?? "ไม่ระบุหมอ";
		},
		[vets],
	);

	const getRemindersForAppointment = useCallback(
		(appointmentId: number) =>
			snapshot.reminders
				.filter((item) => item.appointmentId === appointmentId)
				.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
		[snapshot.reminders],
	);

	const ownerListItemsForPetDialog = useMemo<readonly OwnerListItem[]>(() => {
		const fallbackCreatedAt = buildBangkokIsoDateTime(todayIso, 8 * 60);
		return snapshot.owners.map((owner) => {
			const base = {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode as OwnerListItem["ownerCode"],
				firstName: owner.firstName,
				phoneNumber: owner.phoneNumber,
				lineId: owner.lineId,
				email: owner.email,
				taxId: owner.taxId ?? "1100000000001",
				acquisitionChannel: owner.acquisitionChannel,
				defaultAddress: null,
				consents: {
					privacyPolicy: owner.privacyPolicyConsent,
					appointment: owner.appointmentConsent,
				},
				createdAt: fallbackCreatedAt,
			};
			if (
				owner.ownerType === "INDIVIDUAL" &&
				(owner.prefix === "MR" ||
					owner.prefix === "MRS" ||
					owner.prefix === "MS")
			) {
				return {
					...base,
					ownerType: "INDIVIDUAL" as const,
					prefix: owner.prefix,
					lastName: owner.lastName,
				};
			}
			const juristicPrefix =
				owner.prefix === "COMMERCIAL" ||
				owner.prefix === "NON_PROFIT" ||
				owner.prefix === "OTHER"
					? owner.prefix
					: ("COMMERCIAL" as const);
			return {
				...base,
				ownerType: "JURISTIC" as const,
				prefix: juristicPrefix,
				lastName: null,
			};
		});
	}, [snapshot.owners, todayIso]);

	const createAppointment = useCallback(
		async (
			input: CreateAppointmentInput,
		): Promise<AppointmentItemDto | null> => {
			try {
				const result = await createAppointmentMutation.mutateAsync(input);
				setSelectedDate(result.appointment.appointmentDate);
				return result.appointment;
			} catch {
				return null;
			}
		},
		[createAppointmentMutation, setSelectedDate],
	);

	const updateAppointment = useCallback(
		async (
			input: UpdateAppointmentInput,
		): Promise<AppointmentItemDto | null> => {
			try {
				const result = await updateAppointmentMutation.mutateAsync(input);
				return result.appointment;
			} catch {
				return null;
			}
		},
		[updateAppointmentMutation],
	);

	const rescheduleAppointment = useCallback(
		async (
			input: RescheduleAppointmentInput,
		): Promise<AppointmentItemDto | null> => {
			try {
				const result = await rescheduleAppointmentMutation.mutateAsync(input);
				return result.newAppointment;
			} catch {
				return null;
			}
		},
		[rescheduleAppointmentMutation],
	);

	const reassignAppointmentVet = useCallback(
		async (
			input: ReassignAppointmentVetInput,
		): Promise<AppointmentItemDto | null> => {
			try {
				const result = await reassignAppointmentVetMutation.mutateAsync(input);
				return result.appointment;
			} catch {
				return null;
			}
		},
		[reassignAppointmentVetMutation],
	);

	const updateConfirmationStatus = useCallback(
		(appointmentId: number, status: ConfirmationStatusDto) => {
			updateConfirmationMutation.mutate({
				appointmentId,
				confirmationStatus: status,
			});
		},
		[updateConfirmationMutation],
	);

	const confirmBooking = useCallback(
		(appointmentId: number) => {
			updateConfirmationMutation.mutate({
				appointmentId,
				confirmationStatus: "CONFIRMED",
			});
		},
		[updateConfirmationMutation],
	);

	const checkInAppointment = useCallback(
		async (input: AppointmentsCheckInRequest) => {
			const openEncounterImmediately = input.openEncounterImmediately ?? false;
			await checkInAppointmentMutation.mutateAsync({
				appointmentId: input.appointmentId,
				priorityLevel: input.priorityLevel,
				veterinarianId: input.veterinarianId,
				notes: input.notes,
				openEncounterImmediately,
			});
			if (openEncounterImmediately) {
				void navigate({ to: "/encounters" });
			}
		},
		[checkInAppointmentMutation, navigate],
	);

	const markNoShow = useCallback(
		(input: MarkNoShowInput) => {
			markNoShowMutation.mutate(input);
		},
		[markNoShowMutation],
	);

	const cancelAppointment = useCallback(
		(input: CancelAppointmentInput) => {
			cancelAppointmentMutation.mutate(input);
		},
		[cancelAppointmentMutation],
	);

	const createReminder = useCallback(
		(input: CreateAppointmentReminderInput) => {
			sendReminderMutation.mutate(input);
		},
		[sendReminderMutation],
	);

	const createScheduleException = useCallback(
		async (input: CreateScheduleExceptionInput): Promise<boolean> => {
			try {
				await createScheduleExceptionMutation.mutateAsync(input);
				return true;
			} catch {
				return false;
			}
		},
		[createScheduleExceptionMutation],
	);

	const cancelScheduleException = useCallback(
		(scheduleExceptionId: number) => {
			cancelScheduleExceptionMutation.mutate({ scheduleExceptionId });
		},
		[cancelScheduleExceptionMutation],
	);

	const skipVaccinePlan = useCallback(
		(vaccinationPlanId: number, reason: string) => {
			skipVaccinePlanMutation.mutate({ vaccinationPlanId, reason });
		},
		[skipVaccinePlanMutation],
	);

	const recordFollowUpContact = useCallback(
		(followUpId: number, note: string) => {
			recordFollowUpContactMutation.mutate({ followUpId, note });
		},
		[recordFollowUpContactMutation],
	);

	const cancelFollowUp = useCallback(
		(followUpId: number, reason: string) => {
			cancelFollowUpMutation.mutate({ followUpId, reason });
		},
		[cancelFollowUpMutation],
	);

	const registerOwnerFromDialog = useCallback(
		async (payload: OwnerWritePayload): Promise<OwnerDetailsResponse> => {
			const result = await registerDirectoryOwnerMutation.mutateAsync({
				ownerType: payload.ownerType,
				prefix: payload.prefix,
				firstName: payload.firstName,
				lastName: payload.ownerType === "INDIVIDUAL" ? payload.lastName : null,
				phoneNumber: payload.phoneNumber,
				taxId: payload.taxId,
				dateOfBirth:
					payload.ownerType === "INDIVIDUAL" ? payload.dateOfBirth : null,
				gender: payload.ownerType === "INDIVIDUAL" ? payload.gender : null,
				lineId: payload.lineId,
				email: payload.email,
				acquisitionChannel: payload.acquisitionChannel,
				hasResidentialAddress: Boolean(
					payload.addresses.residential.addressLine,
				),
				hasBillingAddress: payload.addresses.billing !== null,
				privacyPolicyConsent: payload.consents.privacyPolicy,
				appointmentConsent: payload.consents.appointment,
				registrationCompleteness: "COMPLETE",
			});

			const owner = result.owner;
			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			const baseDetails = {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				firstName: payload.firstName,
				taxId: payload.taxId,
				phoneNumber: payload.phoneNumber,
				lineId: payload.lineId,
				email: payload.email,
				acquisitionChannel: payload.acquisitionChannel,
				addresses: {
					residential: {
						addressId: owner.ownerId * 10 + 1,
						...payload.addresses.residential,
					},
					billing: payload.addresses.billing
						? {
								addressId: owner.ownerId * 10 + 2,
								...payload.addresses.billing,
							}
						: null,
				},
				consents: payload.consents,
				createdAt: nowIso,
				updatedAt: nowIso,
			};

			if (payload.ownerType === "INDIVIDUAL") {
				return {
					...baseDetails,
					ownerType: "INDIVIDUAL",
					prefix: payload.prefix,
					lastName: payload.lastName,
					dateOfBirth: payload.dateOfBirth,
					gender: payload.gender,
				};
			}

			return {
				...baseDetails,
				ownerType: "JURISTIC",
				prefix: payload.prefix,
				lastName: null,
				dateOfBirth: null,
				gender: null,
			};
		},
		[registerDirectoryOwnerMutation, todayIso],
	);

	const registerPetFromDialog = useCallback(
		(payload: PetCreatedPayload): AppointmentPetDirectoryRecord | null => {
			const targetOwnerId =
				payload.values.ownerId ?? payload.selectedOwnerSummary?.ownerId ?? null;
			if (targetOwnerId === null) return null;

			const speciesName = payload.resolvedSpecies
				? formatSpeciesDisplayLabel(payload.resolvedSpecies.speciesCode)
				: "สัตว์เลี้ยง";
			const speciesGroup = mapPetGroupToAppointmentSpecies(
				payload.resolvedSpecies?.speciesCode,
			);
			const breedName = payload.resolvedBreed?.breedCode || "ไม่ระบุสายพันธุ์";
			const ageLabel = payload.values.dateOfBirth
				? formatPetAge(
						payload.values.dateOfBirth,
						payload.values.birthDateIsEstimated,
						"ไม่ระบุอายุ",
					)
				: "ไม่ระบุอายุ";

			void registerDirectoryPetMutation.mutateAsync({
				ownerId: targetOwnerId,
				petId: payload.petId,
				petCode: payload.petCode,
				petName: payload.values.petName.trim(),
				speciesGroup,
				speciesName,
				breedName,
				sex: payload.values.sex,
				reproductiveStatus: payload.values.reproductiveStatus,
				ageLabel,
				dateOfBirth: payload.values.dateOfBirth || null,
				birthDateIsEstimated: payload.values.birthDateIsEstimated,
				color: payload.values.color || null,
				initialWeightKg:
					payload.values.initialWeightKg !== ""
						? Number(payload.values.initialWeightKg)
						: null,
				temperament: payload.values.temperament,
				microchipNumber: payload.values.microchipNumber || null,
				initialAllergyNotes: null,
				initialMedicalNotes: null,
				status: "ACTIVE",
				registrationCompleteness: "COMPLETE",
			});

			return {
				petId: payload.petId,
				petCode: payload.petCode,
				ownerId: targetOwnerId,
				petName: payload.values.petName.trim(),
				speciesName,
				speciesGroup,
				breedName,
				ageLabel,
				status: "ACTIVE",
				temperament: payload.values.temperament,
			};
		},
		[registerDirectoryPetMutation],
	);

	const createServiceCategory = useCallback(
		(input: CreateServiceCategoryInput) =>
			createServiceCategoryMutation.mutateAsync(input),
		[createServiceCategoryMutation],
	);

	const createServiceCatalog = useCallback(
		(input: CreateServiceCatalogInput) =>
			createServiceCatalogMutation.mutateAsync(input),
		[createServiceCatalogMutation],
	);

	const resetMockData = useCallback(() => {
		resetCoreMockMutation.mutate();
		resetAppointmentsMockMutation.mutate();
		setSelectedDate(todayIso);
		setMobileVetFilter("ALL");
	}, [
		resetAppointmentsMockMutation,
		resetCoreMockMutation,
		setSelectedDate,
		todayIso,
	]);

	const value = useMemo<AppointmentsWorkspaceContextValue>(
		() => ({
			todayIso,
			vets,
			serviceCategories,
			serviceCatalogs,
			servicePrices,
			businessHours,
			closures,
			workSchedules: snapshot.workSchedules,
			approvedLeaves: snapshot.approvedLeaves,
			owners,
			ownerListItemsForPetDialog,
			pets,
			appointments: snapshot.appointments,
			reminders: snapshot.reminders,
			scheduleExceptions: snapshot.scheduleExceptions,
			followUps: snapshot.followUps,
			vaccinePlans: snapshot.vaccinePlans,
			activeTab,
			setActiveTab,
			calendarMode,
			setCalendarMode,
			selectedDate,
			setSelectedDate,
			navigateCalendarPeriod,
			jumpToToday,
			mobileVetFilter,
			setMobileVetFilter,
			visibleVetKeys,
			toggleVisibleVetKey,
			selectAllVets,
			clearAllVets,
			showScheduleOverlays,
			setShowScheduleOverlays,
			showInactiveAppointments,
			setShowInactiveAppointments,
			getVetDisplayName,
			getVetShortName,
			getRemindersForAppointment,
			createAppointment,
			updateAppointment,
			rescheduleAppointment,
			reassignAppointmentVet,
			updateConfirmationStatus,
			confirmBooking,
			checkInAppointment,
			markNoShow,
			cancelAppointment,
			createReminder,
			createScheduleException,
			cancelScheduleException,
			skipVaccinePlan,
			recordFollowUpContact,
			cancelFollowUp,
			registerOwnerFromDialog,
			registerPetFromDialog,
			createServiceCategory,
			createServiceCatalog,
			isCreatingServiceCategory: createServiceCategoryMutation.isPending,
			isCreatingServiceCatalog: createServiceCatalogMutation.isPending,
			resetMockData,
		}),
		[
			todayIso,
			vets,
			serviceCategories,
			serviceCatalogs,
			servicePrices,
			businessHours,
			closures,
			snapshot.workSchedules,
			snapshot.approvedLeaves,
			snapshot.appointments,
			snapshot.reminders,
			snapshot.scheduleExceptions,
			snapshot.followUps,
			snapshot.vaccinePlans,
			owners,
			ownerListItemsForPetDialog,
			pets,
			activeTab,
			setActiveTab,
			calendarMode,
			setCalendarMode,
			selectedDate,
			setSelectedDate,
			navigateCalendarPeriod,
			jumpToToday,
			mobileVetFilter,
			visibleVetKeys,
			toggleVisibleVetKey,
			selectAllVets,
			clearAllVets,
			showScheduleOverlays,
			showInactiveAppointments,
			getVetDisplayName,
			getVetShortName,
			getRemindersForAppointment,
			createAppointment,
			updateAppointment,
			rescheduleAppointment,
			reassignAppointmentVet,
			updateConfirmationStatus,
			confirmBooking,
			checkInAppointment,
			markNoShow,
			cancelAppointment,
			createReminder,
			createScheduleException,
			cancelScheduleException,
			skipVaccinePlan,
			recordFollowUpContact,
			cancelFollowUp,
			registerOwnerFromDialog,
			registerPetFromDialog,
			createServiceCategory,
			createServiceCatalog,
			createServiceCategoryMutation.isPending,
			createServiceCatalogMutation.isPending,
			resetMockData,
		],
	);

	return (
		<AppointmentsWorkspaceContext.Provider value={value}>
			{children}
		</AppointmentsWorkspaceContext.Provider>
	);
}

export function useAppointmentsWorkspaceContext(): AppointmentsWorkspaceContextValue {
	const context = useContext(AppointmentsWorkspaceContext);
	if (!context) {
		throw new Error(
			"useAppointmentsWorkspaceContext must be used inside <AppointmentsWorkspaceProvider>",
		);
	}
	return context;
}
