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
import { useQueueBoardData } from "#/client/features/appointments/hooks/queue/use-queues";
import type {
	QueueDetailDiscardAction,
	QueueDetailMode,
} from "#/client/features/appointments/models/queue/queue-board.model";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useQueueOverlayContext } from "./queue-overlay.context";

interface QueueDetailContextValue {
	selectedEntry: QueueEntryDto | null;
	mode: QueueDetailMode;
	isDirty: boolean;
	setIsDirty: (dirty: boolean) => void;
	pendingDiscardAction: QueueDetailDiscardAction;
	completeProfileOpen: boolean;
	setCompleteProfileOpen: (open: boolean) => void;
	enterEditMode: () => void;
	requestExitEditMode: () => void;
	requestCloseSheet: () => void;
	confirmDiscardChanges: () => void;
	cancelDiscardChanges: () => void;
	completeSaveEditMode: () => void;
}

const QueueDetailContext = createContext<QueueDetailContextValue | null>(null);

export function QueueDetailProvider({ children }: { children: ReactNode }) {
	const { selectedQueueId, closeQueueDetail } = useQueueOverlayContext();
	const { queueEntriesById } = useQueueBoardData();

	const selectedEntry = useMemo(
		() =>
			selectedQueueId !== null
				? (queueEntriesById.get(selectedQueueId) ?? null)
				: null,
		[queueEntriesById, selectedQueueId],
	);

	const [mode, setMode] = useState<QueueDetailMode>("VIEW");
	const [isDirty, setIsDirty] = useState(false);
	const [pendingDiscardAction, setPendingDiscardAction] =
		useState<QueueDetailDiscardAction>(null);
	const [completeProfileOpen, setCompleteProfileOpen] = useState(false);

	const prevSelectedQueueIdRef = useRef<number | null>(selectedQueueId);
	useEffect(() => {
		if (prevSelectedQueueIdRef.current === selectedQueueId) return;
		prevSelectedQueueIdRef.current = selectedQueueId;
		setMode("VIEW");
		setIsDirty(false);
		setPendingDiscardAction(null);
		setCompleteProfileOpen(false);
	}, [selectedQueueId]);

	const selectedEntryStatus = selectedEntry?.queueStatus ?? null;
	useEffect(() => {
		if (
			selectedEntryStatus === "COMPLETED" ||
			selectedEntryStatus === "CANCELLED"
		) {
			setMode("VIEW");
			setIsDirty(false);
			setPendingDiscardAction(null);
		}
	}, [selectedEntryStatus]);

	const enterEditMode = useCallback(() => {
		if (!selectedEntry) return;
		if (
			selectedEntry.queueStatus === "COMPLETED" ||
			selectedEntry.queueStatus === "CANCELLED"
		) {
			return;
		}
		setMode("EDIT");
		setIsDirty(false);
		setPendingDiscardAction(null);
	}, [selectedEntry]);

	const requestExitEditMode = useCallback(() => {
		if (mode === "EDIT" && isDirty) {
			setPendingDiscardAction("EXIT_EDIT");
			return;
		}
		setMode("VIEW");
		setIsDirty(false);
	}, [isDirty, mode]);

	const requestCloseSheet = useCallback(() => {
		if (mode === "EDIT" && isDirty) {
			setPendingDiscardAction("CLOSE_SHEET");
			return;
		}
		setMode("VIEW");
		setIsDirty(false);
		setPendingDiscardAction(null);
		setCompleteProfileOpen(false);
		closeQueueDetail();
	}, [closeQueueDetail, isDirty, mode]);

	const confirmDiscardChanges = useCallback(() => {
		const action = pendingDiscardAction;
		setPendingDiscardAction(null);
		setIsDirty(false);
		setMode("VIEW");
		if (action === "CLOSE_SHEET") {
			setCompleteProfileOpen(false);
			closeQueueDetail();
		}
	}, [closeQueueDetail, pendingDiscardAction]);

	const cancelDiscardChanges = useCallback(() => {
		setPendingDiscardAction(null);
	}, []);

	const completeSaveEditMode = useCallback(() => {
		setIsDirty(false);
		setPendingDiscardAction(null);
		setMode("VIEW");
	}, []);

	const value = useMemo<QueueDetailContextValue>(
		() => ({
			selectedEntry,
			mode,
			isDirty,
			setIsDirty,
			pendingDiscardAction,
			completeProfileOpen,
			setCompleteProfileOpen,
			enterEditMode,
			requestExitEditMode,
			requestCloseSheet,
			confirmDiscardChanges,
			cancelDiscardChanges,
			completeSaveEditMode,
		}),
		[
			cancelDiscardChanges,
			completeProfileOpen,
			completeSaveEditMode,
			confirmDiscardChanges,
			enterEditMode,
			isDirty,
			mode,
			pendingDiscardAction,
			requestCloseSheet,
			requestExitEditMode,
			selectedEntry,
		],
	);

	return (
		<QueueDetailContext.Provider value={value}>
			{children}
		</QueueDetailContext.Provider>
	);
}

export function useQueueDetailContext() {
	const ctx = useContext(QueueDetailContext);
	if (!ctx) {
		throw new Error(
			"useQueueDetailContext must be used inside QueueDetailProvider",
		);
	}
	return ctx;
}
