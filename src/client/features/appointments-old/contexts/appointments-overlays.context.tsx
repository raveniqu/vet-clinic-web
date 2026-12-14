import { useSearch } from "@tanstack/react-router";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	buildCategoriesByIdMap,
	calculateServicesDurationSummary,
	isServiceApplicableToSpecies,
	resolveAppointmentTypeForService,
} from "#/client/features/appointments-old/models/appointment-service-matching.helpers";
import type {
	BookingPrefillDraft,
	BookingValidationError,
	PendingRescheduleDraft,
	SlotActionPopoverTarget,
} from "#/client/features/appointments-old/models/appointments.model";
import { CALENDAR_START_MINUTE } from "#/client/features/appointments-old/models/appointments-calendar.helpers";
import { appointmentsRouteSearchSchema } from "#/client/features/appointments-old/models/appointments-route-search.model";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import { findNextAvailableSlots } from "#/client/shared/helpers/appointment-slot-availability.helper";
import type {
	AppointmentTypeDto,
	CancellationTypeDto,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
} from "#/shared/schemas/appointments-old.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";
import type { OwnerDetailsResponse } from "#/shared/schemas/owners/owner-responses.schema";
import { useAppointmentsWorkspaceContext } from "./appointments-workspace.context";

export type DetailOverlayInitialTab = "overview" | "contact" | "reschedule";

export interface PendingCancelDialogDefaults {
	cancellationType?: CancellationTypeDto;
	cancellationReason?: string;
}

export type ActivePrimaryOverlay =
	| { kind: "BOOKING" }
	| {
			kind: "DETAIL";
			appointmentId: number;
			initialTab?: DetailOverlayInitialTab;
	  }
	| {
			kind: "EXCEPTIONS";
			prefillDate?: string;
			prefillVetId?: number | null;
			prefillStartMinute?: number;
	  }
	| { kind: "RECALL"; initialTab: "FOLLOW_UPS" | "VACCINE_PLANS" }
	| { kind: "IMPACTED" }
	| { kind: "CREATE_OWNER" }
	| { kind: "CREATE_PET"; initialOwnerId: number | null }
	| null;

export interface AppointmentsOverlaysContextValue {
	activeOverlay: ActivePrimaryOverlay;
	bookingDraft: BookingPrefillDraft | null;
	bookingValidationError: BookingValidationError | null;
	setBookingValidationError: Dispatch<
		SetStateAction<BookingValidationError | null>
	>;
	setBookingDraft: (
		updater:
			| BookingPrefillDraft
			| null
			| ((prev: BookingPrefillDraft | null) => BookingPrefillDraft | null),
	) => void;
	toggleBookingServiceId: (serviceCatalogId: number) => void;
	selectBookingServiceId: (
		serviceCatalogId: number,
		addedCatalog?: ServiceCatalogItemDto,
	) => void;
	setBookingAppointmentType: (appointmentType: AppointmentTypeDto) => void;
	slotActionPopover: SlotActionPopoverTarget | null;
	openSlotActionPopover: (target: SlotActionPopoverTarget) => void;
	closeSlotActionPopover: () => void;
	openCreateBooking: (partial?: Partial<BookingPrefillDraft>) => void;
	openEditBooking: (appointmentId: number) => void;
	openBookFromFollowUp: (followUp: RecallFollowUpItemDto) => void;
	openBookFromVaccinePlan: (plan: RecallVaccinePlanItemDto) => void;
	openDetailSheet: (
		appointmentId: number,
		initialTab?: DetailOverlayInitialTab,
	) => void;
	openExceptionsSheet: (prefill?: {
		date?: string;
		vetId?: number | null;
		startMinute?: number;
	}) => void;
	openRecallSheet: (initialTab?: "FOLLOW_UPS" | "VACCINE_PLANS") => void;
	openImpactedSheet: () => void;
	closeActiveOverlay: () => void;
	requestCreateOwnerFromBooking: () => void;
	requestCreatePetFromBooking: (initialOwnerId: number | null) => void;
	handleClientOwnerCreated: (owner: OwnerDetailsResponse) => void;
	handleClientPetCreated: (payload: PetCreatedPayload) => void;
	cancelClientCreationModal: () => void;
	pendingReschedule: PendingRescheduleDraft | null;
	openRescheduleConfirm: (draft: PendingRescheduleDraft) => void;
	closeRescheduleConfirm: () => void;
	pendingCancelAppointmentId: number | null;
	pendingCancelDefaults: PendingCancelDialogDefaults | null;
	openCancelDialog: (
		appointmentId: number,
		defaults?: PendingCancelDialogDefaults,
	) => void;
	closeCancelDialog: () => void;
	pendingNoShowAppointmentId: number | null;
	openNoShowDialog: (appointmentId: number) => void;
	closeNoShowDialog: () => void;
	pendingCheckInAppointmentId: number | null;
	openCheckInDialog: (appointmentId: number) => void;
	closeCheckInDialog: () => void;
}

