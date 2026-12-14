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
import type { AppointmentRecallTab } from "#/client/features/appointments/models/appointment/appointment-recall.model";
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
	openAppointmentDetailFromRecall: (appointmentId: number) => void;
	closeAppointmentDetail: () => void;
	openCreateBooking: (prefill?: AppointmentNewSheetPrefill) => void;
	openCreateBookingFromRecall: (prefill: AppointmentNewSheetPrefill) => void;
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
	recallSheetOpen: boolean;
	recallActiveTab: AppointmentRecallTab;
	setRecallActiveTab: (tab: AppointmentRecallTab) => void;
	openRecallSheet: (initialTab?: AppointmentRecallTab) => void;
	closeRecallSheet: () => void;
}

const AppointmentOverlayContext =
	createContext<AppointmentOverlayContextValue | null>(null);

export function AppointmentOverlayProvider({
	children,
}: {
	children: ReactNode;
}) {
	const { selectedMode } = useAppointmentsHeaderContext();
	const { open: newSheetOpen, openWithPrefill } =
		useAppointmentNewSheetContext();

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
	const [recallSheetOpen, setRecallSheetOpen] = useState(false);
	const [recallActiveTab, setRecallActiveTab] =
		useState<AppointmentRecallTab>("FOLLOW_UPS");

	const previousModeRef = useRef(selectedMode);
	const previousNewSheetOpenRef = useRef(newSheetOpen);
	const returnToRecallAfterBookingRef = useRef(false);
	const returnToRecallAfterDetailRef = useRef(false);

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
			setRecallSheetOpen(false);
			returnToRecallAfterBookingRef.current = false;
			returnToRecallAfterDetailRef.current = false;
		}
	}, [selectedMode]);

	useEffect(() => {
		const previousNewSheetOpen = previousNewSheetOpenRef.current;
		previousNewSheetOpenRef.current = newSheetOpen;
		if (
			previousNewSheetOpen &&
			!newSheetOpen &&
			returnToRecallAfterBookingRef.current
		) {
			returnToRecallAfterBookingRef.current = false;
			if (selectedMode === "appointment") {
				setRecallSheetOpen(true);
			}
		}
	}, [newSheetOpen, selectedMode]);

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
			setRecallSheetOpen(false);
			returnToRecallAfterDetailRef.current = false;
			setAppointmentDetailOpenOptions(options ?? null);
			setSelectedAppointmentId(appointmentId);
		},
		[],
	);

	const openAppointmentDetailFromRecall = useCallback(
		(appointmentId: number) => {
			setSlotActionPopover(null);
			setRecallSheetOpen(false);
			returnToRecallAfterDetailRef.current = true;
			setAppointmentDetailOpenOptions(null);
			setSelectedAppointmentId(appointmentId);
		},
		[],
	);

	const closeAppointmentDetail = useCallback(() => {
		setSelectedAppointmentId(null);
		setAppointmentDetailOpenOptions(null);
		if (returnToRecallAfterDetailRef.current) {
			returnToRecallAfterDetailRef.current = false;
			setRecallSheetOpen(true);
		}
	}, []);

	const openCreateBooking = useCallback(
		(prefill?: AppointmentNewSheetPrefill) => {
			setSlotActionPopover(null);
			setRecallSheetOpen(false);
			returnToRecallAfterBookingRef.current = false;
			openWithPrefill(prefill);
		},
		[openWithPrefill],
	);

	const openCreateBookingFromRecall = useCallback(
		(prefill: AppointmentNewSheetPrefill) => {
			setSlotActionPopover(null);
			setRecallSheetOpen(false);
			returnToRecallAfterBookingRef.current = true;
			openWithPrefill(prefill);
		},
		[openWithPrefill],
	);

	const openScheduleExceptions = useCallback(
		(options?: ScheduleExceptionSheetOpenOptions) => {
			setSlotActionPopover(null);
			setRecallSheetOpen(false);
			returnToRecallAfterBookingRef.current = false;
			returnToRecallAfterDetailRef.current = false;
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
		setRecallSheetOpen(false);
		returnToRecallAfterBookingRef.current = false;
		returnToRecallAfterDetailRef.current = false;
		setImpactedSheetOpen(true);
	}, []);

	const closeImpactedSheet = useCallback(() => {
		setImpactedSheetOpen(false);
	}, []);

	const openRecallSheet = useCallback((initialTab?: AppointmentRecallTab) => {
		setSlotActionPopover(null);
		setScheduleExceptionOpen(false);
		setImpactedSheetOpen(false);
		returnToRecallAfterBookingRef.current = false;
		returnToRecallAfterDetailRef.current = false;
		if (initialTab) {
			setRecallActiveTab(initialTab);
		}
		setRecallSheetOpen(true);
	}, []);

	const closeRecallSheet = useCallback(() => {
		setRecallSheetOpen(false);
	}, []);

	const value = useMemo<AppointmentOverlayContextValue>(
		() => ({
			slotActionPopover,
			openSlotActionPopover,
			closeSlotActionPopover,
			selectedAppointmentId,
			appointmentDetailOpenOptions,
			openAppointmentDetail,
			openAppointmentDetailFromRecall,
			closeAppointmentDetail,
			openCreateBooking,
			openCreateBookingFromRecall,
			scheduleExceptionOpen,
			scheduleExceptionOpenOptions,
			scheduleExceptionDraft,
			openScheduleExceptions,
			closeScheduleExceptions,
			saveScheduleExceptionDraft,
			impactedSheetOpen,
			openImpactedSheet,
			closeImpactedSheet,
			recallSheetOpen,
			recallActiveTab,
			setRecallActiveTab,
			openRecallSheet,
			closeRecallSheet,
		}),
		[
			appointmentDetailOpenOptions,
			closeAppointmentDetail,
			closeImpactedSheet,
			closeRecallSheet,
			closeScheduleExceptions,
			closeSlotActionPopover,
			impactedSheetOpen,
			openAppointmentDetail,
			openAppointmentDetailFromRecall,
			openCreateBooking,
			openCreateBookingFromRecall,
			openImpactedSheet,
			openRecallSheet,
			openScheduleExceptions,
			openSlotActionPopover,
			recallActiveTab,
			recallSheetOpen,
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
