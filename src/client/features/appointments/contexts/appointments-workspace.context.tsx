import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useCreateServiceCatalogMutation } from "#/client/caches/core/mutates/create-service-catalog.mutate";
import { useCreateServiceCategoryMutation } from "#/client/caches/core/mutates/create-service-category.mutate";
import { useResetCoreMockMutation } from "#/client/caches/core/mutates/reset-core-mock.mutate";
import { getClinicScheduleConfigQuery } from "#/client/caches/core/queries/get-clinic-schedule-config.query";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { listServicePricesQuery } from "#/client/caches/core/queries/list-service-prices.query";
import {
	buildMockFollowUps,
	buildMockInitialAppointments,
	buildMockReminders,
	buildMockScheduleExceptions,
	buildMockVaccinePlans,
	buildMockVetApprovedLeaves,
	buildMockVetWorkSchedules,
	getMockTodayIso,
	MOCK_APPOINTMENT_VETS,
	MOCK_INITIAL_OWNERS,
	MOCK_INITIAL_PETS,
	MOCK_STAFF_ACTOR_NAME,
} from "#/client/features/appointments/hooks/use-appointments-data.mock";
import { evaluateSlotAvailability } from "#/client/features/appointments/models/appointment-availability.helpers";
import {
	getAppointmentTypeLabel,
	getBookingStatusMeta,
	getCancellationTypeLabel,
	getConfirmationStatusMeta,
	getScheduleExceptionTypeLabel,
	isDigitalReminderChannel,
} from "#/client/features/appointments/models/appointment-transitions.helpers";
import type {
	AppointmentListQuickFilterKey,
	AppointmentOwnerDirectoryRecord,
	AppointmentPetDirectoryRecord,
	AppointmentsTab,
	CalendarMode,
	CalendarVetKey,
	ListDatePreset,
	MobileVetFilterKey,
} from "#/client/features/appointments/models/appointments.model";
import {
	addDaysToIsoDate,
	addMonthsToIsoDate,
	buildBangkokIsoDateTime,
	formatMinutesToHhMm,
	generateMockAppointmentNumber,
	getBangkokMinuteOfDay,
} from "#/client/features/appointments/models/appointments-calendar.helpers";
import { appointmentsRouteSearchSchema } from "#/client/features/appointments/models/appointments-route-search.model";
import { getOwnerDisplayName } from "#/client/features/owners/models/owners-table.model";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import { formatSpeciesDisplayLabel } from "#/client/features/pets/models/pet-display.model";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import type {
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
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	RescheduleAppointmentInput,
	UpdateAppointmentInput,
	VetApprovedLeaveDto,
	VeterinarianScheduleExceptionDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/appointments.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
	CoreSpeciesGroupDto,
	CreateServiceCatalogInput,
	CreateServiceCategoryInput,
	ServiceCatalogItemDto,
	ServiceCategoryDto,
	ServicePriceDto,
} from "#/shared/schemas/core.schema";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
	OwnerWritePayload,
} from "#/shared/schemas/owners.schema";

interface AppointmentsDomainState {
	owners: AppointmentOwnerDirectoryRecord[];
	pets: AppointmentPetDirectoryRecord[];
	appointments: AppointmentItemDto[];
	reminders: AppointmentReminderItemDto[];
	scheduleExceptions: VeterinarianScheduleExceptionDto[];
	followUps: RecallFollowUpItemDto[];
	vaccinePlans: RecallVaccinePlanItemDto[];
	nextAppointmentId: number;
	nextAppointmentSeq: number;
	nextReminderId: number;
	nextExceptionId: number;
	nextQueueSequence: number;
	nextOwnerId: number;
	nextPetId: number;
}

