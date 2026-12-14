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
import type { QueueLaneId } from "#/client/features/appointments/models/queue/queue-board.model";
import { useAppointmentsHeaderContext } from "../appointments-header.context";

export interface AssignVetTargetState {
	readonly queueEntryId: number;
	readonly autoMoveToInService: boolean;
}

interface QueueOverlayContextValue {
	todaySheetOpen: boolean;
	setTodaySheetOpen: (open: boolean) => void;
	openTodaySheet: () => void;
	closeTodaySheet: () => void;
	walkInSheetOpen: boolean;
	setWalkInSheetOpen: (open: boolean) => void;
	openWalkInSheet: () => void;
	closeWalkInSheet: () => void;
	selectedQueueId: number | null;
	openQueueDetail: (queueEntryId: number) => void;
	closeQueueDetail: () => void;
	assignVetTarget: AssignVetTargetState | null;
	openAssignVetDialog: (
		queueEntryId: number,
		options?: { autoMoveToInService?: boolean },
	) => void;
	closeAssignVetDialog: () => void;
	cancelTargetQueueId: number | null;
	openCancelQueueDialog: (queueEntryId: number) => void;
	closeCancelQueueDialog: () => void;
	noShowTargetAppointmentId: number | null;
	openNoShowDialog: (appointmentId: number) => void;
	closeNoShowDialog: () => void;
	activeMobileLane: QueueLaneId;
	setActiveMobileLane: (laneId: QueueLaneId) => void;
	registerKanbanLaneRef: (
		laneId: QueueLaneId,
		element: HTMLDivElement | null,
	) => void;
	scrollToKanbanLane: (laneId: QueueLaneId) => void;
}

const QueueOverlayContext = createContext<QueueOverlayContextValue | null>(
	null,
);

export function QueueOverlayProvider({ children }: { children: ReactNode }) {
	const { selectedMode } = useAppointmentsHeaderContext();

	const [todaySheetOpen, setTodaySheetOpen] = useState(false);
	const [walkInSheetOpen, setWalkInSheetOpen] = useState(false);
	const [selectedQueueId, setSelectedQueueId] = useState<number | null>(null);
	const [assignVetTarget, setAssignVetTarget] =
		useState<AssignVetTargetState | null>(null);
	const [cancelTargetQueueId, setCancelTargetQueueId] = useState<number | null>(
		null,
	);
	const [noShowTargetAppointmentId, setNoShowTargetAppointmentId] = useState<
		number | null
	>(null);
	const [activeMobileLane, setActiveMobileLane] =
		useState<QueueLaneId>("WAITING");
	const kanbanLaneRefs = useRef<
		Partial<Record<QueueLaneId, HTMLDivElement | null>>
	>({});
	const previousModeRef = useRef(selectedMode);

	useEffect(() => {
		const previousMode = previousModeRef.current;
		previousModeRef.current = selectedMode;
		if (previousMode === "queue" && selectedMode !== "queue") {
			setTodaySheetOpen(false);
			setWalkInSheetOpen(false);
			setSelectedQueueId(null);
			setAssignVetTarget(null);
			setCancelTargetQueueId(null);
			setNoShowTargetAppointmentId(null);
			setActiveMobileLane("WAITING");
		}
	}, [selectedMode]);

	const openTodaySheet = useCallback(() => setTodaySheetOpen(true), []);
	const closeTodaySheet = useCallback(() => setTodaySheetOpen(false), []);

	const openWalkInSheet = useCallback(() => setWalkInSheetOpen(true), []);
	const closeWalkInSheet = useCallback(() => setWalkInSheetOpen(false), []);

	const openQueueDetail = useCallback((queueEntryId: number) => {
		setSelectedQueueId(queueEntryId);
	}, []);
	const closeQueueDetail = useCallback(() => {
		setSelectedQueueId(null);
	}, []);

	const registerKanbanLaneRef = useCallback(
		(laneId: QueueLaneId, element: HTMLDivElement | null) => {
			kanbanLaneRefs.current[laneId] = element;
		},
		[],
	);

	const scrollToKanbanLane = useCallback((laneId: QueueLaneId) => {
		const target = kanbanLaneRefs.current[laneId];
		target?.scrollIntoView({
			behavior: "smooth",
			block: "nearest",
			inline: "center",
		});
	}, []);

	const openAssignVetDialog = useCallback(
		(queueEntryId: number, options?: { autoMoveToInService?: boolean }) => {
			setAssignVetTarget({
				queueEntryId,
				autoMoveToInService: options?.autoMoveToInService ?? false,
			});
		},
		[],
	);
	const closeAssignVetDialog = useCallback(() => {
		setAssignVetTarget(null);
	}, []);

	const openCancelQueueDialog = useCallback((queueEntryId: number) => {
		setCancelTargetQueueId(queueEntryId);
	}, []);
	const closeCancelQueueDialog = useCallback(() => {
		setCancelTargetQueueId(null);
	}, []);

	const openNoShowDialog = useCallback((appointmentId: number) => {
		setNoShowTargetAppointmentId(appointmentId);
	}, []);
	const closeNoShowDialog = useCallback(() => {
		setNoShowTargetAppointmentId(null);
	}, []);

	const value = useMemo<QueueOverlayContextValue>(
		() => ({
			todaySheetOpen,
			setTodaySheetOpen,
			openTodaySheet,
			closeTodaySheet,
			walkInSheetOpen,
			setWalkInSheetOpen,
			openWalkInSheet,
			closeWalkInSheet,
			selectedQueueId,
			openQueueDetail,
			closeQueueDetail,
			assignVetTarget,
			openAssignVetDialog,
			closeAssignVetDialog,
			cancelTargetQueueId,
			openCancelQueueDialog,
			closeCancelQueueDialog,
			noShowTargetAppointmentId,
			openNoShowDialog,
			closeNoShowDialog,
			activeMobileLane,
			setActiveMobileLane,
			registerKanbanLaneRef,
			scrollToKanbanLane,
		}),
		[
			activeMobileLane,
			assignVetTarget,
			cancelTargetQueueId,
			closeAssignVetDialog,
			closeCancelQueueDialog,
			closeNoShowDialog,
			closeQueueDetail,
			closeTodaySheet,
			closeWalkInSheet,
			noShowTargetAppointmentId,
			openAssignVetDialog,
			openCancelQueueDialog,
			openNoShowDialog,
			openQueueDetail,
			openTodaySheet,
			openWalkInSheet,
			registerKanbanLaneRef,
			scrollToKanbanLane,
			selectedQueueId,
			todaySheetOpen,
			walkInSheetOpen,
		],
	);

	return (
		<QueueOverlayContext.Provider value={value}>
			{children}
		</QueueOverlayContext.Provider>
	);
}

export function useQueueOverlayContext() {
	const ctx = useContext(QueueOverlayContext);
	if (!ctx) {
		throw new Error(
			"useQueueOverlayContext must be used inside QueueOverlayProvider",
		);
	}
	return ctx;
}
