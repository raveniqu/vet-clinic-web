import { useQuery } from "@tanstack/react-query";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useTransitionQueueStatusMutation } from "#/client/caches/appointments/mutates/transition-queue-status.mutate";
import { useUpdateQueueEntryMutation } from "#/client/caches/appointments/mutates/update-queue-entry.mutate";
import { getAppointmentsWorkspaceQuery } from "#/client/caches/appointments/queries/get-appointments-workspace.query";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";
import type {
	QueuePriorityLevelDto,
	QueueStatusDto,
} from "#/shared/schemas/queues.schema";
import {
	mapQueueEntryToViewItem,
	sortQueueEntries,
} from "../../models/queue.helper";
import type {
	MockQueueVet,
	QueueEntryItem,
	QueueLaneId,
} from "../../models/queue.model";

interface PendingAssignVetTarget {
	queueEntryId: number;
	targetStatus: QueueStatusDto;
}

interface PendingCancelTarget {
	mode: "QUEUE" | "APPOINTMENT_NO_SHOW";
	targetId: number;
	titleLabel: string;
}

interface QueueEntryDetailsPatch {
	priorityLevel: QueuePriorityLevelDto;
	veterinarianId: number | null;
	visitReason: string;
	notes: string;
}

export interface QueueBoardContextValue {
	closeDetailSheet: () => void;
	draggedQueueId: number | null;
	dragOverLaneId: QueueLaneId | null;
	detailQueueEntryId: number | null;
	detailQueueEntry: QueueEntryItem | null;
	getVetDisplayName: (veterinarianId: number | null) => string;
	isAppointmentsSheetOpen: boolean;
	isWalkInSheetOpen: boolean;
	openDetailSheet: (queueEntryId: number) => void;
	openEncounterWorkspace: (queueEntryId?: number) => Promise<void>;
	queueEntries: readonly QueueEntryItem[];
	registerKanbanLaneRef: (
		laneId: QueueLaneId,
		element: HTMLElement | null,
	) => void;
	requestCancelQueue: (queueEntryId: number) => void;
	requestStatusTransition: (
		queueEntryId: number,
		targetStatus: QueueStatusDto,
	) => void;
	setDraggedQueueId: (queueEntryId: number | null) => void;
	setDragOverLaneId: (laneId: QueueLaneId | null) => void;
	setIsAppointmentsSheetOpen: (open: boolean) => void;
	setIsWalkInSheetOpen: (open: boolean) => void;
	simulatedNowIso: string;
	sortedQueueEntries: readonly QueueEntryItem[];
	updateQueueEntryDetails: (
		queueEntryId: number,
		patch: QueueEntryDetailsPatch,
	) => void;
	vets: readonly MockQueueVet[];
}

const QueueBoardContext = createContext<QueueBoardContextValue | null>(null);

