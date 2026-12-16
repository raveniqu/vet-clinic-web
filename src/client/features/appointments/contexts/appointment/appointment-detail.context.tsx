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
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import type { AllowedAppointmentActions } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import { getAllowedAppointmentActions } from "#/client/features/appointments/helpers/appointment/appointment-display.helper";
import {
	useAppointmentActions,
	useAppointmentsBoardData,
} from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentDetailDialogKind,
	AppointmentDetailOpenOptions,
} from "#/client/features/appointments/models/appointment/appointment.model";
import type { AppointmentConfirmationStatusDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type {
	AppointmentItemDto,
	AppointmentReminderItemDto,
	AppointmentVetSummaryDto,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type {
	ClinicBusinessHourDto,
	ClinicClosureDto,
} from "#/shared/schemas/core/core-responses.schema";
import type {
	StaffLeaveRecordDto,
	VetWorkScheduleDto,
} from "#/shared/schemas/employees/employee-responses.schema";

type PendingDiscardAction = "close-sheet" | "exit-edit" | null;

const EMPTY_ALLOWED_ACTIONS: AllowedAppointmentActions = {
	canDrag: false,
	canConfirmBooking: false,
	canUpdateConfirmation: false,
	canCheckIn: false,
	canEditDetails: false,
	canReschedule: false,
	canReassignVet: false,
	canMarkNoShow: false,
	canCancel: false,
	canSendReminder: false,
	canRebook: false,
	dragDisabledReason: null,
};

interface AppointmentDetailContextValue {
	isOpen: boolean;
	isSheetOpen: boolean;
	appointment: AppointmentItemDto | null;
	todayIso: string;
	appointments: readonly AppointmentItemDto[];
	vets: readonly AppointmentVetSummaryDto[];
	vetsById: ReadonlyMap<number, AppointmentVetSummaryDto>;
	getVetShortName: (veterinarianId: number | null) => string;
	workSchedules: readonly VetWorkScheduleDto[];
	approvedLeaves: readonly StaffLeaveRecordDto[];
	businessHours: readonly ClinicBusinessHourDto[];
	closures: readonly ClinicClosureDto[];
	scheduleExceptions: readonly VeterinarianScheduleExceptionDto[];
	appointmentReminders: readonly AppointmentReminderItemDto[];
	linkedFollowUp: RecallFollowUpItemDto | null;
	linkedVaccinePlan: RecallVaccinePlanItemDto | null;
	allowedActions: AllowedAppointmentActions;
	isSameDayAsToday: boolean;
	isFutureAppointment: boolean;
	isPastAppointment: boolean;
	isEditMode: boolean;
	isEditDirty: boolean;
	setIsEditDirty: (dirty: boolean) => void;
	enterEditMode: () => void;
	exitEditModeImmediately: () => void;
	requestCancelEdit: () => void;
	isDiscardDialogOpen: boolean;
	setIsDiscardDialogOpen: (open: boolean) => void;
	pendingDiscardAction: PendingDiscardAction;
	confirmDiscardEdit: () => void;
	requestCloseSheet: () => void;
	handleSheetOpenChange: (nextOpen: boolean) => void;
	registerEditSubmitHandler: (handler: (() => Promise<void>) | null) => void;
	triggerEditSubmit: () => Promise<void>;
	activeDialog: AppointmentDetailDialogKind;
	detailDialogPrefill: AppointmentDetailOpenOptions | null;
	openDialog: (kind: Exclude<AppointmentDetailDialogKind, null>) => void;
	closeDialog: () => void;
	completeRescheduleDialog: (newAppointmentId: number) => void;
	isUpdatingConfirmation: boolean;
	isCheckingInAppointment: boolean;
	isUpdatingAppointment: boolean;
	isMutating: boolean;
	handleConfirmBooking: () => Promise<void>;
	handleUpdateConfirmationStatus: (
		status: AppointmentConfirmationStatusDto,
	) => Promise<void>;
	handleCheckIn: () => Promise<void>;
	handleOpenQueueBoard: () => void;
	handleOpenAppointmentById: (targetAppointmentId: number) => void;
	handleRebookAppointment: () => void;
}

const AppointmentDetailContext =
	createContext<AppointmentDetailContextValue | null>(null);

export function AppointmentDetailProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		selectedAppointmentId,
		appointmentDetailOpenOptions,
		openAppointmentDetail,
		closeAppointmentDetail,
		openCreateBooking,
		openImpactedSheet,
	} = useAppointmentOverlayContext();
	const { setSelectedMode } = useAppointmentsHeaderContext();
	const { openQueueDetail } = useQueueOverlayContext();
	const {
		todayIso,
		appointments,
		reminders,
		followUps,
		vaccinePlans,
		vets,
		vetsById,
		getVetShortName,
		workSchedules,
		approvedLeaves,
		businessHours,
		closures,
		scheduleExceptions,
	} = useAppointmentsBoardData();
	const {
		updateConfirmation,
		isUpdatingConfirmation,
		checkInAppointment,
		isCheckingInAppointment,
		isUpdatingAppointment,
		isReschedulingAppointment,
		isReassigningAppointmentVet,
		isCreatingAppointmentReminder,
		isMarkingNoShow,
		isCancellingAppointment,
	} = useAppointmentActions();

	const [isEditMode, setIsEditMode] = useState(false);
	const [isEditDirty, setIsEditDirty] = useState(false);
	const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);
	const [pendingDiscardAction, setPendingDiscardAction] =
		useState<PendingDiscardAction>(null);
	const [activeDialog, setActiveDialog] =
		useState<AppointmentDetailDialogKind>(null);

	const editSubmitHandlerRef = useRef<(() => Promise<void>) | null>(null);
	const lastResetAppointmentIdRef = useRef<number | null>(
		selectedAppointmentId,
	);

	const appointment = useMemo(
		() =>
			selectedAppointmentId !== null
				? (appointments.find(
						(item) => item.appointmentId === selectedAppointmentId,
					) ?? null)
				: null,
		[appointments, selectedAppointmentId],
	);

	// Reset local sheet UI state whenever switched to a different appointment or closed
	useEffect(() => {
		if (lastResetAppointmentIdRef.current === selectedAppointmentId) return;
		lastResetAppointmentIdRef.current = selectedAppointmentId;
		setIsEditMode(false);
		setIsEditDirty(false);
		setIsDiscardDialogOpen(false);
		setPendingDiscardAction(null);
		setActiveDialog(
			selectedAppointmentId !== null
				? (appointmentDetailOpenOptions?.initialDialog ?? null)
				: null,
		);
	}, [appointmentDetailOpenOptions, selectedAppointmentId]);

	const appointmentReminders = useMemo(() => {
		if (!appointment) return [];
		return reminders
			.filter((item) => item.appointmentId === appointment.appointmentId)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	}, [appointment, reminders]);

	const linkedFollowUp = useMemo(() => {
		if (!appointment?.linkedFollowUpId) return null;
		return (
			followUps.find(
				(item) => item.followUpId === appointment.linkedFollowUpId,
			) ?? null
		);
	}, [appointment, followUps]);

	const linkedVaccinePlan = useMemo(() => {
		if (!appointment?.linkedVaccinePlanId) return null;
		return (
			vaccinePlans.find(
				(item) => item.vaccinationPlanId === appointment.linkedVaccinePlanId,
			) ?? null
		);
	}, [appointment, vaccinePlans]);

	const allowedActions = useMemo(
		() =>
			appointment
				? getAllowedAppointmentActions(appointment)
				: EMPTY_ALLOWED_ACTIONS,
		[appointment],
	);

	const isSameDayAsToday = Boolean(
		appointment && appointment.appointmentDate === todayIso,
	);
	const isFutureAppointment = Boolean(
		appointment && appointment.appointmentDate > todayIso,
	);
	const isPastAppointment = Boolean(
		appointment && appointment.appointmentDate < todayIso,
	);

	const isMutating =
		isUpdatingConfirmation ||
		isCheckingInAppointment ||
		isUpdatingAppointment ||
		isReschedulingAppointment ||
		isReassigningAppointmentVet ||
		isCreatingAppointmentReminder ||
		isMarkingNoShow ||
		isCancellingAppointment;

	const enterEditMode = useCallback(() => {
		if (!allowedActions.canEditDetails) return;
		setIsEditDirty(false);
		setIsEditMode(true);
	}, [allowedActions.canEditDetails]);

	const exitEditModeImmediately = useCallback(() => {
		setIsEditMode(false);
		setIsEditDirty(false);
	}, []);

	const requestCancelEdit = useCallback(() => {
		if (isEditDirty) {
			setPendingDiscardAction("exit-edit");
			setIsDiscardDialogOpen(true);
			return;
		}
		setIsEditMode(false);
		setIsEditDirty(false);
	}, [isEditDirty]);

	const requestCloseSheet = useCallback(() => {
		if (isMutating) return;
		if (isEditMode && isEditDirty) {
			setPendingDiscardAction("close-sheet");
			setIsDiscardDialogOpen(true);
			return;
		}
		setIsEditMode(false);
		setIsEditDirty(false);
		setActiveDialog(null);
		closeAppointmentDetail();
	}, [closeAppointmentDetail, isEditDirty, isEditMode, isMutating]);

	const confirmDiscardEdit = useCallback(() => {
		const action = pendingDiscardAction;
		setIsDiscardDialogOpen(false);
		setPendingDiscardAction(null);
		setIsEditMode(false);
		setIsEditDirty(false);
		if (action === "close-sheet") {
			setActiveDialog(null);
			closeAppointmentDetail();
		}
	}, [closeAppointmentDetail, pendingDiscardAction]);

	const handleSheetOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				if (activeDialog !== null) return;
				requestCloseSheet();
			}
		},
		[activeDialog, requestCloseSheet],
	);

	const registerEditSubmitHandler = useCallback(
		(handler: (() => Promise<void>) | null) => {
			editSubmitHandlerRef.current = handler;
		},
		[],
	);

	const triggerEditSubmit = useCallback(async () => {
		await editSubmitHandlerRef.current?.();
	}, []);

	const openDialog = useCallback(
		(kind: Exclude<AppointmentDetailDialogKind, null>) => {
			setActiveDialog(kind);
		},
		[],
	);

	const closeDialog = useCallback(() => {
		setActiveDialog(null);
		if (appointmentDetailOpenOptions?.returnToImpactedAfterAction) {
			closeAppointmentDetail();
			openImpactedSheet();
		}
	}, [
		appointmentDetailOpenOptions?.returnToImpactedAfterAction,
		closeAppointmentDetail,
		openImpactedSheet,
	]);

	const handleOpenAppointmentById = useCallback(
		(targetAppointmentId: number) => {
			setIsEditMode(false);
			setIsEditDirty(false);
			setActiveDialog(null);
			openAppointmentDetail(targetAppointmentId);
		},
		[openAppointmentDetail],
	);

	const completeRescheduleDialog = useCallback(
		(newAppointmentId: number) => {
			setActiveDialog(null);
			if (appointmentDetailOpenOptions?.returnToImpactedAfterAction) {
				closeAppointmentDetail();
				openImpactedSheet();
				return;
			}
			handleOpenAppointmentById(newAppointmentId);
		},
		[
			appointmentDetailOpenOptions?.returnToImpactedAfterAction,
			closeAppointmentDetail,
			handleOpenAppointmentById,
			openImpactedSheet,
		],
	);

	const handleConfirmBooking = useCallback(async () => {
		if (!appointment || !allowedActions.canConfirmBooking) return;
		await updateConfirmation({
			appointmentId: appointment.appointmentId,
			confirmationStatus: "CONFIRMED",
		});
	}, [allowedActions.canConfirmBooking, appointment, updateConfirmation]);

	const handleUpdateConfirmationStatus = useCallback(
		async (status: AppointmentConfirmationStatusDto) => {
			if (!appointment || !allowedActions.canUpdateConfirmation) return;
			await updateConfirmation({
				appointmentId: appointment.appointmentId,
				confirmationStatus: status,
			});
		},
		[allowedActions.canUpdateConfirmation, appointment, updateConfirmation],
	);

	const handleCheckIn = useCallback(async () => {
		if (!appointment || !allowedActions.canCheckIn) return;
		await checkInAppointment({
			appointmentId: appointment.appointmentId,
			priorityLevel: "NORMAL",
			veterinarianId: appointment.veterinarianId ?? undefined,
			notes: null,
		});
	}, [allowedActions.canCheckIn, appointment, checkInAppointment]);

	const handleOpenQueueBoard = useCallback(() => {
		const queueId = appointment?.linkedQueueEntryId;
		setSelectedMode("queue");
		if (queueId) {
			openQueueDetail(queueId);
		}
	}, [appointment?.linkedQueueEntryId, openQueueDetail, setSelectedMode]);

	const handleRebookAppointment = useCallback(() => {
		if (!appointment) return;
		const selectedServiceIds = appointment.services.map(
			(service) => service.serviceCatalogId,
		);
		const selectedServiceOverrides = Object.fromEntries(
			appointment.services.map((service) => [
				String(service.serviceCatalogId),
				{
					durationMinutes: service.durationMinutes,
					notes: service.notes ?? "",
				},
			]),
		);
		const prefill = {
			appointmentDate: todayIso,
			appointmentType: appointment.appointmentType,
			veterinarianId: appointment.veterinarianId,
			ownerId: appointment.ownerId,
			petId: appointment.petId,
			fallbackPatient: {
				ownerId: appointment.ownerId,
				petId: appointment.petId,
				petStatus: appointment.petStatus,
				patientSnapshot: {
					ownerCode: appointment.ownerCode,
					ownerName: appointment.ownerName,
					ownerPhone: appointment.ownerPhone,
					ownerLineId: appointment.ownerLineId,
					ownerEmail: appointment.ownerEmail,
					ownerAppointmentConsent: appointment.ownerAppointmentConsent,
					petCode: appointment.petCode,
					petName: appointment.petName,
					speciesName: appointment.speciesName,
					speciesGroup: appointment.speciesGroup,
					breedName: appointment.breedName,
					petAgeLabel: appointment.petAgeLabel,
					petStatus: appointment.petStatus,
					petTemperament: appointment.petTemperament,
				},
				allergies: [],
				chronicConditions: [],
				criticalAlerts: [],
			},
			selectedServiceIds,
			selectedServiceOverrides,
			appointmentReason: appointment.appointmentReason,
		};
		setIsEditMode(false);
		setIsEditDirty(false);
		setActiveDialog(null);
		closeAppointmentDetail();
		openCreateBooking(prefill);
	}, [appointment, closeAppointmentDetail, openCreateBooking, todayIso]);

	const value = useMemo<AppointmentDetailContextValue>(
		() => ({
			isOpen: selectedAppointmentId !== null && appointment !== null,
			isSheetOpen:
				selectedAppointmentId !== null &&
				appointment !== null &&
				appointmentDetailOpenOptions?.returnToImpactedAfterAction !== true,
			appointment,
			todayIso,
			appointments,
			vets,
			vetsById,
			getVetShortName,
			workSchedules,
			approvedLeaves,
			businessHours,
			closures,
			scheduleExceptions,
			appointmentReminders,
			linkedFollowUp,
			linkedVaccinePlan,
			allowedActions,
			isSameDayAsToday,
			isFutureAppointment,
			isPastAppointment,
			isEditMode,
			isEditDirty,
			setIsEditDirty,
			enterEditMode,
			exitEditModeImmediately,
			requestCancelEdit,
			isDiscardDialogOpen,
			setIsDiscardDialogOpen,
			pendingDiscardAction,
			confirmDiscardEdit,
			requestCloseSheet,
			handleSheetOpenChange,
			registerEditSubmitHandler,
			triggerEditSubmit,
			activeDialog,
			detailDialogPrefill: appointmentDetailOpenOptions,
			openDialog,
			closeDialog,
			completeRescheduleDialog,
			isUpdatingConfirmation,
			isCheckingInAppointment,
			isUpdatingAppointment,
			isMutating,
			handleConfirmBooking,
			handleUpdateConfirmationStatus,
			handleCheckIn,
			handleOpenQueueBoard,
			handleOpenAppointmentById,
			handleRebookAppointment,
		}),
		[
			activeDialog,
			allowedActions,
			appointment,
			appointmentDetailOpenOptions,
			appointmentReminders,
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			closeDialog,
			completeRescheduleDialog,
			confirmDiscardEdit,
			enterEditMode,
			exitEditModeImmediately,
			getVetShortName,
			handleCheckIn,
			handleConfirmBooking,
			handleOpenAppointmentById,
			handleOpenQueueBoard,
			handleRebookAppointment,
			handleSheetOpenChange,
			handleUpdateConfirmationStatus,
			isCheckingInAppointment,
			isDiscardDialogOpen,
			isEditDirty,
			isEditMode,
			isFutureAppointment,
			isMutating,
			isPastAppointment,
			isSameDayAsToday,
			isUpdatingAppointment,
			isUpdatingConfirmation,
			linkedFollowUp,
			linkedVaccinePlan,
			openDialog,
			pendingDiscardAction,
			registerEditSubmitHandler,
			requestCancelEdit,
			requestCloseSheet,
			scheduleExceptions,
			selectedAppointmentId,
			todayIso,
			triggerEditSubmit,
			vets,
			vetsById,
			workSchedules,
		],
	);

	return (
		<AppointmentDetailContext.Provider value={value}>
			{children}
		</AppointmentDetailContext.Provider>
	);
}

export function useAppointmentDetailContext() {
	const context = useContext(AppointmentDetailContext);
	if (!context) {
		throw new Error(
			"useAppointmentDetailContext must be used within AppointmentDetailProvider",
		);
	}
	return context;
}