function createInitialDomainState(todayIso: string): AppointmentsDomainState {
	const appointments = [...buildMockInitialAppointments(todayIso)];
	const reminders = [...buildMockReminders(todayIso)];
	const scheduleExceptions = [...buildMockScheduleExceptions(todayIso)];
	const followUps = [...buildMockFollowUps(todayIso)];
	const vaccinePlans = [...buildMockVaccinePlans(todayIso)];

	return {
		owners: [...MOCK_INITIAL_OWNERS],
		pets: [...MOCK_INITIAL_PETS],
		appointments,
		reminders,
		scheduleExceptions,
		followUps,
		vaccinePlans,
		nextAppointmentId: 1020,
		nextAppointmentSeq: 20,
		nextReminderId: 10,
		nextExceptionId: 10,
		nextQueueSequence: 3,
		nextOwnerId: 200,
		nextPetId: 200,
	};
}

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
	isMobileSidebarOpen: boolean;
	setIsMobileSidebarOpen: (open: boolean) => void;
	listSearchQuery: string;
	setListSearchQuery: (query: string) => void;
	listDatePreset: ListDatePreset;
	setListDatePreset: (preset: ListDatePreset) => void;
	listCustomRange: { from: string | null; to: string | null };
	setListCustomRange: (range: {
		from: string | null;
		to: string | null;
	}) => void;
	listVetFilter: string;
	setListVetFilter: (value: string) => void;
	listQuickFilters: AppointmentListQuickFilterKey[];
	setListQuickFilters: (filters: AppointmentListQuickFilterKey[]) => void;
	clearAllListFilters: () => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
	getVetShortName: (veterinarianId: number | null) => string;
	getRemindersForAppointment: (
		appointmentId: number,
	) => readonly AppointmentReminderItemDto[];
	createAppointment: (
		input: CreateAppointmentInput,
	) => AppointmentItemDto | null;
	updateAppointment: (
		input: UpdateAppointmentInput,
	) => AppointmentItemDto | null;
	rescheduleAppointment: (
		input: RescheduleAppointmentInput,
	) => AppointmentItemDto | null;
	updateConfirmationStatus: (
		appointmentId: number,
		status: ConfirmationStatusDto,
	) => void;
	confirmBooking: (appointmentId: number) => void;
	checkInAppointment: (input: CheckInAppointmentInput) => void;
	markNoShow: (input: MarkNoShowInput) => void;
	cancelAppointment: (input: CancelAppointmentInput) => void;
	createReminder: (input: CreateAppointmentReminderInput) => void;
	createScheduleException: (input: CreateScheduleExceptionInput) => boolean;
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

	const todayIso = useMemo(() => getMockTodayIso(), []);
	const serviceCategoriesQuery = useQuery(listServiceCategoriesQuery());
	const serviceCatalogsQuery = useQuery(listServiceCatalogsQuery());
	const servicePricesQuery = useQuery(listServicePricesQuery());
	const clinicScheduleConfigQuery = useQuery(getClinicScheduleConfigQuery());
	const createServiceCategoryMutation = useCreateServiceCategoryMutation();
	const createServiceCatalogMutation = useCreateServiceCatalogMutation();
	const resetCoreMockMutation = useResetCoreMockMutation();

	const serviceCategories = serviceCategoriesQuery.data;
	const serviceCatalogs = serviceCatalogsQuery.data;
	const servicePrices = servicePricesQuery.data;
	const businessHours = clinicScheduleConfigQuery.data.businessHours;
	const closures = clinicScheduleConfigQuery.data.closures;

	const workSchedules = useMemo(
		() => buildMockVetWorkSchedules(todayIso),
		[todayIso],
	);
	const approvedLeaves = useMemo(
		() => buildMockVetApprovedLeaves(todayIso),
		[todayIso],
	);

	const [domain, setDomain] = useState<AppointmentsDomainState>(() =>
		createInitialDomainState(todayIso),
	);
	const domainRef = useRef(domain);
	domainRef.current = domain;

	const [activeTab, setActiveTabState] = useState<AppointmentsTab>(
		() => parsedSearch.view ?? "calendar",
	);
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
		return [
			...MOCK_APPOINTMENT_VETS.map((vet) => vet.employeeId),
			"UNASSIGNED",
		];
	});
	const [showScheduleOverlays, setShowScheduleOverlays] = useState(true);
	const [showInactiveAppointments, setShowInactiveAppointments] =
		useState(false);
	const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

	const [listSearchQuery, setListSearchQuery] = useState("");
	const [listDatePreset, setListDatePreset] =
		useState<ListDatePreset>("NEXT_7_DAYS");
	const [listCustomRange, setListCustomRange] = useState<{
		from: string | null;
		to: string | null;
	}>({ from: todayIso, to: addDaysToIsoDate(todayIso, 7) });
	const [listVetFilter, setListVetFilter] = useState("ALL");
	const [listQuickFilters, setListQuickFilters] = useState<
		AppointmentListQuickFilterKey[]
	>([]);

	const syncSearchParams = useCallback(
		(patch: Record<string, string | number | boolean | undefined>) => {
			void navigate({
				to: "/appointments",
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
		setVisibleVetKeys([
			...MOCK_APPOINTMENT_VETS.map((vet) => vet.employeeId),
			"UNASSIGNED",
		]);
	}, []);

	const clearAllVets = useCallback(() => {
		setVisibleVetKeys([]);
	}, []);

	const clearAllListFilters = useCallback(() => {
		setListSearchQuery("");
		setListDatePreset("NEXT_7_DAYS");
		setListVetFilter("ALL");
		setListQuickFilters([]);
	}, []);

	const getVetDisplayName = useCallback((veterinarianId: number | null) => {
		if (veterinarianId === null) return "ยังไม่ระบุสัตวแพทย์";
		const vet = MOCK_APPOINTMENT_VETS.find(
			(item) => item.employeeId === veterinarianId,
		);
		return vet?.fullName ?? "ไม่ระบุชื่อ";
	}, []);

	const getVetShortName = useCallback((veterinarianId: number | null) => {
		if (veterinarianId === null) return "ยังไม่ระบุหมอ";
		const vet = MOCK_APPOINTMENT_VETS.find(
			(item) => item.employeeId === veterinarianId,
		);
		return vet?.shortName ?? "ไม่ระบุหมอ";
	}, []);

	const getRemindersForAppointment = useCallback(
		(appointmentId: number) =>
			domain.reminders
				.filter((item) => item.appointmentId === appointmentId)
				.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
		[domain.reminders],
	);

	const showUndoToast = useCallback(
		(
			title: string,
			description: string,
			snapshot: AppointmentsDomainState,
			type: "success" | "info" | "warning" = "success",
		) => {
			let restored = false;
			toast.add({
				title,
				description,
				type,
				actionProps: {
					children: "เลิกทำ",
					onClick: () => {
						if (restored) return;
						restored = true;
						setDomain(snapshot);
						toast.add({
							title: "คืนค่าสถานะก่อนหน้าแล้ว",
							description: "ย้อนกลับการเปลี่ยนแปลงเรียบร้อย",
							type: "info",
						});
					},
				},
			});
		},
		[],
	);

	const ownerListItemsForPetDialog = useMemo<readonly OwnerListItem[]>(() => {
		return domain.owners.map((owner) => {
			const parts = owner.displayName.split(" ");
			return {
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode as OwnerListItem["ownerCode"],
				ownerType: "INDIVIDUAL",
				prefix: "MR",
				firstName: parts[0] ?? owner.displayName,
				lastName: parts.slice(1).join(" ") || null,
				phoneNumber: owner.phoneNumber,
				lineId: owner.lineId,
				email: owner.email,
				taxId: "110XXXXXXX001",
				acquisitionChannel:
					"COUNTER" as unknown as OwnerListItem["acquisitionChannel"],
				defaultAddress: null,
				consents: {
					privacyPolicy: true,
					appointment: owner.appointmentConsent,
				},
				createdAt: buildBangkokIsoDateTime(todayIso, 8 * 60),
			};
		});
	}, [domain.owners, todayIso]);

	const createAppointment = useCallback(
		(input: CreateAppointmentInput): AppointmentItemDto | null => {
			const snapshot = domainRef.current;
			const owner = snapshot.owners.find(
				(item) => item.ownerId === input.ownerId,
			);
			const pet = snapshot.pets.find((item) => item.petId === input.petId);
			if (!owner || !pet) return null;

			const evaluation = evaluateSlotAvailability({
				appointmentDate: input.appointmentDate,
				startMinuteOfDay: getBangkokMinuteOfDay(input.scheduledStartAt),
				endMinuteOfDay: getBangkokMinuteOfDay(input.scheduledEndAt),
				veterinarianId: input.veterinarianId,
				petId: input.petId,
				petStatus: pet.status,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions: snapshot.scheduleExceptions,
				appointments: snapshot.appointments,
			});

			if (!evaluation.isAvailable) {
				toast.add({
					title: "ไม่สามารถสร้างนัดหมายในช่วงเวลานี้ได้",
					description:
						evaluation.hardConflicts[0]?.message ?? "พบข้อขัดแย้งของตารางเวลา",
					type: "error",
				});
				return null;
			}

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);
			const newId = snapshot.nextAppointmentId;
			const appointmentNumber = generateMockAppointmentNumber(
				input.appointmentDate,
				snapshot.nextAppointmentSeq,
			);

			const created: AppointmentItemDto = {
				appointmentId: newId,
				appointmentNumber,
				rescheduledFromAppointmentId: null,
				rescheduledFromAppointmentNumber: null,
				rescheduledToAppointmentId: null,
				rescheduledToAppointmentNumber: null,
				ownerId: owner.ownerId,
				ownerCode: owner.ownerCode,
				ownerName: owner.displayName,
				ownerPhone: owner.phoneNumber,
				ownerLineId: owner.lineId,
				ownerEmail: owner.email,
				ownerAppointmentConsent: owner.appointmentConsent,
				petId: pet.petId,
				petCode: pet.petCode,
				petName: pet.petName,
				speciesName: pet.speciesName,
				speciesGroup: pet.speciesGroup,
				breedName: pet.breedName,
				petAgeLabel: pet.ageLabel,
				petStatus: pet.status,
				petTemperament: pet.temperament,
				appointmentType: input.appointmentType,
				appointmentDate: input.appointmentDate,
				scheduledStartAt: input.scheduledStartAt,
				scheduledEndAt: input.scheduledEndAt,
				veterinarianId: input.veterinarianId,
				appointmentReason: input.appointmentReason,
				bookingChannel: input.bookingChannel,
				bookingStatus: input.confirmImmediately
					? "CONFIRMED"
					: "PENDING_CONFIRMATION",
				confirmationStatus: input.confirmImmediately ? "CONFIRMED" : "PENDING",
				confirmedAt: input.confirmImmediately ? nowIso : null,
				cancellationType: null,
				cancellationReason: null,
				cancelledAt: null,
				cancelledByName: null,
				noShowMarkedAt: null,
				noShowNotes: null,
				internalNotes: input.internalNotes ?? null,
				services: input.services,
				linkedQueueEntryId: null,
				linkedQueueNumber: null,
				linkedFollowUpId: input.linkedFollowUpId ?? null,
				linkedVaccinePlanId: input.linkedVaccinePlanId ?? null,
				createdAt: nowIso,
				updatedAt: nowIso,
				createdByName: MOCK_STAFF_ACTOR_NAME,
				updatedByName: null,
			};

			const updatedFollowUps = input.linkedFollowUpId
				? snapshot.followUps.map((f) =>
						f.followUpId === input.linkedFollowUpId
							? {
									...f,
									status: "SCHEDULED" as const,
									linkedAppointmentId: newId,
									linkedAppointmentNumber: appointmentNumber,
								}
							: f,
					)
				: snapshot.followUps;

			const updatedVaccinePlans = input.linkedVaccinePlanId
				? snapshot.vaccinePlans.map((p) =>
						p.vaccinationPlanId === input.linkedVaccinePlanId
							? {
									...p,
									linkedAppointmentId: newId,
									linkedAppointmentNumber: appointmentNumber,
								}
							: p,
					)
				: snapshot.vaccinePlans;

			setDomain({
				...snapshot,
				appointments: [created, ...snapshot.appointments],
				followUps: updatedFollowUps,
				vaccinePlans: updatedVaccinePlans,
				nextAppointmentId: newId + 1,
				nextAppointmentSeq: snapshot.nextAppointmentSeq + 1,
			});

			setSelectedDate(input.appointmentDate);

			toast.add({
				title: `สร้างนัดหมาย ${appointmentNumber} สำเร็จ`,
				description: `${pet.petName} · ${getAppointmentTypeLabel(input.appointmentType)}`,
				type: "success",
			});

			return created;
		},
		[
			approvedLeaves,
			businessHours,
			closures,
			setSelectedDate,
			todayIso,
			workSchedules,
		],
	);

	const updateAppointment = useCallback(
		(input: UpdateAppointmentInput): AppointmentItemDto | null => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!target) return null;

			const evaluation = evaluateSlotAvailability({
				appointmentDate: target.appointmentDate,
				startMinuteOfDay: getBangkokMinuteOfDay(target.scheduledStartAt),
				endMinuteOfDay: getBangkokMinuteOfDay(target.scheduledEndAt),
				veterinarianId: input.veterinarianId,
				petId: target.petId,
				petStatus: target.petStatus,
				ignoreAppointmentId: target.appointmentId,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions: snapshot.scheduleExceptions,
				appointments: snapshot.appointments,
			});

			if (!evaluation.isAvailable) {
				toast.add({
					title: "ไม่สามารถอัปเดตนัดหมายได้",
					description:
						evaluation.hardConflicts[0]?.message ?? "สัตวแพทย์ไม่ว่างในช่วงเวลานี้",
					type: "error",
				});
				return null;
			}

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			const updatedItem: AppointmentItemDto = {
				...target,
				appointmentType: input.appointmentType,
				veterinarianId: input.veterinarianId,
				appointmentReason: input.appointmentReason,
				bookingChannel: input.bookingChannel,
				internalNotes: input.internalNotes,
				services: input.services,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};

			setDomain({
				...snapshot,
				appointments: snapshot.appointments.map((item) =>
					item.appointmentId === target.appointmentId ? updatedItem : item,
				),
			});

			toast.add({
				title: `บันทึกรายละเอียด ${target.appointmentNumber} แล้ว`,
				description: `${target.petName} · อัปเดตข้อมูลเรียบร้อย`,
				type: "success",
			});

			return updatedItem;
		},
		[approvedLeaves, businessHours, closures, todayIso, workSchedules],
	);

	const rescheduleAppointment = useCallback(
		(input: RescheduleAppointmentInput): AppointmentItemDto | null => {
			const snapshot = domainRef.current;
			const oldAppointment = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!oldAppointment) return null;

			const evaluation = evaluateSlotAvailability({
				appointmentDate: input.newAppointmentDate,
				startMinuteOfDay: getBangkokMinuteOfDay(input.newScheduledStartAt),
				endMinuteOfDay: getBangkokMinuteOfDay(input.newScheduledEndAt),
				veterinarianId: input.newVeterinarianId,
				petId: oldAppointment.petId,
				petStatus: oldAppointment.petStatus,
				ignoreAppointmentId: oldAppointment.appointmentId,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions: snapshot.scheduleExceptions,
				appointments: snapshot.appointments,
			});

			if (!evaluation.isAvailable) {
				toast.add({
					title: "ไม่สามารถเลื่อนนัดไปช่วงเวลาดังกล่าวได้",
					description:
						evaluation.hardConflicts[0]?.message ?? "ช่วงเวลาปลายทางไม่ว่าง",
					type: "error",
				});
				return null;
			}

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);
			const newId = snapshot.nextAppointmentId;
			const newNumber = generateMockAppointmentNumber(
				input.newAppointmentDate,
				snapshot.nextAppointmentSeq,
			);

			const shouldResetConfirmation = input.resetConfirmationToPending;
			const newAppointment: AppointmentItemDto = {
				...oldAppointment,
				appointmentId: newId,
				appointmentNumber: newNumber,
				rescheduledFromAppointmentId: oldAppointment.appointmentId,
				rescheduledFromAppointmentNumber: oldAppointment.appointmentNumber,
				rescheduledToAppointmentId: null,
				rescheduledToAppointmentNumber: null,
				appointmentDate: input.newAppointmentDate,
				scheduledStartAt: input.newScheduledStartAt,
				scheduledEndAt: input.newScheduledEndAt,
				veterinarianId: input.newVeterinarianId,
				bookingStatus: shouldResetConfirmation
					? "PENDING_CONFIRMATION"
					: "CONFIRMED",
				confirmationStatus: shouldResetConfirmation ? "PENDING" : "CONFIRMED",
				confirmedAt: shouldResetConfirmation ? null : nowIso,
				noShowMarkedAt: null,
				noShowNotes: null,
				internalNotes: input.rescheduleNotes
					? [oldAppointment.internalNotes, `เลื่อนนัด: ${input.rescheduleNotes}`]
							.filter(Boolean)
							.join(" | ")
					: oldAppointment.internalNotes,
				linkedQueueEntryId: null,
				linkedQueueNumber: null,
				createdAt: nowIso,
				updatedAt: nowIso,
				createdByName: MOCK_STAFF_ACTOR_NAME,
				updatedByName: null,
			};

			const updatedOld: AppointmentItemDto = {
				...oldAppointment,
				bookingStatus: "RESCHEDULED",
				rescheduledToAppointmentId: newId,
				rescheduledToAppointmentNumber: newNumber,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};

			let nextReminders = snapshot.reminders;
			let nextReminderId = snapshot.nextReminderId;
			if (input.sendReminderUpdate) {
				const blocked =
					isDigitalReminderChannel(input.reminderChannel) &&
					!oldAppointment.ownerAppointmentConsent;
				const reminderRow: AppointmentReminderItemDto = {
					reminderId: nextReminderId,
					appointmentId: newId,
					ownerId: oldAppointment.ownerId,
					reminderType: "APPOINTMENT_UPDATE",
					channel: input.reminderChannel,
					recipient:
						input.reminderChannel === "LINE_OA"
							? (oldAppointment.ownerLineId ?? oldAppointment.ownerPhone)
							: input.reminderChannel === "EMAIL"
								? (oldAppointment.ownerEmail ?? oldAppointment.ownerPhone)
								: oldAppointment.ownerPhone,
					messageContent: `แจ้งเปลี่ยนนัดหมายจาก ${oldAppointment.appointmentNumber} เป็น ${newNumber} เวลา ${formatMinutesToHhMm(getBangkokMinuteOfDay(input.newScheduledStartAt))} น.`,
					scheduledAt: nowIso,
					sentAt: blocked ? null : nowIso,
					deliveryStatus: blocked ? "BLOCKED_NO_CONSENT" : "SENT",
					sentByName: blocked ? null : MOCK_STAFF_ACTOR_NAME,
					lastError: blocked
						? "เจ้าของไม่ได้ให้ความยินยอม PDPA ประเภท APPOINTMENT"
						: null,
					createdAt: nowIso,
				};
				nextReminders = [reminderRow, ...snapshot.reminders];
				nextReminderId += 1;
			}

			setDomain({
				...snapshot,
				appointments: [
					newAppointment,
					...snapshot.appointments.map((item) =>
						item.appointmentId === oldAppointment.appointmentId
							? updatedOld
							: item,
					),
				],
				reminders: nextReminders,
				nextAppointmentId: newId + 1,
				nextAppointmentSeq: snapshot.nextAppointmentSeq + 1,
				nextReminderId,
			});

			showUndoToast(
				`เลื่อนนัดเป็น ${newNumber} สำเร็จ`,
				`ใบนัดเดิม ${oldAppointment.appointmentNumber} ถูกปรับเป็น "เลื่อนนัดแล้ว"`,
				snapshot,
				"success",
			);

			return newAppointment;
		},
		[
			approvedLeaves,
			businessHours,
			closures,
			showUndoToast,
			todayIso,
			workSchedules,
		],
	);

	const updateConfirmationStatus = useCallback(
		(appointmentId: number, status: ConfirmationStatusDto) => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === appointmentId,
			);
			if (!target) return;

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);
			const nextBookingStatus =
				status === "CONFIRMED" &&
				target.bookingStatus === "PENDING_CONFIRMATION"
					? ("CONFIRMED" as const)
					: target.bookingStatus;

			setDomain({
				...snapshot,
				appointments: snapshot.appointments.map((item) =>
					item.appointmentId === appointmentId
						? {
								...item,
								confirmationStatus: status,
								bookingStatus: nextBookingStatus,
								confirmedAt: status === "CONFIRMED" ? nowIso : item.confirmedAt,
								updatedAt: nowIso,
								updatedByName: MOCK_STAFF_ACTOR_NAME,
							}
						: item,
				),
			});

			showUndoToast(
				`อัปเดตผลติดต่อ ${target.appointmentNumber}`,
				`สถานะการยืนยัน: "${getConfirmationStatusMeta(status).label}"`,
				snapshot,
				status === "DECLINED" ? "warning" : "success",
			);
		},
		[showUndoToast, todayIso],
	);

	const confirmBooking = useCallback(
		(appointmentId: number) => {
			updateConfirmationStatus(appointmentId, "CONFIRMED");
		},
		[updateConfirmationStatus],
	);

	const checkInAppointment = useCallback(
		(input: CheckInAppointmentInput) => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!target) return;

			if (
				target.bookingStatus !== "PENDING_CONFIRMATION" &&
				target.bookingStatus !== "CONFIRMED"
			) {
				toast.add({
					title: "ไม่สามารถเช็คอินนัดหมายนี้ได้",
					description: `สถานะปัจจุบันคือ "${getBookingStatusMeta(target.bookingStatus).label}"`,
					type: "warning",
				});
				return;
			}

			const seq = snapshot.nextQueueSequence;
			const queueNumber = `Q-${String(seq).padStart(3, "0")}`;
			const queueEntryId = 300 + seq;
			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			setDomain({
				...snapshot,
				appointments: snapshot.appointments.map((item) =>
					item.appointmentId === input.appointmentId
						? {
								...item,
								bookingStatus: "CHECKED_IN",
								linkedQueueEntryId: queueEntryId,
								linkedQueueNumber: queueNumber,
								internalNotes: input.notes
									? [item.internalNotes, `เช็คอิน: ${input.notes}`]
											.filter(Boolean)
											.join(" | ")
									: item.internalNotes,
								updatedAt: nowIso,
								updatedByName: MOCK_STAFF_ACTOR_NAME,
							}
						: item,
				),
				nextQueueSequence: seq + 1,
			});

			showUndoToast(
				`เช็คอินสำเร็จ · ออกบัตรคิว ${queueNumber}`,
				`${target.petName} (${target.appointmentNumber}) พร้อมเข้าคิวตรวจแล้ว`,
				snapshot,
				"success",
			);
		},
		[showUndoToast, todayIso],
	);

	const markNoShow = useCallback(
		(input: MarkNoShowInput) => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!target) return;

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			setDomain({
				...snapshot,
				appointments: snapshot.appointments.map((item) =>
					item.appointmentId === input.appointmentId
						? {
								...item,
								bookingStatus: "NO_SHOW",
								noShowMarkedAt: nowIso,
								noShowNotes: input.noShowNotes ?? null,
								updatedAt: nowIso,
								updatedByName: MOCK_STAFF_ACTOR_NAME,
							}
						: item,
				),
			});

			showUndoToast(
				`บันทึกไม่มาตามนัด · ${target.appointmentNumber}`,
				`${target.petName} ถูกปรับสถานะเป็น "ไม่มาตามนัด"`,
				snapshot,
				"warning",
			);
		},
		[showUndoToast, todayIso],
	);

	const cancelAppointment = useCallback(
		(input: CancelAppointmentInput) => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!target) return;

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			let nextReminders = snapshot.reminders;
			let nextReminderId = snapshot.nextReminderId;
			if (input.sendCancellationNotice) {
				const blocked =
					isDigitalReminderChannel(input.noticeChannel) &&
					!target.ownerAppointmentConsent;
				const noticeRow: AppointmentReminderItemDto = {
					reminderId: nextReminderId,
					appointmentId: target.appointmentId,
					ownerId: target.ownerId,
					reminderType: "APPOINTMENT_CANCELLATION",
					channel: input.noticeChannel,
					recipient:
						input.noticeChannel === "LINE_OA"
							? (target.ownerLineId ?? target.ownerPhone)
							: input.noticeChannel === "EMAIL"
								? (target.ownerEmail ?? target.ownerPhone)
								: target.ownerPhone,
					messageContent: `แจ้งยกเลิกนัดหมาย ${target.appointmentNumber} (${getCancellationTypeLabel(input.cancellationType)}: ${input.cancellationReason})`,
					scheduledAt: nowIso,
					sentAt: blocked ? null : nowIso,
					deliveryStatus: blocked ? "BLOCKED_NO_CONSENT" : "SENT",
					sentByName: blocked ? null : MOCK_STAFF_ACTOR_NAME,
					lastError: blocked
						? "เจ้าของไม่ได้ให้ความยินยอม PDPA ประเภท APPOINTMENT"
						: null,
					createdAt: nowIso,
				};
				nextReminders = [noticeRow, ...snapshot.reminders];
				nextReminderId += 1;
			}

			setDomain({
				...snapshot,
				appointments: snapshot.appointments.map((item) =>
					item.appointmentId === input.appointmentId
						? {
								...item,
								bookingStatus: "CANCELLED",
								cancellationType: input.cancellationType,
								cancellationReason: input.cancellationReason,
								cancelledAt: nowIso,
								cancelledByName: MOCK_STAFF_ACTOR_NAME,
								updatedAt: nowIso,
								updatedByName: MOCK_STAFF_ACTOR_NAME,
							}
						: item,
				),
				reminders: nextReminders,
				nextReminderId,
			});

			showUndoToast(
				`ยกเลิกนัดหมาย ${target.appointmentNumber}`,
				`${getCancellationTypeLabel(input.cancellationType)} — ${input.cancellationReason}`,
				snapshot,
				"warning",
			);
		},
		[showUndoToast, todayIso],
	);

	const createReminder = useCallback(
		(input: CreateAppointmentReminderInput) => {
			const snapshot = domainRef.current;
			const target = snapshot.appointments.find(
				(item) => item.appointmentId === input.appointmentId,
			);
			if (!target) return;

			const blocked =
				isDigitalReminderChannel(input.channel) &&
				!target.ownerAppointmentConsent;
			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			const reminder: AppointmentReminderItemDto = {
				reminderId: snapshot.nextReminderId,
				appointmentId: target.appointmentId,
				ownerId: target.ownerId,
				reminderType: input.reminderType,
				channel: input.channel,
				recipient:
					input.channel === "LINE_OA"
						? (target.ownerLineId ?? target.ownerPhone)
						: input.channel === "EMAIL"
							? (target.ownerEmail ?? target.ownerPhone)
							: target.ownerPhone,
				messageContent: input.messageContent,
				scheduledAt: nowIso,
				sentAt: blocked ? null : nowIso,
				deliveryStatus: blocked
					? "BLOCKED_NO_CONSENT"
					: input.channel === "PHONE"
						? "DELIVERED"
						: "SENT",
				sentByName: blocked ? null : MOCK_STAFF_ACTOR_NAME,
				lastError: blocked
					? "เจ้าของไม่ได้ให้ความยินยอม PDPA ประเภท APPOINTMENT"
					: null,
				createdAt: nowIso,
			};

			setDomain({
				...snapshot,
				reminders: [reminder, ...snapshot.reminders],
				nextReminderId: snapshot.nextReminderId + 1,
			});

			if (blocked) {
				toast.add({
					title: "ระงับการส่งข้อความอัตโนมัติ (PDPA)",
					description:
						"เจ้าของไม่ยินยอมรับแจ้งเตือนดิจิทัล — บันทึกสถานะ BLOCKED_NO_CONSENT แล้ว กรุณาใช้การโทรแจ้งแทน",
					type: "warning",
				});
				return;
			}

			toast.add({
				title:
					input.channel === "PHONE"
						? "บันทึกผลการโทรติดตามแล้ว"
						: "ส่งข้อความแจ้งเตือนนัดหมายแล้ว",
				description: `${target.ownerName} (${target.appointmentNumber})`,
				type: "success",
			});
		},
		[todayIso],
	);

	const createScheduleException = useCallback(
		(input: CreateScheduleExceptionInput): boolean => {
			const snapshot = domainRef.current;
			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			const created: VeterinarianScheduleExceptionDto = {
				scheduleExceptionId: snapshot.nextExceptionId,
				veterinarianId: input.veterinarianId,
				exceptionType: input.exceptionType,
				exceptionDate: input.exceptionDate,
				startAt: input.startAt,
				endAt: input.endAt,
				reason: input.reason ?? null,
				status: "ACTIVE",
				createdAt: nowIso,
				updatedAt: nowIso,
				createdByName: MOCK_STAFF_ACTOR_NAME,
			};

			setDomain({
				...snapshot,
				scheduleExceptions: [created, ...snapshot.scheduleExceptions],
				nextExceptionId: snapshot.nextExceptionId + 1,
			});

			toast.add({
				title: `บันทึก${getScheduleExceptionTypeLabel(input.exceptionType)}สำเร็จ`,
				description: getVetDisplayName(input.veterinarianId),
				type: "success",
			});
			return true;
		},
		[getVetDisplayName, todayIso],
	);

	const cancelScheduleException = useCallback(
		(scheduleExceptionId: number) => {
			const snapshot = domainRef.current;
			const target = snapshot.scheduleExceptions.find(
				(item) => item.scheduleExceptionId === scheduleExceptionId,
			);
			if (!target) return;

			const nowIso = buildBangkokIsoDateTime(
				todayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			);

			setDomain({
				...snapshot,
				scheduleExceptions: snapshot.scheduleExceptions.map((item) =>
					item.scheduleExceptionId === scheduleExceptionId
						? { ...item, status: "CANCELLED", updatedAt: nowIso }
						: item,
				),
			});

			showUndoToast(
				"ยกเลิกช่วงเวลาพิเศษแล้ว",
				`${getScheduleExceptionTypeLabel(target.exceptionType)} (${getVetDisplayName(target.veterinarianId)})`,
				snapshot,
				"info",
			);
		},
		[getVetDisplayName, showUndoToast, todayIso],
	);

	const skipVaccinePlan = useCallback(
		(vaccinationPlanId: number, reason: string) => {
			const snapshot = domainRef.current;
			setDomain({
				...snapshot,
				vaccinePlans: snapshot.vaccinePlans.map((item) =>
					item.vaccinationPlanId === vaccinationPlanId
						? {
								...item,
								planStatus: "SKIPPED",
								skipOrCancelReason: reason.trim(),
							}
						: item,
				),
			});
			showUndoToast(
				"ข้ามรอบแผนวัคซีน/ป้องกันปรสิตแล้ว",
				reason.trim(),
				snapshot,
				"info",
			);
		},
		[showUndoToast],
	);

	const recordFollowUpContact = useCallback(
		(followUpId: number, note: string) => {
			const snapshot = domainRef.current;
			setDomain({
				...snapshot,
				followUps: snapshot.followUps.map((item) =>
					item.followUpId === followUpId
						? { ...item, contactLogNotes: note.trim() }
						: item,
				),
			});
			toast.add({
				title: "บันทึกผลการโทรติดตามนัดซ้ำแล้ว",
				description: note.trim(),
				type: "success",
			});
		},
		[],
	);

	const cancelFollowUp = useCallback(
		(followUpId: number, reason: string) => {
			const snapshot = domainRef.current;
			setDomain({
				...snapshot,
				followUps: snapshot.followUps.map((item) =>
					item.followUpId === followUpId
						? {
								...item,
								status: "CANCELLED",
								contactLogNotes: reason.trim(),
							}
						: item,
				),
			});
			showUndoToast("ปิดรายการนัดติดตามแล้ว", reason.trim(), snapshot, "info");
		},
		[showUndoToast],
	);

	const registerOwnerFromDialog = useCallback(
		async (payload: OwnerWritePayload): Promise<OwnerDetailsResponse> => {
			const snapshot = domainRef.current;
			const cleanPhone = payload.phoneNumber.replace(/\D/g, "");
			const duplicatePhone = snapshot.owners.find(
				(item) => item.phoneNumber.replace(/\D/g, "") === cleanPhone,
			);
			if (duplicatePhone) {
				toast.add({
					title: "เบอร์โทรศัพท์ซ้ำในระบบ",
					description: `เบอร์นี้เป็นของ ${duplicatePhone.displayName} (${duplicatePhone.ownerCode})`,
					type: "warning",
				});
				throw new Error("Duplicate phoneNumber in mock store");
			}

			const newOwnerId = snapshot.nextOwnerId;
			const monthToken = todayIso.replaceAll("-", "").slice(0, 6);
			const ownerCode = `OWN-${monthToken}-NW${String(newOwnerId).padStart(4, "0")}`;
			const nowIso = buildBangkokIsoDateTime(todayIso, 10 * 60);

			const displayName =
				payload.ownerType === "INDIVIDUAL"
					? getOwnerDisplayName({
							ownerType: "INDIVIDUAL",
							prefix: payload.prefix,
							firstName: payload.firstName,
							lastName: payload.lastName,
						})
					: payload.firstName.trim();

			const newDirectoryRecord: AppointmentOwnerDirectoryRecord = {
				ownerId: newOwnerId,
				ownerCode,
				displayName,
				phoneNumber: payload.phoneNumber,
				lineId: payload.lineId,
				email: payload.email,
				appointmentConsent: payload.consents.appointment,
			};

			setDomain({
				...snapshot,
				owners: [newDirectoryRecord, ...snapshot.owners],
				nextOwnerId: newOwnerId + 1,
			});

			const baseDetails = {
				ownerId: newOwnerId,
				ownerCode,
				firstName: payload.firstName,
				taxId: payload.taxId,
				phoneNumber: payload.phoneNumber,
				lineId: payload.lineId,
				email: payload.email,
				acquisitionChannel: payload.acquisitionChannel,
				addresses: {
					residential: {
						addressId: newOwnerId * 10 + 1,
						...payload.addresses.residential,
					},
					billing: payload.addresses.billing
						? {
								addressId: newOwnerId * 10 + 2,
								...payload.addresses.billing,
							}
						: null,
				},
				consents: payload.consents,
				createdAt: nowIso,
				updatedAt: nowIso,
			};

			toast.add({
				title: `ลงทะเบียนเจ้าของ ${displayName} สำเร็จ`,
				description: ownerCode,
				type: "success",
			});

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
		[todayIso],
	);

	const registerPetFromDialog = useCallback(
		(payload: PetCreatedPayload): AppointmentPetDirectoryRecord | null => {
			const snapshot = domainRef.current;
			const targetOwnerId =
				payload.values.ownerId ?? payload.selectedOwnerSummary?.ownerId ?? null;
			if (targetOwnerId === null) return null;

			const existingOwner = snapshot.owners.find(
				(item) => item.ownerId === targetOwnerId,
			);
			const nextOwners = existingOwner
				? snapshot.owners
				: payload.selectedOwnerSummary
					? [
							{
								ownerId: payload.selectedOwnerSummary.ownerId,
								ownerCode: payload.selectedOwnerSummary.ownerCode,
								displayName: payload.selectedOwnerSummary.displayName,
								phoneNumber: payload.selectedOwnerSummary.phoneNumber,
								lineId: payload.selectedOwnerDetail?.lineId ?? null,
								email: payload.selectedOwnerDetail?.email ?? null,
								appointmentConsent: true,
							},
							...snapshot.owners,
						]
					: snapshot.owners;

			const createdPet: AppointmentPetDirectoryRecord = {
				petId: payload.petId,
				petCode: payload.petCode,
				ownerId: targetOwnerId,
				petName: payload.values.petName.trim(),
				speciesName: payload.resolvedSpecies
					? formatSpeciesDisplayLabel(payload.resolvedSpecies.speciesCode)
					: "สัตว์เลี้ยง",
				speciesGroup: mapPetGroupToAppointmentSpecies(
					payload.resolvedSpecies?.speciesCode,
				),
				breedName: payload.resolvedBreed?.breedCode || "ไม่ระบุสายพันธุ์",
				ageLabel: payload.values.dateOfBirth
					? formatPetAge(
							payload.values.dateOfBirth,
							payload.values.birthDateIsEstimated,
							"ไม่ระบุอายุ",
						)
					: "ไม่ระบุอายุ",
				status: "ACTIVE",
				temperament: payload.values.temperament,
			};

			setDomain({
				...snapshot,
				owners: nextOwners,
				pets: [createdPet, ...snapshot.pets],
			});

			return createdPet;
		},
		[],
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
		setDomain(createInitialDomainState(todayIso));
		setSelectedDate(todayIso);
		setMobileVetFilter("ALL");
		toast.add({
			title: "รีเซ็ตข้อมูลจำลองตารางนัดหมายแล้ว",
			description: "คืนค่าข้อมูลตัวอย่างประจำวันและทะเบียนบริการเรียบร้อย",
			type: "info",
		});
	}, [resetCoreMockMutation, setSelectedDate, todayIso]);

	const value = useMemo<AppointmentsWorkspaceContextValue>(
		() => ({
			todayIso,
			vets: MOCK_APPOINTMENT_VETS,
			serviceCategories,
			serviceCatalogs,
			servicePrices,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			owners: domain.owners,
			ownerListItemsForPetDialog,
			pets: domain.pets,
			appointments: domain.appointments,
			reminders: domain.reminders,
			scheduleExceptions: domain.scheduleExceptions,
			followUps: domain.followUps,
			vaccinePlans: domain.vaccinePlans,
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
			isMobileSidebarOpen,
			setIsMobileSidebarOpen,
			listSearchQuery,
			setListSearchQuery,
			listDatePreset,
			setListDatePreset,
			listCustomRange,
			setListCustomRange,
			listVetFilter,
			setListVetFilter,
			listQuickFilters,
			setListQuickFilters,
			clearAllListFilters,
			getVetDisplayName,
			getVetShortName,
			getRemindersForAppointment,
			createAppointment,
			updateAppointment,
			rescheduleAppointment,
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
			serviceCategories,
			serviceCatalogs,
			servicePrices,
			businessHours,
			closures,
			workSchedules,
			approvedLeaves,
			domain,
			ownerListItemsForPetDialog,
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
			isMobileSidebarOpen,
			listSearchQuery,
			listDatePreset,
			listCustomRange,
			listVetFilter,
			listQuickFilters,
			clearAllListFilters,
			getVetDisplayName,
			getVetShortName,
			getRemindersForAppointment,
			createAppointment,
			updateAppointment,
			rescheduleAppointment,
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