const AppointmentsOverlaysContext =
	createContext<AppointmentsOverlaysContextValue | null>(null);

function buildDefaultBookingDraft(
	selectedDate: string,
	partial?: Partial<BookingPrefillDraft>,
): BookingPrefillDraft {
	return {
		mode: "create",
		editingAppointmentId: null,
		appointmentDate: partial?.appointmentDate ?? selectedDate,
		startMinuteOfDay: partial?.startMinuteOfDay ?? CALENDAR_START_MINUTE + 60,
		durationMinutes: partial?.durationMinutes ?? 30,
		veterinarianId:
			partial?.veterinarianId !== undefined ? partial.veterinarianId : 1,
		ownerId: partial?.ownerId ?? null,
		petId: partial?.petId ?? null,
		appointmentType: partial?.appointmentType ?? "CONSULTATION",
		bookingChannel: partial?.bookingChannel ?? "COUNTER",
		selectedServiceIds: partial?.selectedServiceIds ?? [],
		appointmentReason: partial?.appointmentReason ?? "",
		internalNotes: partial?.internalNotes ?? "",
		confirmImmediately: partial?.confirmImmediately ?? false,
		linkedFollowUpId: partial?.linkedFollowUpId ?? null,
		linkedVaccinePlanId: partial?.linkedVaccinePlanId ?? null,
	};
}

