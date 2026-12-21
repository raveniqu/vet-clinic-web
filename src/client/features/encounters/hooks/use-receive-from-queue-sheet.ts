import { useStore } from "@tanstack/react-form";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getEmployeeRosterQuery } from "#/client/caches/employees/queries/get-employee-roster.query";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { useAppForm } from "#/client/shared/components/app-form";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	formatPetSexLabel,
	formatReproductiveStatusLabel,
	formatTemperamentGuidance,
	formatTemperamentLabel,
	getPetTemperamentMeta,
} from "#/client/shared/helpers/pet-display.helper";
import { resolveDefaultEncounterTypeFromQueue } from "#/shared/helpers/encounter-queue-type.helper";
import type { QueuePriorityLevelDto } from "#/shared/schemas/queues/queue-enums.schema";
import type { QueueEntryDto } from "#/shared/schemas/queues/queue-responses.schema";
import { useEncountersOverlayContext } from "../contexts/encounters-overlay.context";
import {
	formatEncounterClockLabel,
	formatEncounterElapsedLabel,
} from "../helpers/encounter-time.helper";
import {
	INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES,
	receiveFromQueueFormSchema,
} from "../models/encounters-forms.model";
import {
	ENCOUNTER_TYPE_LABEL_MAP,
	ENCOUNTER_TYPE_ORDER,
} from "../models/encounters-table.model";
import { useEncounterActions } from "./use-encounters";

const PRIORITY_SORT_ORDER: Record<QueuePriorityLevelDto, number> = {
	EMERGENCY: 0,
	URGENT: 1,
	NORMAL: 2,
};

export const RECEIVE_FROM_QUEUE_FORM_ID = "receive-from-queue-form";

export interface ReceiveQueueItemPresentation {
	readonly queueEntryId: number;
	readonly queueNumber: string;
	readonly petName: string;
	readonly speciesBreedLabel: string;
	readonly ownerName: string;
	readonly formattedOwnerPhone: string;
	readonly visitReasonLabel: string;
	readonly arrivedClockLabel: string;
	readonly waitDurationLabel: string;
	readonly priorityLevel: QueuePriorityLevelDto;
	readonly entryType: QueueEntryDto["entryType"];
	readonly hasSafetyRisk: boolean;
	readonly safetyBadgeLabel: string | null;
	readonly entry: QueueEntryDto;
}

export interface ReceiveBookedServiceItem {
	readonly id: number;
	readonly name: string;
	readonly durationMinutes: number;
}

export interface ReceiveSelectedQueueContext {
	readonly queueNumber: string;
	readonly petName: string;
	readonly speciesBreedLabel: string;
	readonly sexReproLabel: string;
	readonly ageLabel: string;
	readonly weightLabel: string | null;
	readonly ownerName: string;
	readonly formattedOwnerPhone: string;
	readonly entryType: QueueEntryDto["entryType"];
	readonly bookedServices: readonly ReceiveBookedServiceItem[];
	readonly arrivedClockLabel: string;
	readonly waitDurationLabel: string;
	readonly safetyAlert: {
		readonly shouldRender: boolean;
		readonly tone: "destructive" | "warning";
		readonly temperamentCautionLabel: string | null;
		readonly criticalAlerts: readonly string[];
		readonly allergies: readonly string[];
		readonly chronicConditions: readonly string[];
		readonly needsAllergyAssessmentNotice: boolean;
		readonly isPendingProfileCompletion: boolean;
	};
}

function buildQueueSafetySummary(entry: QueueEntryDto) {
	const isPendingProfileCompletion =
		entry.registrationCompleteness === "EMERGENCY_MINIMAL";
	const temperamentMeta = getPetTemperamentMeta(
		entry.petDemographics.temperament,
	);
	const temperamentCautionLabel = temperamentMeta.requiresCaution
		? `${formatTemperamentLabel(entry.petDemographics.temperament)} — ${formatTemperamentGuidance(entry.petDemographics.temperament)}`
		: null;
	const {
		allergies,
		chronicConditions,
		criticalAlerts,
		allergyAssessmentStatus,
	} = entry.clinicalSafety;
	const needsAllergyAssessmentNotice = allergyAssessmentStatus === "UNASSESSED";

	const shouldRender =
		isPendingProfileCompletion ||
		temperamentCautionLabel !== null ||
		allergies.length > 0 ||
		chronicConditions.length > 0 ||
		criticalAlerts.length > 0 ||
		needsAllergyAssessmentNotice;

	const tone: "destructive" | "warning" =
		criticalAlerts.length > 0 ||
		allergies.length > 0 ||
		temperamentMeta.tone === "negative"
			? "destructive"
			: "warning";

	return {
		shouldRender,
		tone,
		temperamentCautionLabel,
		criticalAlerts,
		allergies,
		chronicConditions,
		needsAllergyAssessmentNotice,
		isPendingProfileCompletion,
	};
}

