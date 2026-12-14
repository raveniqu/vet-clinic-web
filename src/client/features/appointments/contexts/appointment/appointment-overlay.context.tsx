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
import { useAppointmentNewSheetContext } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import type { AppointmentNewSheetPrefill } from "#/client/features/appointments/models/appointment/appointment.model";
import type {
	AppointmentScheduleExceptionFormValues,
	ScheduleExceptionSheetOpenOptions,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";

export interface SlotActionPopoverTarget {
	appointmentDate: string;
	veterinarianId: number | null;
	startMinuteOfDay: number;
}

interface AppointmentOverlayContextValue {
	slotActionPopover: SlotActionPopoverTarget | null;
	openSlotActionPopover: (target: SlotActionPopoverTarget) => void;
	closeSlotActionPopover: () => void;
	selectedAppointmentId: number | null;
	openAppointmentDetail: (appointmentId: number) => void;
	closeAppointmentDetail: () => void;
	openCreateBooking: (prefill?: AppointmentNewSheetPrefill) => void;
	scheduleExceptionOpen: boolean;
	scheduleExceptionOpenOptions: ScheduleExceptionSheetOpenOptions | null;
	scheduleExceptionDraft: AppointmentScheduleExceptionFormValues | null;
	openScheduleExceptions: (options?: ScheduleExceptionSheetOpenOptions) => void;
	closeScheduleExceptions: () => void;
	saveScheduleExceptionDraft: (
		draft: AppointmentScheduleExceptionFormValues | null,
	) => void;
}

const AppointmentOverlayContext =
	createContext<AppointmentOverlayContextValue | null>(null);

export function AppointmentOverlayProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { selectedMode } = useAppointmentsHeaderContext();
	const { openWithPrefill } = useAppointmentNewSheetContext();

	const [slotActionPopover, setSlotActionPopover] =
		useState<SlotActionPopoverTarget | null>(null);
	const [selectedAppointmentId, setSelectedAppointmentId] = useState<
		number | null
	>(null);
	const [scheduleExceptionOpen, setScheduleExceptionOpen] = useState(false);
	const [scheduleExceptionOpenOptions, setScheduleExceptionOpenOptions] =
		useState<ScheduleExceptionSheetOpenOptions | null>(null);
	const [scheduleExceptionDraft, setScheduleExceptionDraft] =
		useState<AppointmentScheduleExceptionFormValues | null>(null);
	const previousModeRef = useRef(selectedMode);

	useEffect(() => {
		const previousMode = previousModeRef.current;
		previousModeRef.current = selectedMode;
		if (previousMode === "appointment" && selectedMode !== "appointment") {
			setSlotActionPopover(null);
			setSelectedAppointmentId(null);
			setScheduleExceptionOpen(false);
			setScheduleExceptionOpenOptions(null);
			setScheduleExceptionDraft(null);
		}
	}, [selectedMode]);

	const openSlotActionPopover = useCallback(
		(target: SlotActionPopoverTarget) => {
			setSlotActionPopover(target);
		},
		[],
	);

	const closeSlotActionPopover = useCallback(() => {
		setSlotActionPopover(null);
	}, []);

	const openAppointmentDetail = useCallback((appointmentId: number) => {
		setSelectedAppointmentId(appointmentId);
	}, []);

	const closeAppointmentDetail = useCallback(() => {
		setSelectedAppointmentId(null);
	}, []);

	const openCreateBooking = useCallback(
		(prefill?: AppointmentNewSheetPrefill) => {
			setSlotActionPopover(null);
			openWithPrefill(prefill);
		},
		[openWithPrefill],
	);

	const openScheduleExceptions = useCallback(
		(options?: ScheduleExceptionSheetOpenOptions) => {
			setSlotActionPopover(null);
			setScheduleExceptionOpenOptions(options ?? null);
			setScheduleExceptionOpen(true);
		},
		[],
	);

	const closeScheduleExceptions = useCallback(() => {
		setScheduleExceptionOpen(false);
		setScheduleExceptionOpenOptions(null);
	}, []);

	const saveScheduleExceptionDraft = useCallback(
		(draft: AppointmentScheduleExceptionFormValues | null) => {
			setScheduleExceptionDraft(draft);
		},
		[],
	);

	const value = useMemo<AppointmentOverlayContextValue>(
		() => ({
			slotActionPopover,
			openSlotActionPopover,
			closeSlotActionPopover,
			selectedAppointmentId,
			openAppointmentDetail,
			closeAppointmentDetail,
			openCreateBooking,
			scheduleExceptionOpen,
			scheduleExceptionOpenOptions,
			scheduleExceptionDraft,
			openScheduleExceptions,
			closeScheduleExceptions,
			saveScheduleExceptionDraft,
		}),
		[
			closeAppointmentDetail,
			closeScheduleExceptions,
			closeSlotActionPopover,
			openAppointmentDetail,
			openCreateBooking,
			openScheduleExceptions,
			openSlotActionPopover,
			saveScheduleExceptionDraft,
			scheduleExceptionDraft,
			scheduleExceptionOpen,
			scheduleExceptionOpenOptions,
			selectedAppointmentId,
			slotActionPopover,
		],
	);

	return (
		<AppointmentOverlayContext.Provider value={value}>
			{children}
		</AppointmentOverlayContext.Provider>
	);
}

export function useAppointmentOverlayContext() {
	const ctx = useContext(AppointmentOverlayContext);
	if (!ctx) {
		throw new Error(
			"useAppointmentOverlayContext must be used inside AppointmentOverlayProvider",
		);
	}
	return ctx;
}
