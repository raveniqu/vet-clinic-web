import type { FormEvent, ReactNode, RefObject } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { MOCK_QUEUE_VETS } from "#/client/features/queue/hooks/use-queue-data.mock";
import type {
	QueueEntryItem,
	QueuePriorityLevel,
	QueueStatus,
} from "#/client/features/queue/models/queue.model";

export type QueueDetailMode = "VIEW" | "EDIT";
export type QueueDetailDiscardAction = "EXIT_EDIT" | "CLOSE_SHEET" | null;

export interface VetWorkloadItem {
	veterinarianId: number;
	fullName: string;
	shortName: string;
	specialty: string;
	inServiceCount: number;
	waitingOrCalledCount: number;
	workloadSummary: string;
}

interface QueueDetailContextValue {
	entry: QueueEntryItem | null;
	simulatedNowIso: string;
	mode: QueueDetailMode;
	isTerminalStatus: boolean;
	vetWorkloads: readonly VetWorkloadItem[];
	priorityLevel: QueuePriorityLevel;
	setPriorityLevel: (level: QueuePriorityLevel) => void;
	veterinarianId: string;
	setVeterinarianId: (value: string) => void;
	visitReason: string;
	setVisitReason: (value: string) => void;
	notes: string;
	setNotes: (value: string) => void;
	reasonError: string | null;
	reasonTextareaRef: RefObject<HTMLTextAreaElement | null>;
	isDirty: boolean;
	pendingDiscardAction: QueueDetailDiscardAction;
	enterEditMode: () => void;
	requestExitEditMode: () => void;
	requestCloseSheet: () => void;
	confirmDiscardChanges: () => void;
	cancelDiscardDialog: () => void;
	handleSaveDetails: (event: FormEvent<HTMLFormElement>) => void;
	triggerStatusTransition: (targetStatus: QueueStatus) => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
}

const QueueDetailContext = createContext<QueueDetailContextValue | null>(null);

