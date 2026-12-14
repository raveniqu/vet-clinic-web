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
import type {
	AppointmentDetailOpenOptions,
	AppointmentNewSheetPrefill,
} from "#/client/features/appointments/models/appointment/appointment.model";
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
	appointmentDetailOpenOptions: AppointmentDetailOpenOptions | null;
	openAppointmentDetail: (
		appointmentId: number,
		options?: AppointmentDetailOpenOptions,
	) => void;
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
	impactedSheetOpen: boolean;
	openImpactedSheet: () => void;
	closeImpactedSheet: () => void;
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
	const [appointmentDetailOpenOptions, setAppointmentDetailOpenOptions] =
		useState<AppointmentDetailOpenOptions | null>(null);
	const [scheduleExceptionOpen, setScheduleExceptionOpen] = useState(false);
	const [scheduleExceptionOpenOptions, setScheduleExceptionOpenOptions] =
		useState<ScheduleExceptionSheetOpenOptions | null>(null);
	const [scheduleExceptionDraft, setScheduleExceptionDraft] =
		useState<AppointmentScheduleExceptionFormValues | null>(null);
	const [impactedSheetOpen, setImpactedSheetOpen] = useState(false);
	const previousModeRef = useRef(selectedMode);

	useEffect(() => {
		const previousMode = previousModeRef.current;
		previousModeRef.current = selectedMode;
		if (previousMode === "appointment" && selectedMode !== "appointment") {
			setSlotActionPopover(null);
			setSelectedAppointmentId(null);
			setAppointmentDetailOpenOptions(null);
			setScheduleExceptionOpen(false);
			setScheduleExceptionOpenOptions(null);
			setScheduleExceptionDraft(null);
			setImpactedSheetOpen(false);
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

	const openAppointmentDetail = useCallback(
		(appointmentId: number, options?: AppointmentDetailOpenOptions) => {
			setSlotActionPopover(null);
			setAppointmentDetailOpenOptions(options ?? null);
			setSelectedAppointmentId(appointmentId);
		},
		[],
	);

	const closeAppointmentDetail = useCallback(() => {
		setSelectedAppointmentId(null);
		setAppointmentDetailOpenOptions(null);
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

	const openImpactedSheet = useCallback(() => {
		setSlotActionPopover(null);
		setScheduleExceptionOpen(false);
		setImpactedSheetOpen(true);
	}, []);

	const closeImpactedSheet = useCallback(() => {
		setImpactedSheetOpen(false);
	}, []);

	const value = useMemo<AppointmentOverlayContextValue>(
		() => ({
			slotActionPopover,
			openSlotActionPopover,
			closeSlotActionPopover,
			selectedAppointmentId,
			appointmentDetailOpenOptions,
			openAppointmentDetail,
			closeAppointmentDetail,
			openCreateBooking,
			scheduleExceptionOpen,
			scheduleExceptionOpenOptions,
			scheduleExceptionDraft,
			openScheduleExceptions,
			closeScheduleExceptions,
			saveScheduleExceptionDraft,
			impactedSheetOpen,
			openImpactedSheet,
			closeImpactedSheet,
		}),
		[
			appointmentDetailOpenOptions,
			closeAppointmentDetail,
			closeImpactedSheet,
			closeScheduleExceptions,
			closeSlotActionPopover,
			impactedSheetOpen,
			openAppointmentDetail,
			openCreateBooking,
			openImpactedSheet,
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
