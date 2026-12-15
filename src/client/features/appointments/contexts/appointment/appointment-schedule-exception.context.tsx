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
import { useAppointmentActions } from "#/client/features/appointments/hooks/appointment/use-appointments";
import type {
	AppointmentScheduleExceptionFormValues,
	ScheduleExceptionDateScope,
	ScheduleExceptionFilterIntent,
	ScheduleExceptionSheetOpenOptions,
	ScheduleExceptionSheetTab,
} from "#/client/features/appointments/models/appointment/appointment-schedule-exception.model";
import type { CreateScheduleExceptionInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { VeterinarianScheduleExceptionDto } from "#/shared/schemas/appointments/appointment-responses.schema";

export interface ScheduleExceptionCreateFormFooterState {
	readonly isBlocked: boolean;
	readonly submitLabel: string;
}

const DEFAULT_CREATE_FORM_FOOTER_STATE: ScheduleExceptionCreateFormFooterState =
	{
		isBlocked: false,
		submitLabel: "บันทึกช่วงกันเวลา",
	};

interface AppointmentScheduleExceptionContextValue {
	readonly isOpen: boolean;
	readonly activeTab: ScheduleExceptionSheetTab;
	readonly setActiveTab: (tab: ScheduleExceptionSheetTab) => void;
	readonly dateScope: ScheduleExceptionDateScope;
	readonly setDateScope: (scope: ScheduleExceptionDateScope) => void;
	readonly vetFilter: "ALL" | number;
	readonly setVetFilter: (vetId: "ALL" | number) => void;
	readonly intentFilter: ScheduleExceptionFilterIntent;
	readonly setIntentFilter: (intent: ScheduleExceptionFilterIntent) => void;
	readonly resetFilters: () => void;
	readonly highlightedExceptionId: number | null;
	readonly openOptions: ScheduleExceptionSheetOpenOptions | null;
	readonly draft: AppointmentScheduleExceptionFormValues | null;
	readonly clearDraft: () => void;
	readonly pendingCancelException: VeterinarianScheduleExceptionDto | null;
	readonly isCreatingScheduleException: boolean;
	readonly createScheduleException: (
		input: CreateScheduleExceptionInput,
	) => Promise<{
		readonly scheduleException: VeterinarianScheduleExceptionDto;
	}>;
	readonly createFormFooterState: ScheduleExceptionCreateFormFooterState;
	readonly updateCreateFormFooterState: (
		nextState: ScheduleExceptionCreateFormFooterState,
	) => void;
	readonly isCancellingException: boolean;
	readonly requestCancelException: (
		exception: VeterinarianScheduleExceptionDto,
	) => void;
	readonly dismissCancelDialog: () => void;
	readonly confirmCancelException: () => Promise<void>;
	readonly closeSheet: () => void;
	readonly openCreateTab: () => void;
	readonly openListTab: () => void;
	readonly handleCreateSuccess: (createdExceptionId: number) => void;
	readonly jumpToAppointmentDetail: (
		appointmentId: number,
		currentDraft?: AppointmentScheduleExceptionFormValues,
	) => void;
	readonly jumpToCalendarDate: (isoDate: string) => void;
}

const AppointmentScheduleExceptionContext =
	createContext<AppointmentScheduleExceptionContextValue | null>(null);

export function AppointmentScheduleExceptionProvider({
	children,
}: {
	children: ReactNode;
}) {
	const {
		scheduleExceptionOpen,
		scheduleExceptionOpenOptions,
		scheduleExceptionDraft,
		closeScheduleExceptions,
		saveScheduleExceptionDraft,
		openAppointmentDetail,
	} = useAppointmentOverlayContext();
	const { setDateAndRange } = useAppointmentsHeaderContext();
	const {
		createScheduleException,
		isCreatingScheduleException,
		cancelScheduleException,
		isCancellingScheduleException,
	} = useAppointmentActions();

	const [activeTab, setActiveTab] = useState<ScheduleExceptionSheetTab>("list");
	const [dateScope, setDateScope] = useState<ScheduleExceptionDateScope>("all");
	const [vetFilter, setVetFilter] = useState<"ALL" | number>("ALL");
	const [intentFilter, setIntentFilter] =
		useState<ScheduleExceptionFilterIntent>("ALL");
	const [highlightedExceptionId, setHighlightedExceptionId] = useState<
		number | null
	>(null);
	const [pendingCancelException, setPendingCancelException] =
		useState<VeterinarianScheduleExceptionDto | null>(null);
	const [createFormFooterState, setCreateFormFooterState] =
		useState<ScheduleExceptionCreateFormFooterState>(
			DEFAULT_CREATE_FORM_FOOTER_STATE,
		);

	const wasOpenRef = useRef(false);

	useEffect(() => {
		const isOpeningNow = scheduleExceptionOpen && !wasOpenRef.current;
		wasOpenRef.current = scheduleExceptionOpen;
		if (!isOpeningNow) return;

		const opts = scheduleExceptionOpenOptions;
		setActiveTab(opts?.tab ?? "list");
		setDateScope(opts?.initialDateScope ?? "all");
		setVetFilter("ALL");
		setIntentFilter("ALL");
		setHighlightedExceptionId(opts?.highlightExceptionId ?? null);
		setPendingCancelException(null);
		setCreateFormFooterState(DEFAULT_CREATE_FORM_FOOTER_STATE);
	}, [scheduleExceptionOpen, scheduleExceptionOpenOptions]);

	const resetFilters = useCallback(() => {
		setDateScope("all");
		setVetFilter("ALL");
		setIntentFilter("ALL");
	}, []);

	const clearDraft = useCallback(() => {
		saveScheduleExceptionDraft(null);
	}, [saveScheduleExceptionDraft]);

	const updateCreateFormFooterState = useCallback(
		(nextState: ScheduleExceptionCreateFormFooterState) => {
			setCreateFormFooterState((prev) =>
				prev.isBlocked === nextState.isBlocked &&
				prev.submitLabel === nextState.submitLabel
					? prev
					: nextState,
			);
		},
		[],
	);

	const closeSheet = useCallback(() => {
		if (isCancellingScheduleException || isCreatingScheduleException) return;
		setPendingCancelException(null);
		setHighlightedExceptionId(null);
		saveScheduleExceptionDraft(null);
		closeScheduleExceptions();
	}, [
		closeScheduleExceptions,
		isCancellingScheduleException,
		isCreatingScheduleException,
		saveScheduleExceptionDraft,
	]);

	const openCreateTab = useCallback(() => {
		setActiveTab("create");
	}, []);

	const openListTab = useCallback(() => {
		if (isCreatingScheduleException) return;
		setActiveTab("list");
	}, [isCreatingScheduleException]);

	const handleCreateSuccess = useCallback(
		(createdExceptionId: number) => {
			saveScheduleExceptionDraft(null);
			setDateScope("all");
			setVetFilter("ALL");
			setIntentFilter("ALL");
			setHighlightedExceptionId(createdExceptionId);
			setActiveTab("list");
		},
		[saveScheduleExceptionDraft],
	);

	const requestCancelException = useCallback(
		(exception: VeterinarianScheduleExceptionDto) => {
			setPendingCancelException(exception);
		},
		[],
	);

	const dismissCancelDialog = useCallback(() => {
		if (isCancellingScheduleException) return;
		setPendingCancelException(null);
	}, [isCancellingScheduleException]);

	const confirmCancelException = useCallback(async () => {
		if (!pendingCancelException || isCancellingScheduleException) return;
		try {
			await cancelScheduleException({
				scheduleExceptionId: pendingCancelException.scheduleExceptionId,
			});
			setPendingCancelException(null);
		} catch {
			// Error toast is already emitted centrally by MutationCache (`CLI-08`)
		}
	}, [
		cancelScheduleException,
		isCancellingScheduleException,
		pendingCancelException,
	]);

	const jumpToAppointmentDetail = useCallback(
		(
			appointmentId: number,
			currentDraft?: AppointmentScheduleExceptionFormValues,
		) => {
			if (currentDraft) {
				saveScheduleExceptionDraft(currentDraft);
			}
			setPendingCancelException(null);
			closeScheduleExceptions();
			openAppointmentDetail(appointmentId);
		},
		[
			closeScheduleExceptions,
			openAppointmentDetail,
			saveScheduleExceptionDraft,
		],
	);

	const jumpToCalendarDate = useCallback(
		(isoDate: string) => {
			setDateAndRange(isoDate, "day");
			setPendingCancelException(null);
			setHighlightedExceptionId(null);
			saveScheduleExceptionDraft(null);
			closeScheduleExceptions();
		},
		[closeScheduleExceptions, saveScheduleExceptionDraft, setDateAndRange],
	);

	const value = useMemo<AppointmentScheduleExceptionContextValue>(
		() => ({
			isOpen: scheduleExceptionOpen,
			activeTab,
			setActiveTab,
			dateScope,
			setDateScope,
			vetFilter,
			setVetFilter,
			intentFilter,
			setIntentFilter,
			resetFilters,
			highlightedExceptionId,
			openOptions: scheduleExceptionOpenOptions,
			draft: scheduleExceptionDraft,
			clearDraft,
			pendingCancelException,
			isCreatingScheduleException,
			createScheduleException,
			createFormFooterState,
			updateCreateFormFooterState,
			isCancellingException: isCancellingScheduleException,
			requestCancelException,
			dismissCancelDialog,
			confirmCancelException,
			closeSheet,
			openCreateTab,
			openListTab,
			handleCreateSuccess,
			jumpToAppointmentDetail,
			jumpToCalendarDate,
		}),
		[
			activeTab,
			clearDraft,
			closeSheet,
			confirmCancelException,
			createFormFooterState,
			createScheduleException,
			dateScope,
			dismissCancelDialog,
			handleCreateSuccess,
			highlightedExceptionId,
			intentFilter,
			isCancellingScheduleException,
			isCreatingScheduleException,
			jumpToAppointmentDetail,
			jumpToCalendarDate,
			openCreateTab,
			openListTab,
			pendingCancelException,
			requestCancelException,
			resetFilters,
			scheduleExceptionDraft,
			scheduleExceptionOpen,
			scheduleExceptionOpenOptions,
			updateCreateFormFooterState,
			vetFilter,
		],
	);

	return (
		<AppointmentScheduleExceptionContext.Provider value={value}>
			{children}
		</AppointmentScheduleExceptionContext.Provider>
	);
}

export function useAppointmentScheduleExceptionContext() {
	const context = useContext(AppointmentScheduleExceptionContext);
	if (!context) {
		throw new Error(
			"useAppointmentScheduleExceptionContext must be used inside AppointmentScheduleExceptionProvider",
		);
	}
	return context;
}