export function QueueDetailProvider({ children }: { children: ReactNode }) {
	const {
		detailQueueEntry,
		queueEntries,
		simulatedNowIso,
		closeDetailSheet,
		updateQueueEntryDetails,
		requestStatusTransition,
		requestCancelQueue,
		getVetDisplayName,
	} = useQueueBoardContext();

	const [prevEntryId, setPrevEntryId] = useState<number | null>(null);
	const [prevQueueStatus, setPrevQueueStatus] = useState<QueueStatus | null>(
		null,
	);
	const [mode, setMode] = useState<QueueDetailMode>("VIEW");
	const [pendingDiscardAction, setPendingDiscardAction] =
		useState<QueueDetailDiscardAction>(null);

	const [priorityLevel, setPriorityLevel] =
		useState<QueuePriorityLevel>("NORMAL");
	const [veterinarianId, setVeterinarianId] = useState<string>("UNASSIGNED");
	const [visitReason, setVisitReason] = useState("");
	const [notes, setNotes] = useState("");
	const [reasonError, setReasonError] = useState<string | null>(null);
	const reasonTextareaRef = useRef<HTMLTextAreaElement>(null);

	const syncDraftFromEntry = useCallback((target: QueueEntryItem) => {
		setPriorityLevel(target.priorityLevel);
		setVeterinarianId(
			target.veterinarianId === null
				? "UNASSIGNED"
				: String(target.veterinarianId),
		);
		setVisitReason(target.visitReason);
		setNotes(target.notes ?? "");
		setReasonError(null);
	}, []);

	const currentEntryId = detailQueueEntry?.queueEntryId ?? null;
	const currentQueueStatus = detailQueueEntry?.queueStatus ?? null;
	if (prevEntryId !== currentEntryId) {
		setPrevEntryId(currentEntryId);
		setPrevQueueStatus(currentQueueStatus);
		setMode("VIEW");
		setPendingDiscardAction(null);
		if (detailQueueEntry) {
			syncDraftFromEntry(detailQueueEntry);
		}
	} else if (prevQueueStatus !== currentQueueStatus) {
		setPrevQueueStatus(currentQueueStatus);
		if (
			currentQueueStatus === "COMPLETED" ||
			currentQueueStatus === "CANCELLED"
		) {
			setMode("VIEW");
			setPendingDiscardAction(null);
		}
	}

	const isTerminalStatus =
		detailQueueEntry?.queueStatus === "COMPLETED" ||
		detailQueueEntry?.queueStatus === "CANCELLED";

	const vetWorkloads = useMemo<readonly VetWorkloadItem[]>(() => {
		return MOCK_QUEUE_VETS.map((vet) => {
			let inServiceCount = 0;
			let waitingOrCalledCount = 0;

			for (const item of queueEntries) {
				if (item.veterinarianId !== vet.veterinarianId) continue;
				if (item.queueStatus === "IN_SERVICE") {
					inServiceCount += 1;
				} else if (
					item.queueStatus === "WAITING" ||
					item.queueStatus === "CALLED"
				) {
					waitingOrCalledCount += 1;
				}
			}

			const statusLabel =
				inServiceCount > 0 ? `กำลังตรวจ ${inServiceCount}` : "ห้องตรวจว่าง";
			const queueLabel =
				waitingOrCalledCount > 0 ? `รอ ${waitingOrCalledCount} เคส` : "ไม่มีคิวรอ";

			return {
				...vet,
				inServiceCount,
				waitingOrCalledCount,
				workloadSummary: `${statusLabel} · ${queueLabel}`,
			};
		});
	}, [queueEntries]);

	const isDirty = useMemo(() => {
		if (!detailQueueEntry || mode !== "EDIT") return false;
		const entryVetValue =
			detailQueueEntry.veterinarianId === null
				? "UNASSIGNED"
				: String(detailQueueEntry.veterinarianId);
		return (
			priorityLevel !== detailQueueEntry.priorityLevel ||
			veterinarianId !== entryVetValue ||
			visitReason.trim() !== detailQueueEntry.visitReason.trim() ||
			notes.trim() !== (detailQueueEntry.notes ?? "").trim()
		);
	}, [
		detailQueueEntry,
		mode,
		notes,
		priorityLevel,
		veterinarianId,
		visitReason,
	]);

	const enterEditMode = useCallback(() => {
		if (!detailQueueEntry || isTerminalStatus) return;
		syncDraftFromEntry(detailQueueEntry);
		setMode("EDIT");
	}, [detailQueueEntry, isTerminalStatus, syncDraftFromEntry]);

	const requestExitEditMode = useCallback(() => {
		if (isDirty) {
			setPendingDiscardAction("EXIT_EDIT");
			return;
		}
		if (detailQueueEntry) {
			syncDraftFromEntry(detailQueueEntry);
		}
		setMode("VIEW");
	}, [detailQueueEntry, isDirty, syncDraftFromEntry]);

	const requestCloseSheet = useCallback(() => {
		if (mode === "EDIT" && isDirty) {
			setPendingDiscardAction("CLOSE_SHEET");
			return;
		}
		setMode("VIEW");
		setPendingDiscardAction(null);
		closeDetailSheet();
	}, [closeDetailSheet, isDirty, mode]);

	const confirmDiscardChanges = useCallback(() => {
		const action = pendingDiscardAction;
		setPendingDiscardAction(null);
		if (detailQueueEntry) {
			syncDraftFromEntry(detailQueueEntry);
		}
		setMode("VIEW");
		if (action === "CLOSE_SHEET") {
			closeDetailSheet();
		}
	}, [
		closeDetailSheet,
		detailQueueEntry,
		pendingDiscardAction,
		syncDraftFromEntry,
	]);

	const cancelDiscardDialog = useCallback(() => {
		setPendingDiscardAction(null);
	}, []);

	const handleSaveDetails = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (!detailQueueEntry || isTerminalStatus) return;

			if (visitReason.trim().length === 0) {
				setReasonError("กรุณาระบุอาการเบื้องต้นหรือเหตุผลที่มาคลินิก");
				reasonTextareaRef.current?.focus();
				return;
			}

			const nextVetId =
				veterinarianId === "UNASSIGNED" ? null : Number(veterinarianId);
			if (detailQueueEntry.queueStatus === "IN_SERVICE" && nextVetId === null) {
				return;
			}

			updateQueueEntryDetails(detailQueueEntry.queueEntryId, {
				priorityLevel,
				veterinarianId: nextVetId,
				visitReason,
				notes,
			});
			setReasonError(null);
			setMode("VIEW");
		},
		[
			detailQueueEntry,
			isTerminalStatus,
			notes,
			priorityLevel,
			updateQueueEntryDetails,
			veterinarianId,
			visitReason,
		],
	);

	const triggerStatusTransition = useCallback(
		(targetStatus: QueueStatus) => {
			if (!detailQueueEntry) return;
			if (targetStatus === "CANCELLED") {
				requestCancelQueue(detailQueueEntry.queueEntryId);
				return;
			}
			requestStatusTransition(detailQueueEntry.queueEntryId, targetStatus);
		},
		[detailQueueEntry, requestCancelQueue, requestStatusTransition],
	);

	const value = useMemo<QueueDetailContextValue>(
		() => ({
			entry: detailQueueEntry,
			simulatedNowIso,
			mode,
			isTerminalStatus,
			vetWorkloads,
			priorityLevel,
			setPriorityLevel,
			veterinarianId,
			setVeterinarianId,
			visitReason,
			setVisitReason: (val: string) => {
				setVisitReason(val);
				setReasonError(null);
			},
			notes,
			setNotes,
			reasonError,
			reasonTextareaRef,
			isDirty,
			pendingDiscardAction,
			enterEditMode,
			requestExitEditMode,
			requestCloseSheet,
			confirmDiscardChanges,
			cancelDiscardDialog,
			handleSaveDetails,
			triggerStatusTransition,
			getVetDisplayName,
		}),
		[
			cancelDiscardDialog,
			confirmDiscardChanges,
			detailQueueEntry,
			enterEditMode,
			getVetDisplayName,
			handleSaveDetails,
			isDirty,
			isTerminalStatus,
			mode,
			notes,
			pendingDiscardAction,
			priorityLevel,
			reasonError,
			requestCloseSheet,
			requestExitEditMode,
			simulatedNowIso,
			triggerStatusTransition,
			vetWorkloads,
			veterinarianId,
			visitReason,
		],
	);

	return (
		<QueueDetailContext.Provider value={value}>
			{children}
		</QueueDetailContext.Provider>
	);
}

export function useQueueDetailContext(): QueueDetailContextValue {
	const context = useContext(QueueDetailContext);
	if (!context) {
		throw new Error(
			"useQueueDetailContext must be used inside <QueueDetailProvider>",
		);
	}
	return context;
}