export function useReceiveFromQueueSheet() {
	const navigate = useNavigate();
	const { receiveFromQueueOpen, setReceiveFromQueueOpen } =
		useEncountersOverlayContext();
	const { receiveEncounterFromQueue, isReceivingFromQueue } =
		useEncounterActions();

	const [submitError, setSubmitError] = useState<string | null>(null);
	const [nowMs, setNowMs] = useState(() => Date.now());

	useEffect(() => {
		if (!receiveFromQueueOpen) return;
		setNowMs(Date.now());
		const timer = window.setInterval(() => {
			setNowMs(Date.now());
		}, 60_000);
		return () => {
			window.clearInterval(timer);
		};
	}, [receiveFromQueueOpen]);

	const queueQuery = useQuery({
		...getQueueBoardQuery(),
		enabled: receiveFromQueueOpen,
	});
	const rosterQuery = useQuery({
		...getEmployeeRosterQuery(),
		enabled: receiveFromQueueOpen,
	});

	const waitingQueues = useMemo<readonly QueueEntryDto[]>(() => {
		const entries = queueQuery.data?.queueEntries ?? [];
		return entries
			.filter((entry) => entry.queueStatus === "WAITING")
			.sort((a, b) => {
				const prioDiff =
					PRIORITY_SORT_ORDER[a.priorityLevel] -
					PRIORITY_SORT_ORDER[b.priorityLevel];
				if (prioDiff !== 0) return prioDiff;
				return a.sequenceNumber - b.sequenceNumber;
			});
	}, [queueQuery.data?.queueEntries]);

	const waitingQueueItems = useMemo<readonly ReceiveQueueItemPresentation[]>(
		() =>
			waitingQueues.map((entry) => {
				const safety = buildQueueSafetySummary(entry);
				const hasAllergyOrCritical =
					safety.allergies.length > 0 || safety.criticalAlerts.length > 0;
				const safetyBadgeLabel = hasAllergyOrCritical
					? "มีประวัติเสี่ยง/แพ้"
					: safety.temperamentCautionLabel !== null
						? formatTemperamentLabel(entry.petDemographics.temperament)
						: null;

				return {
					queueEntryId: entry.queueEntryId,
					queueNumber: entry.queueNumber,
					petName: entry.petName,
					speciesBreedLabel: `${entry.speciesName} · ${entry.breedName}`,
					ownerName: entry.ownerName,
					formattedOwnerPhone:
						formatPhoneNumber(entry.ownerPhone) || "ไม่ระบุเบอร์",
					visitReasonLabel: entry.visitReason?.trim() || "ยังไม่ระบุอาการเบื้องต้น",
					arrivedClockLabel: formatEncounterClockLabel(entry.arrivedAt),
					waitDurationLabel: formatEncounterElapsedLabel({
						startedAt: entry.arrivedAt,
						closedAt: null,
						encounterStatus: "IN_PROGRESS",
						nowMs,
					}).replace("เปิดมาแล้ว", "รอแล้ว"),
					priorityLevel: entry.priorityLevel,
					entryType: entry.entryType,
					hasSafetyRisk: safety.tone === "destructive",
					safetyBadgeLabel,
					entry,
				};
			}),
		[nowMs, waitingQueues],
	);

	const vetOptions = useMemo<readonly AppFormSelectOption[]>(() => {
		const activeRosterVets = (rosterQuery.data?.employees ?? [])
			.filter(
				(emp) =>
					(emp.role === "CLINIC_OWNER" || emp.role === "VETERINARIAN") &&
					emp.status === "ACTIVE",
			)
			.map((emp) => ({ value: String(emp.employeeId), label: emp.fullName }));

		if (activeRosterVets.length > 0) {
			return activeRosterVets;
		}

		return (queueQuery.data?.vets ?? []).map((vet) => ({
			value: String(vet.employeeId),
			label: vet.fullName,
		}));
	}, [queueQuery.data?.vets, rosterQuery.data?.employees]);

	const soleVetOptionValue =
		vetOptions.length === 1 && vetOptions[0] ? vetOptions[0].value : null;

	const encounterTypeOptions = useMemo<readonly AppFormSelectOption[]>(
		() =>
			ENCOUNTER_TYPE_ORDER.map((type) => ({
				value: type,
				label: ENCOUNTER_TYPE_LABEL_MAP[type],
			})),
		[],
	);

	const actionRef = useRef({
		receiveEncounterFromQueue,
		setReceiveFromQueueOpen,
		navigate,
	});
	actionRef.current = {
		receiveEncounterFromQueue,
		setReceiveFromQueueOpen,
		navigate,
	};

	const form = useAppForm({
		defaultValues: INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES,
		validators: {
			onSubmit: receiveFromQueueFormSchema,
		},
		onSubmit: async ({ value }) => {
			setSubmitError(null);
			try {
				const result = await actionRef.current.receiveEncounterFromQueue({
					queueEntryId: Number(value.queueEntryId),
					veterinarianId: Number(value.veterinarianId),
					encounterType: value.encounterType,
					chiefComplaint: value.chiefComplaint.trim() || null,
				});
				actionRef.current.setReceiveFromQueueOpen(false);
				void actionRef.current.navigate({
					to: "/encounters/$encounterId",
					params: { encounterId: String(result.encounter.encounterId) },
				});
			} catch (error) {
				setSubmitError(
					error instanceof Error ? error.message : "ไม่สามารถรับคิวเข้าตรวจได้",
				);
			}
		},
	});

	const selectedQueueEntryIdStr = useStore(
		form.store,
		(state) => state.values.queueEntryId,
	);
	const selectedQueueEntryId =
		selectedQueueEntryIdStr.length > 0 ? Number(selectedQueueEntryIdStr) : null;

	const applyQueueSelection = useCallback(
		(entry: QueueEntryDto) => {
			form.setFieldValue("queueEntryId", String(entry.queueEntryId));
			form.setFieldValue(
				"veterinarianId",
				entry.veterinarianId
					? String(entry.veterinarianId)
					: (soleVetOptionValue ?? ""),
			);
			form.setFieldValue(
				"encounterType",
				resolveDefaultEncounterTypeFromQueue({
					priorityLevel: entry.priorityLevel,
					appointmentType: entry.appointmentSummary?.appointmentType ?? null,
				}),
			);
			form.setFieldValue("chiefComplaint", entry.visitReason ?? "");
			setSubmitError(null);
		},
		[form, soleVetOptionValue],
	);

	useEffect(() => {
		if (!receiveFromQueueOpen) {
			form.reset(INITIAL_RECEIVE_FROM_QUEUE_FORM_VALUES);
			setSubmitError(null);
			return;
		}

		if (waitingQueues.length > 0 && waitingQueues[0]) {
			const stillExists = waitingQueues.some(
				(item) => item.queueEntryId === selectedQueueEntryId,
			);
			if (!stillExists) {
				applyQueueSelection(waitingQueues[0]);
			}
		}
	}, [
		applyQueueSelection,
		form,
		receiveFromQueueOpen,
		selectedQueueEntryId,
		waitingQueues,
	]);

	const selectedQueue = useMemo(
		() =>
			waitingQueues.find(
				(entry) => entry.queueEntryId === selectedQueueEntryId,
			) ?? null,
		[selectedQueueEntryId, waitingQueues],
	);

	const selectedQueueContext =
		useMemo<ReceiveSelectedQueueContext | null>(() => {
			if (!selectedQueue) return null;

			const sexLabel = formatPetSexLabel(selectedQueue.petDemographics.sex);
			const reproLabel = formatReproductiveStatusLabel(
				selectedQueue.petDemographics.reproductiveStatus,
			);
			const weightLabel =
				selectedQueue.petDemographics.initialWeightKg !== null
					? `${selectedQueue.petDemographics.initialWeightKg} กก.`
					: null;

			const bookedServices: ReceiveBookedServiceItem[] = (
				selectedQueue.appointmentSummary?.services ?? []
			).map((srv) => ({
				id: srv.serviceCatalogId,
				name: srv.serviceNameSnapshot,
				durationMinutes: srv.durationMinutes,
			}));

			return {
				queueNumber: selectedQueue.queueNumber,
				petName: selectedQueue.petName,
				speciesBreedLabel: `${selectedQueue.speciesName} · ${selectedQueue.breedName}`,
				sexReproLabel: `${sexLabel} (${reproLabel})`,
				ageLabel: selectedQueue.petDemographics.ageLabel,
				weightLabel,
				ownerName: selectedQueue.ownerName,
				formattedOwnerPhone:
					formatPhoneNumber(selectedQueue.ownerPhone) || "ไม่ระบุเบอร์",
				entryType: selectedQueue.entryType,
				bookedServices,
				arrivedClockLabel: formatEncounterClockLabel(selectedQueue.arrivedAt),
				waitDurationLabel: formatEncounterElapsedLabel({
					startedAt: selectedQueue.arrivedAt,
					closedAt: null,
					encounterStatus: "IN_PROGRESS",
					nowMs,
				}).replace("เปิดมาแล้ว", "รอแล้ว"),
				safetyAlert: buildQueueSafetySummary(selectedQueue),
			};
		}, [nowMs, selectedQueue]);

	const goToQueueBoard = useCallback(() => {
		setReceiveFromQueueOpen(false);
		void navigate({
			to: "/appointments",
			search: { mode: "queue" },
		});
	}, [navigate, setReceiveFromQueueOpen]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (isReceivingFromQueue && !nextOpen) return;
			setReceiveFromQueueOpen(nextOpen);
		},
		[isReceivingFromQueue, setReceiveFromQueueOpen],
	);

	return {
		formId: RECEIVE_FROM_QUEUE_FORM_ID,
		form,
		open: receiveFromQueueOpen,
		onOpenChange: handleOpenChange,
		isLoading: queueQuery.isPending,
		isError: queueQuery.isError,
		waitingQueues,
		waitingQueueItems,
		selectedQueue,
		selectedQueueContext,
		selectedQueueEntryId,
		selectQueueEntry: applyQueueSelection,
		vetOptions,
		encounterTypeOptions,
		submitError,
		isSubmitting: isReceivingFromQueue,
		goToQueueBoard,
		refetch: () => void queueQuery.refetch(),
	};
}