export function AppointmentsOverlaysProvider({
	children,
}: {
	children: ReactNode;
}) {
	const rawSearch = useSearch({ strict: false });
	const {
		selectedDate,
		appointments,
		pets,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		followUps,
		vaccinePlans,
		serviceCategories,
		serviceCatalogs,
		registerPetFromDialog,
	} = useAppointmentsWorkspaceContext();

	const [activeOverlay, setActiveOverlay] =
		useState<ActivePrimaryOverlay>(null);
	const [bookingDraft, setBookingDraft] = useState<BookingPrefillDraft | null>(
		null,
	);
	const [bookingValidationError, setBookingValidationError] =
		useState<BookingValidationError | null>(null);
	const [slotActionPopover, setSlotActionPopover] =
		useState<SlotActionPopoverTarget | null>(null);

	const [pendingReschedule, setPendingReschedule] =
		useState<PendingRescheduleDraft | null>(null);
	const [pendingCancelAppointmentId, setPendingCancelAppointmentId] = useState<
		number | null
	>(null);
	const [pendingCancelDefaults, setPendingCancelDefaults] =
		useState<PendingCancelDialogDefaults | null>(null);
	const [pendingNoShowAppointmentId, setPendingNoShowAppointmentId] = useState<
		number | null
	>(null);
	const [pendingCheckInAppointmentId, setPendingCheckInAppointmentId] =
		useState<number | null>(null);

	const handledSearchKeyRef = useRef<string | null>(null);

	const openCreateBooking = useCallback(
		(partial?: Partial<BookingPrefillDraft>) => {
			setSlotActionPopover(null);
			setBookingValidationError(null);
			const draft = buildDefaultBookingDraft(selectedDate, partial);
			if (partial?.startMinuteOfDay === undefined) {
				const matchedPet =
					draft.petId !== null
						? pets.find((item) => item.petId === draft.petId)
						: null;
				const nextOpenSlots = findNextAvailableSlots({
					appointmentDate: draft.appointmentDate,
					durationMinutes: draft.durationMinutes,
					fromMinuteOfDay: draft.startMinuteOfDay,
					limit: 1,
					veterinarianId: draft.veterinarianId,
					petId: draft.petId,
					petStatus: matchedPet?.status ?? null,
					appointmentType: draft.appointmentType,
					businessHours,
					closures,
					workSchedules,
					approvedLeaves,
					scheduleExceptions,
					appointments,
				});
				if (nextOpenSlots[0]) {
					draft.startMinuteOfDay = nextOpenSlots[0].startMinuteOfDay;
				}
			}
			setBookingDraft(draft);
			setActiveOverlay({ kind: "BOOKING" });
		},
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			pets,
			scheduleExceptions,
			selectedDate,
			workSchedules,
		],
	);

	const openEditBooking = useCallback(
		(appointmentId: number) => {
			const target = appointments.find(
				(item) => item.appointmentId === appointmentId,
			);
			if (!target) return;

			const startDate = new Date(target.scheduledStartAt);
			const endDate = new Date(target.scheduledEndAt);
			const duration = Math.max(
				15,
				Math.round((endDate.getTime() - startDate.getTime()) / 60_000),
			);

			const startBangkokMs = startDate.getTime() + 7 * 60 * 60 * 1000;
			const bangkokDate = new Date(startBangkokMs);
			const startMinute =
				bangkokDate.getUTCHours() * 60 + bangkokDate.getUTCMinutes();

			setBookingValidationError(null);
			setBookingDraft({
				mode: "edit",
				editingAppointmentId: target.appointmentId,
				appointmentDate: target.appointmentDate,
				startMinuteOfDay: startMinute,
				durationMinutes: duration,
				veterinarianId: target.veterinarianId,
				ownerId: target.ownerId,
				petId: target.petId,
				appointmentType: target.appointmentType,
				bookingChannel: target.bookingChannel,
				selectedServiceIds: target.services.map((srv) => srv.serviceCatalogId),
				appointmentReason: target.appointmentReason,
				internalNotes: target.internalNotes ?? "",
				confirmImmediately: target.bookingStatus === "CONFIRMED",
				linkedFollowUpId: target.linkedFollowUpId,
				linkedVaccinePlanId: target.linkedVaccinePlanId,
			});
			setActiveOverlay({ kind: "BOOKING" });
		},
		[appointments],
	);

	const openBookFromFollowUp = useCallback(
		(followUp: RecallFollowUpItemDto) => {
			const categoriesById = buildCategoriesByIdMap(serviceCategories);
			const activeServices = serviceCatalogs.filter(
				(srv) =>
					srv.status === "ACTIVE" &&
					isServiceApplicableToSpecies(srv, followUp.speciesGroup),
			);
			const suggestedService =
				(followUp.followUpType === "SUTURE_REMOVAL"
					? activeServices.find((srv) => srv.serviceCode === "SRV-FLW-002")
					: followUp.followUpType === "LAB_RECHECK"
						? activeServices.find(
								(srv) =>
									resolveAppointmentTypeForService(srv, categoriesById) ===
									"DIAGNOSTIC",
							)
						: undefined) ??
				activeServices.find(
					(srv) =>
						resolveAppointmentTypeForService(srv, categoriesById) ===
						"FOLLOW_UP",
				) ??
				serviceCatalogs[0];
			const durationSummary = calculateServicesDurationSummary(
				suggestedService ? [suggestedService] : [],
			);
			openCreateBooking({
				appointmentDate:
					followUp.recommendedDate.localeCompare(selectedDate) >= 0
						? followUp.recommendedDate
						: selectedDate,
				ownerId: followUp.ownerId,
				petId: followUp.petId,
				veterinarianId: followUp.veterinarianId,
				appointmentType: "FOLLOW_UP",
				bookingChannel: "PHONE",
				selectedServiceIds: suggestedService
					? [suggestedService.serviceCatalogId]
					: [],
				durationMinutes: durationSummary.totalDurationMinutes,
				appointmentReason: followUp.reason,
				linkedFollowUpId: followUp.followUpId,
			});
		},
		[openCreateBooking, selectedDate, serviceCatalogs, serviceCategories],
	);

	const openBookFromVaccinePlan = useCallback(
		(plan: RecallVaccinePlanItemDto) => {
			const categoriesById = buildCategoriesByIdMap(serviceCategories);
			const speciesCompatible = serviceCatalogs.filter(
				(srv) =>
					srv.status === "ACTIVE" &&
					isServiceApplicableToSpecies(srv, plan.speciesGroup),
			);
			const suggestedService =
				(plan.category === "PARASITE_CONTROL" || plan.category === "DEWORMING"
					? speciesCompatible.find(
							(srv) => srv.categoryCode === "PREVENTIVE_CARE",
						)
					: speciesCompatible.find(
							(srv) =>
								resolveAppointmentTypeForService(srv, categoriesById) ===
									"VACCINATION" && srv.categoryCode === "VACCINATION",
						)) ??
				speciesCompatible.find(
					(srv) =>
						resolveAppointmentTypeForService(srv, categoriesById) ===
						"VACCINATION",
				);
			const durationSummary = calculateServicesDurationSummary(
				suggestedService ? [suggestedService] : [],
			);
			openCreateBooking({
				appointmentDate:
					plan.plannedDueDate.localeCompare(selectedDate) >= 0
						? plan.plannedDueDate
						: selectedDate,
				ownerId: plan.ownerId,
				petId: plan.petId,
				veterinarianId: 1,
				appointmentType: "VACCINATION",
				bookingChannel: "PHONE",
				selectedServiceIds: suggestedService
					? [suggestedService.serviceCatalogId]
					: [],
				durationMinutes: durationSummary.totalDurationMinutes,
				appointmentReason: `${plan.itemName}${plan.doseSequence ? ` (${plan.doseSequence})` : ""}`,
				linkedVaccinePlanId: plan.vaccinationPlanId,
			});
		},
		[openCreateBooking, selectedDate, serviceCatalogs, serviceCategories],
	);

	const openDetailSheet = useCallback(
		(appointmentId: number, initialTab?: DetailOverlayInitialTab) => {
			setSlotActionPopover(null);
			setActiveOverlay({ kind: "DETAIL", appointmentId, initialTab });
		},
		[],
	);

	const openExceptionsSheet = useCallback(
		(prefill?: {
			date?: string;
			vetId?: number | null;
			startMinute?: number;
		}) => {
			setSlotActionPopover(null);
			setActiveOverlay({
				kind: "EXCEPTIONS",
				prefillDate: prefill?.date,
				prefillVetId: prefill?.vetId,
				prefillStartMinute: prefill?.startMinute,
			});
		},
		[],
	);

	const openRecallSheet = useCallback(
		(initialTab: "FOLLOW_UPS" | "VACCINE_PLANS" = "FOLLOW_UPS") => {
			setSlotActionPopover(null);
			setActiveOverlay({ kind: "RECALL", initialTab });
		},
		[],
	);

	const openImpactedSheet = useCallback(() => {
		setSlotActionPopover(null);
		setActiveOverlay({ kind: "IMPACTED" });
	}, []);

	const closeActiveOverlay = useCallback(() => {
		setActiveOverlay(null);
		setBookingValidationError(null);
	}, []);

	const toggleBookingServiceId = useCallback(
		(serviceCatalogId: number) => {
			setBookingValidationError((prev) =>
				prev?.field === "services" ? null : prev,
			);
			setBookingDraft((prev) => {
				if (!prev) return null;
				const exists = prev.selectedServiceIds.includes(serviceCatalogId);
				const nextIds = exists
					? prev.selectedServiceIds.filter((id) => id !== serviceCatalogId)
					: [...prev.selectedServiceIds, serviceCatalogId];
				const nextServices = serviceCatalogs.filter((srv) =>
					nextIds.includes(srv.serviceCatalogId),
				);
				const durationSummary = calculateServicesDurationSummary(nextServices);
				return {
					...prev,
					selectedServiceIds: nextIds,
					durationMinutes:
						nextIds.length > 0 ? durationSummary.totalDurationMinutes : 30,
				};
			});
		},
		[serviceCatalogs],
	);

	const selectBookingServiceId = useCallback(
		(serviceCatalogId: number, addedCatalog?: ServiceCatalogItemDto) => {
			setBookingValidationError((prev) =>
				prev?.field === "services" ? null : prev,
			);
			setBookingDraft((prev) => {
				if (!prev) return null;
				if (prev.selectedServiceIds.includes(serviceCatalogId)) return prev;
				const nextIds = [...prev.selectedServiceIds, serviceCatalogId];
				const mergedCatalogs =
					addedCatalog &&
					!serviceCatalogs.some(
						(srv) => srv.serviceCatalogId === addedCatalog.serviceCatalogId,
					)
						? [...serviceCatalogs, addedCatalog]
						: serviceCatalogs;
				const nextServices = mergedCatalogs.filter((srv) =>
					nextIds.includes(srv.serviceCatalogId),
				);
				const durationSummary = calculateServicesDurationSummary(nextServices);
				return {
					...prev,
					selectedServiceIds: nextIds,
					durationMinutes: durationSummary.totalDurationMinutes,
				};
			});
		},
		[serviceCatalogs],
	);

	const setBookingAppointmentType = useCallback(
		(appointmentType: AppointmentTypeDto) => {
			setBookingDraft((prev) => (prev ? { ...prev, appointmentType } : null));
		},
		[],
	);

	// Deep-link handling for ?appointmentId=... / ?openCreate=true&petId=...
	useEffect(() => {
		const parsed = appointmentsRouteSearchSchema.safeParse(rawSearch);
		if (!parsed.success) return;
		const { appointmentId, openCreate, petId, followUpId, vaccinePlanId } =
			parsed.data;

		const key = `${appointmentId ?? ""}:${openCreate ?? ""}:${petId ?? ""}:${followUpId ?? ""}:${vaccinePlanId ?? ""}`;
		if (key === "::::" || handledSearchKeyRef.current === key) return;
		handledSearchKeyRef.current = key;

		if (appointmentId) {
			const exists = appointments.some(
				(item) => item.appointmentId === appointmentId,
			);
			if (exists) {
				openDetailSheet(appointmentId);
			}
			return;
		}

		if (followUpId) {
			const followUp = followUps.find((item) => item.followUpId === followUpId);
			if (followUp) {
				openBookFromFollowUp(followUp);
				return;
			}
		}

		if (vaccinePlanId) {
			const plan = vaccinePlans.find(
				(item) => item.vaccinationPlanId === vaccinePlanId,
			);
			if (plan) {
				openBookFromVaccinePlan(plan);
				return;
			}
		}

		if (openCreate) {
			const matchedPet = petId
				? pets.find((item) => item.petId === petId)
				: undefined;
			openCreateBooking(
				matchedPet
					? {
							ownerId: matchedPet.ownerId,
							petId: matchedPet.petId,
						}
					: undefined,
			);
		}
	}, [
		appointments,
		followUps,
		openBookFromFollowUp,
		openBookFromVaccinePlan,
		openCreateBooking,
		openDetailSheet,
		pets,
		rawSearch,
		vaccinePlans,
	]);

	// Single-Active-Overlay swaps (`USAB-15`): close BookingSheet cleanly, keep draft, open Owner/Pet Dialog, restore on done/cancel
	const requestCreateOwnerFromBooking = useCallback(() => {
		setActiveOverlay({ kind: "CREATE_OWNER" });
	}, []);

	const requestCreatePetFromBooking = useCallback(
		(initialOwnerId: number | null) => {
			setActiveOverlay({ kind: "CREATE_PET", initialOwnerId });
		},
		[],
	);

	const handleClientOwnerCreated = useCallback(
		(owner: OwnerDetailsResponse) => {
			setBookingDraft((prev) =>
				prev
					? {
							...prev,
							ownerId: owner.ownerId,
							petId: null,
						}
					: null,
			);
			setActiveOverlay({ kind: "BOOKING" });
		},
		[],
	);

	const handleClientPetCreated = useCallback(
		(payload: PetCreatedPayload) => {
			const createdPet = registerPetFromDialog(payload);
			setBookingDraft((prev) =>
				prev
					? {
							...prev,
							ownerId: createdPet?.ownerId ?? prev.ownerId,
							petId: createdPet?.petId ?? prev.petId,
						}
					: null,
			);
			setActiveOverlay({ kind: "BOOKING" });
		},
		[registerPetFromDialog],
	);

	const cancelClientCreationModal = useCallback(() => {
		setActiveOverlay((prev) =>
			prev?.kind === "CREATE_OWNER" || prev?.kind === "CREATE_PET"
				? { kind: "BOOKING" }
				: prev,
		);
	}, []);

	const openSlotActionPopover = useCallback(
		(target: SlotActionPopoverTarget) => {
			setSlotActionPopover(target);
		},
		[],
	);

	const closeSlotActionPopover = useCallback(() => {
		setSlotActionPopover(null);
	}, []);

	const openRescheduleConfirm = useCallback((draft: PendingRescheduleDraft) => {
		setActiveOverlay(null);
		setPendingReschedule(draft);
	}, []);

	const closeRescheduleConfirm = useCallback(() => {
		setPendingReschedule(null);
	}, []);

	const openCancelDialog = useCallback(
		(appointmentId: number, defaults?: PendingCancelDialogDefaults) => {
			setPendingCancelDefaults(defaults ?? null);
			setPendingCancelAppointmentId(appointmentId);
		},
		[],
	);

	const closeCancelDialog = useCallback(() => {
		setPendingCancelAppointmentId(null);
		setPendingCancelDefaults(null);
	}, []);

	const openNoShowDialog = useCallback((appointmentId: number) => {
		setPendingNoShowAppointmentId(appointmentId);
	}, []);

	const closeNoShowDialog = useCallback(() => {
		setPendingNoShowAppointmentId(null);
	}, []);

	const openCheckInDialog = useCallback((appointmentId: number) => {
		setPendingCheckInAppointmentId(appointmentId);
	}, []);

	const closeCheckInDialog = useCallback(() => {
		setPendingCheckInAppointmentId(null);
	}, []);

	const value = useMemo<AppointmentsOverlaysContextValue>(
		() => ({
			activeOverlay,
			bookingDraft,
			bookingValidationError,
			setBookingValidationError,
			setBookingDraft,
			toggleBookingServiceId,
			selectBookingServiceId,
			setBookingAppointmentType,
			slotActionPopover,
			openSlotActionPopover,
			closeSlotActionPopover,
			openCreateBooking,
			openEditBooking,
			openBookFromFollowUp,
			openBookFromVaccinePlan,
			openDetailSheet,
			openExceptionsSheet,
			openRecallSheet,
			openImpactedSheet,
			closeActiveOverlay,
			requestCreateOwnerFromBooking,
			requestCreatePetFromBooking,
			handleClientOwnerCreated,
			handleClientPetCreated,
			cancelClientCreationModal,
			pendingReschedule,
			openRescheduleConfirm,
			closeRescheduleConfirm,
			pendingCancelAppointmentId,
			pendingCancelDefaults,
			openCancelDialog,
			closeCancelDialog,
			pendingNoShowAppointmentId,
			openNoShowDialog,
			closeNoShowDialog,
			pendingCheckInAppointmentId,
			openCheckInDialog,
			closeCheckInDialog,
		}),
		[
			activeOverlay,
			bookingDraft,
			bookingValidationError,
			toggleBookingServiceId,
			selectBookingServiceId,
			setBookingAppointmentType,
			slotActionPopover,
			openSlotActionPopover,
			closeSlotActionPopover,
			openCreateBooking,
			openEditBooking,
			openBookFromFollowUp,
			openBookFromVaccinePlan,
			openDetailSheet,
			openExceptionsSheet,
			openRecallSheet,
			openImpactedSheet,
			closeActiveOverlay,
			requestCreateOwnerFromBooking,
			requestCreatePetFromBooking,
			handleClientOwnerCreated,
			handleClientPetCreated,
			cancelClientCreationModal,
			pendingReschedule,
			openRescheduleConfirm,
			closeRescheduleConfirm,
			pendingCancelAppointmentId,
			pendingCancelDefaults,
			openCancelDialog,
			closeCancelDialog,
			pendingNoShowAppointmentId,
			openNoShowDialog,
			closeNoShowDialog,
			pendingCheckInAppointmentId,
			openCheckInDialog,
			closeCheckInDialog,
		],
	);

	return (
		<AppointmentsOverlaysContext.Provider value={value}>
			{children}
		</AppointmentsOverlaysContext.Provider>
	);
}

export function useAppointmentsOverlaysContext(): AppointmentsOverlaysContextValue {
	const context = useContext(AppointmentsOverlaysContext);
	if (!context) {
		throw new Error(
			"useAppointmentsOverlaysContext must be used inside <AppointmentsOverlaysProvider>",
		);
	}
	return context;
}
