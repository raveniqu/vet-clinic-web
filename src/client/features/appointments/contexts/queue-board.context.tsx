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
import { getAppointmentsWorkspaceQuery } from "#/client/caches/appointments/queries/get-appointments-workspace.query";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import type { AppointmentItemDto } from "#/shared/schemas/appointments.schema";
import type {
	QueueEntryItemDto,
	QueueStatusDto,
} from "#/shared/schemas/queues.schema";
import { sortQueueEntries } from "../models/queue.helper";
import type {
	MockQueueVet,
	QueueAppointmentContext,
	QueueEntryItem,
	QueueLaneId,
} from "../models/queue.model";

function mapQueueEntryToViewItem(
	dto: QueueEntryItemDto,
	appointmentsById: ReadonlyMap<number, AppointmentItemDto>,
): QueueEntryItem {
	const matched =
		dto.appointmentId !== null
			? (appointmentsById.get(dto.appointmentId) ?? null)
			: null;
	const appointmentDetails: QueueAppointmentContext | null = matched
		? {
				appointmentId: matched.appointmentId,
				appointmentNumber: matched.appointmentNumber,
				appointmentType: matched.appointmentType,
				scheduledStartAt: matched.scheduledStartAt,
				scheduledEndAt: matched.scheduledEndAt,
				bookingChannel: matched.bookingChannel,
				internalNotes: matched.internalNotes,
				services: matched.services,
			}
		: null;

	return {
		queueEntryId: dto.queueEntryId,
		queueDate: dto.queueDate,
		queueNumber: dto.queueNumber,
		sequenceNumber: dto.sequenceNumber,
		entryType: dto.entryType,
		appointmentId: dto.appointmentId,
		appointmentNumber: dto.appointmentNumber,
		appointmentType: dto.appointmentType,
		appointmentDetails,
		ownerId: dto.ownerId,
		ownerCode: dto.ownerCode,
		ownerName: dto.ownerName,
		ownerContact: dto.ownerPhone,
		petId: dto.petId,
		petCode: dto.petCode,
		petName: dto.petName,
		speciesName: dto.speciesName,
		speciesGroup: dto.speciesGroup,
		breedName: dto.breedName,
		petDemographics: dto.petDemographics,
		clinicalSafety: dto.clinicalSafety,
		registrationCompleteness: dto.registrationCompleteness,
		veterinarianId: dto.veterinarianId,
		priorityLevel: dto.priorityLevel,
		visitReason: dto.visitReason,
		queueStatus: dto.queueStatus,
		arrivedAt: dto.arrivedAt,
		serviceStartedAt: dto.serviceStartedAt,
		completedAt: dto.completedAt,
		notes: dto.notes,
		cancellationReason: dto.cancellationReason,
		linkedEncounter: dto.linkedEncounter,
		createdAt: dto.createdAt,
		createdByName: dto.createdByName,
		updatedAt: dto.updatedAt,
		updatedByName: dto.updatedByName,
	};
}

interface PendingAssignVetTarget {
	queueEntryId: number;
	targetStatus: QueueStatusDto;
}

interface PendingCancelTarget {
	mode: "QUEUE" | "APPOINTMENT_NO_SHOW";
	targetId: number;
	titleLabel: string;
}

export interface QueueBoardContextValue {
	vets: readonly MockQueueVet[];
	queueEntries: readonly QueueEntryItem[];
	sortedQueueEntries: readonly QueueEntryItem[];
	dragOverLaneId: QueueLaneId | null;
	setDragOverLaneId: (laneId: QueueLaneId | null) => void;
	draggedQueueId: number | null;
	setDraggedQueueId: (queueEntryId: number | null) => void;
	registerKanbanLaneRef: (
		laneId: QueueLaneId,
		element: HTMLElement | null,
	) => void;
	requestCancelQueue: (queueEntryId: number) => void;
	requestStatusTransition: (
		queueEntryId: number,
		targetStatus: QueueStatusDto,
	) => void;
	openDetailSheet: (queueEntryId: number) => void;
	openEncounterWorkspace: (queueEntryId?: number) => Promise<void>;
	isAppointmentsSheetOpen: boolean;
	setIsAppointmentsSheetOpen: (open: boolean) => void;
	isWalkInSheetOpen: boolean;
	setIsWalkInSheetOpen: (open: boolean) => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
	simulatedNowIso: string;
}

const QueueBoardContext = createContext<QueueBoardContextValue | null>(null);

export function QueueBoardProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const workspaceQueue = useQuery(getAppointmentsWorkspaceQuery());
	const transitionMutation = useTransitionQueueStatusMutation();

	const snapshot = workspaceQueue.data;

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

	const value = useMemo<QueueBoardContextValue>(
		() => ({
			vets,
			queueEntries,
			dragOverLaneId,
			setDragOverLaneId,
			draggedQueueId,
			setDraggedQueueId,
			sortedQueueEntries,
			registerKanbanLaneRef,
			requestCancelQueue,
			requestStatusTransition,
			openDetailSheet,
			openEncounterWorkspace,
			isWalkInSheetOpen,
			setIsWalkInSheetOpen,
			isAppointmentsSheetOpen,
			setIsAppointmentsSheetOpen,
			getVetDisplayName,
			simulatedNowIso,
		}),
		[
			vets,
			queueEntries,
			dragOverLaneId,
			draggedQueueId,
			sortedQueueEntries,
			registerKanbanLaneRef,
			requestStatusTransition,
			requestCancelQueue,
			openDetailSheet,
			openEncounterWorkspace,
			isWalkInSheetOpen,
			isAppointmentsSheetOpen,
			getVetDisplayName,
			simulatedNowIso,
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