export function QueueBoardProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const workspaceQueue = useQuery(getAppointmentsWorkspaceQuery());
	const transitionMutation = useTransitionQueueStatusMutation();
	const updateQueueMutation = useUpdateQueueEntryMutation();

	const snapshot = workspaceQueue.data;

	const [pendingAssignVetTarget, setPendingAssignVetTarget] =
		useState<PendingAssignVetTarget | null>(null);
	const [pendingCancelTarget, setPendingCancelTarget] =
		useState<PendingCancelTarget | null>(null);

	const [draggedQueueId, setDraggedQueueId] = useState<number | null>(null);
	const [dragOverLaneId, setDragOverLaneId] = useState<QueueLaneId | null>(
		null,
	);
	const [isAppointmentsSheetOpen, setIsAppointmentsSheetOpen] = useState(false);
	const [isWalkInSheetOpen, setIsWalkInSheetOpen] = useState(false);
	const [detailQueueEntryId, setDetailQueueEntryId] = useState<number | null>(
		null,
	);

	const vets = useMemo<readonly MockQueueVet[]>(
		() =>
			snapshot.vets.map((vet) => ({
				veterinarianId: vet.employeeId,
				fullName: vet.fullName,
				shortName: vet.shortName,
				specialty: vet.specialty,
			})),
		[snapshot.vets],
	);

	const appointmentsById = useMemo(() => {
		const map = new Map<number, AppointmentItemDto>();
		for (const apt of snapshot.appointments) {
			map.set(apt.appointmentId, apt);
		}
		return map;
	}, [snapshot.appointments]);

	const queueEntries = useMemo<readonly QueueEntryItem[]>(
		() =>
			snapshot.queueEntries.map((entry) =>
				mapQueueEntryToViewItem(entry, appointmentsById),
			),
		[appointmentsById, snapshot.queueEntries],
	);

	const sortedQueueEntries = useMemo(
		() => sortQueueEntries(queueEntries),
		[queueEntries],
	);

	const kanbanLaneRefs = useRef<
		Partial<Record<QueueLaneId, HTMLElement | null>>
	>({});

	const registerKanbanLaneRef = useCallback(
		(laneId: QueueLaneId, element: HTMLElement | null) => {
			kanbanLaneRefs.current[laneId] = element;
		},
		[],
	);

	const requestCancelQueue = useCallback(
		(queueEntryId: number) => {
			const entry = queueEntries.find(
				(item) => item.queueEntryId === queueEntryId,
			);
			if (!entry) return;
			setPendingCancelTarget({
				mode: "QUEUE",
				targetId: queueEntryId,
				titleLabel: `${entry.queueNumber} · ${entry.petName}`,
			});
		},
		[queueEntries],
	);

	const requestStatusTransition = useCallback(
		(queueEntryId: number, targetStatus: QueueStatusDto) => {
			const entry = queueEntries.find(
				(item) => item.queueEntryId === queueEntryId,
			);
			if (!entry) return;

			if (targetStatus === "CANCELLED") {
				setPendingCancelTarget({
					mode: "QUEUE",
					targetId: queueEntryId,
					titleLabel: `${entry.queueNumber} · ${entry.petName}`,
				});
				return;
			}

			if (targetStatus === "IN_SERVICE" && entry.veterinarianId === null) {
				setPendingAssignVetTarget({
					queueEntryId,
					targetStatus,
				});
				return;
			}

			if (entry.queueStatus === targetStatus) return;

			transitionMutation.mutate({
				queueEntryId,
				targetStatus,
			});
		},
		[queueEntries, transitionMutation],
	);

	const openDetailSheet = useCallback((queueEntryId: number) => {
		setDetailQueueEntryId(queueEntryId);
	}, []);

	const openEncounterWorkspace = useCallback(
		async (queueEntryId?: number) => {
			if (queueEntryId !== undefined) {
				const entry = queueEntries.find(
					(item) => item.queueEntryId === queueEntryId,
				);
				if (entry && entry.queueStatus !== "IN_SERVICE") {
					if (entry.veterinarianId === null) {
						setPendingAssignVetTarget({
							queueEntryId,
							targetStatus: "IN_SERVICE",
						});
						return;
					}
					await transitionMutation.mutateAsync({
						queueEntryId,
						targetStatus: "IN_SERVICE",
					});
				}
			}
			setDetailQueueEntryId(null);
			setIsAppointmentsSheetOpen(false);
		},
		[queueEntries, transitionMutation],
	);

	const vetLookup = useMemo(() => {
		const map = new Map<number, MockQueueVet>();
		for (const vet of vets) {
			map.set(vet.veterinarianId, vet);
		}
		return map;
	}, [vets]);

	const getVetDisplayName = useCallback(
		(veterinarianId: number | null) => {
			if (veterinarianId === null) return "ยังไม่ระบุหมอ";
			return vetLookup.get(veterinarianId)?.shortName ?? "สัตวแพทย์";
		},
		[vetLookup],
	);

	const simulatedNowIso = useMemo(
		() =>
			buildBangkokIsoDateTime(
				snapshot.referenceTodayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			),
		[snapshot.referenceTodayIso],
	);

	const updateQueueEntryDetails = useCallback(
		(queueEntryId: number, patch: QueueEntryDetailsPatch) => {
			updateQueueMutation.mutate({
				queueEntryId,
				priorityLevel: patch.priorityLevel,
				veterinarianId: patch.veterinarianId,
				visitReason: patch.visitReason.trim(),
				notes: patch.notes.trim() || null,
			});
		},
		[updateQueueMutation],
	);

	const closeDetailSheet = useCallback(() => {
		setDetailQueueEntryId(null);
	}, []);

	const detailQueueEntry = useMemo(
		() =>
			detailQueueEntryId === null
				? null
				: (queueEntries.find(
						(item) => item.queueEntryId === detailQueueEntryId,
					) ?? null),
		[detailQueueEntryId, queueEntries],
	);

	const value = useMemo<QueueBoardContextValue>(
		() => ({
			closeDetailSheet,
			detailQueueEntryId,
			detailQueueEntry,
			draggedQueueId,
			dragOverLaneId,
			getVetDisplayName,
			isAppointmentsSheetOpen,
			isWalkInSheetOpen,
			openDetailSheet,
			openEncounterWorkspace,
			pendingAssignVetTarget,
			pendingCancelTarget,
			queueEntries,
			registerKanbanLaneRef,
			requestCancelQueue,
			requestStatusTransition,
			setDraggedQueueId,
			setDragOverLaneId,
			setIsAppointmentsSheetOpen,
			setIsWalkInSheetOpen,
			simulatedNowIso,
			sortedQueueEntries,
			updateQueueEntryDetails,
			vets,
		}),
		[
			closeDetailSheet,
			detailQueueEntryId,
			detailQueueEntry,
			draggedQueueId,
			dragOverLaneId,
			getVetDisplayName,
			isAppointmentsSheetOpen,
			isWalkInSheetOpen,
			openDetailSheet,
			openEncounterWorkspace,
			pendingAssignVetTarget,
			pendingCancelTarget,
			queueEntries,
			registerKanbanLaneRef,
			requestCancelQueue,
			requestStatusTransition,
			simulatedNowIso,
			sortedQueueEntries,
			updateQueueEntryDetails,
			vets,
		],
	);

	return (
		<QueueBoardContext.Provider value={value}>
			{children}
		</QueueBoardContext.Provider>
	);
}

export function useQueueBoardContext(): QueueBoardContextValue {
	const context = useContext(QueueBoardContext);
	if (!context) {
		throw new Error(
			"useQueueBoardContext must be used inside <QueueBoardProvider />",
		);
	}
	return context;
}
