import type { FormEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { useQueueBoardContext } from "#/client/features/queue/contexts/queue-board.context";
import { MOCK_QUEUE_VETS } from "#/client/features/queue/hooks/use-queue-data.mock";
import {
	formatElapsedDuration,
	formatThaiTimeLabel,
	getAppointmentTypeLabel,
	getEntryTypeLabel,
	getNextPrimaryAction,
	getPriorityLabel,
	getQueueStatusLabel,
	getSecondaryTransitions,
} from "#/client/features/queue/models/queue.helpers";
import type {
	QueuePriorityLevel,
	QueueStatus,
} from "#/client/features/queue/models/queue.model";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function useQueueDetailSheet() {
	const {
		detailQueueEntry,
		simulatedNowIso,
		closeDetailSheet,
		updateQueueEntryDetails,
		requestStatusTransition,
		requestCancelQueue,
	} = useQueueBoardContext();

	const [prevEntryId, setPrevEntryId] = useState<number | null>(null);
	const [priorityLevel, setPriorityLevel] =
		useState<QueuePriorityLevel>("NORMAL");
	const [veterinarianId, setVeterinarianId] = useState<string>("UNASSIGNED");
	const [visitReason, setVisitReason] = useState("");
	const [notes, setNotes] = useState("");
	const [reasonError, setReasonError] = useState<string | null>(null);
	const reasonTextareaRef = useRef<HTMLTextAreaElement>(null);

	const currentEntryId = detailQueueEntry?.queueEntryId ?? null;
	if (prevEntryId !== currentEntryId) {
		setPrevEntryId(currentEntryId);
		if (detailQueueEntry) {
			setPriorityLevel(detailQueueEntry.priorityLevel);
			setVeterinarianId(
				detailQueueEntry.veterinarianId === null
					? "UNASSIGNED"
					: String(detailQueueEntry.veterinarianId),
			);
			setVisitReason(detailQueueEntry.visitReason);
			setNotes(detailQueueEntry.notes ?? "");
			setReasonError(null);
		}
	}

	const vetSelectItems = useMemo(
		() => [
			{ value: "UNASSIGNED", label: "ยังไม่ระบุหมอ" },
			...MOCK_QUEUE_VETS.map((vet) => ({
				value: String(vet.veterinarianId),
				label: vet.fullName,
			})),
		],
		[],
	);

	const primaryAction = useMemo(
		() =>
			detailQueueEntry
				? getNextPrimaryAction(detailQueueEntry.queueStatus)
				: null,
		[detailQueueEntry],
	);

	const secondaryTransitions = useMemo(
		() =>
			detailQueueEntry
				? getSecondaryTransitions(detailQueueEntry.queueStatus).map(
						(status) => ({
							status,
							label: getQueueStatusLabel(status),
							isDestructive: status === "CANCELLED",
						}),
					)
				: [],
		[detailQueueEntry],
	);

	const handlePriorityChange = useCallback((values: string[]) => {
		const next = values[0];
		if (next === "NORMAL" || next === "URGENT" || next === "EMERGENCY") {
			setPriorityLevel(next);
		}
	}, []);

	const handleOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				closeDetailSheet();
			}
		},
		[closeDetailSheet],
	);

	const handleSaveDetails = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			if (!detailQueueEntry) return;
			if (visitReason.trim().length === 0) {
				setReasonError("กรุณาระบุอาการหรือเหตุผลที่มาคลินิก");
				reasonTextareaRef.current?.focus();
				return;
			}

			updateQueueEntryDetails(detailQueueEntry.queueEntryId, {
				priorityLevel,
				veterinarianId:
					veterinarianId === "UNASSIGNED" ? null : Number(veterinarianId),
				visitReason,
				notes,
			});
			closeDetailSheet();
		},
		[
			closeDetailSheet,
			detailQueueEntry,
			notes,
			priorityLevel,
			updateQueueEntryDetails,
			veterinarianId,
			visitReason,
		],
	);

	const handleTriggerTransition = useCallback(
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

	const handleOpenEncounterMock = useCallback(() => {
		if (!detailQueueEntry) return;
		toast.add({
			title: `พร้อมเปิดเวชระเบียน OPD สำหรับ ${detailQueueEntry.queueNumber}`,
			description: `${detailQueueEntry.petName} — หน้าห้องตรวจ OPD (/encounters) กำลังอยู่ระหว่างพัฒนา`,
			type: "info",
		});
	}, [detailQueueEntry]);

	const entryPresentation = useMemo(() => {
		if (!detailQueueEntry) return null;
		return {
			queueEntryId: detailQueueEntry.queueEntryId,
			queueNumber: detailQueueEntry.queueNumber,
			queueStatus: detailQueueEntry.queueStatus,
			statusLabel: getQueueStatusLabel(detailQueueEntry.queueStatus),
			priorityLevel: detailQueueEntry.priorityLevel,
			priorityLabel: getPriorityLabel(detailQueueEntry.priorityLevel),
			entryType: detailQueueEntry.entryType,
			entryTypeLabel: getEntryTypeLabel(detailQueueEntry.entryType),
			appointmentNumber: detailQueueEntry.appointmentNumber,
			appointmentTypeLabel: detailQueueEntry.appointmentType
				? getAppointmentTypeLabel(detailQueueEntry.appointmentType)
				: null,
			petId: detailQueueEntry.petId,
			petCode: detailQueueEntry.petCode,
			petName: detailQueueEntry.petName,
			speciesName: detailQueueEntry.speciesName,
			speciesGroup: detailQueueEntry.speciesGroup,
			breedName: detailQueueEntry.breedName,
			ownerName: detailQueueEntry.ownerName,
			formattedPhone: formatPhoneNumber(detailQueueEntry.ownerContact),
			arrivedAt: detailQueueEntry.arrivedAt,
			arrivedLabel: formatThaiTimeLabel(detailQueueEntry.arrivedAt),
			calledAt: detailQueueEntry.calledAt,
			calledLabel: formatThaiTimeLabel(detailQueueEntry.calledAt),
			serviceStartedAt: detailQueueEntry.serviceStartedAt,
			serviceStartedLabel: formatThaiTimeLabel(
				detailQueueEntry.serviceStartedAt,
			),
			completedAt: detailQueueEntry.completedAt,
			completedLabel: formatThaiTimeLabel(detailQueueEntry.completedAt),
			waitElapsedLabel: formatElapsedDuration(
				detailQueueEntry.arrivedAt,
				detailQueueEntry.serviceStartedAt ?? simulatedNowIso,
			),
		};
	}, [detailQueueEntry, simulatedNowIso]);

	return {
		isOpen: detailQueueEntry !== null,
		handleOpenChange,
		entry: entryPresentation,
		priorityLevel,
		handlePriorityChange,
		veterinarianId,
		setVeterinarianId,
		vetSelectItems,
		visitReason,
		setVisitReason: (val: string) => {
			setVisitReason(val);
			setReasonError(null);
		},
		reasonError,
		reasonTextareaRef,
		notes,
		setNotes,
		primaryAction,
		secondaryTransitions,
		handleSaveDetails,
		handleTriggerTransition,
		handleOpenEncounterMock,
	};
}
