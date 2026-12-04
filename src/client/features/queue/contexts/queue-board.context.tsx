import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	MOCK_INITIAL_QUEUE_ENTRIES,
	MOCK_INITIAL_TODAY_APPOINTMENTS,
	MOCK_QUEUE_DATE_ISO,
	MOCK_QUEUE_PET_CHOICES,
	MOCK_QUEUE_VETS,
	MOCK_REFERENCE_NOW_ISO,
} from "#/client/features/queue/hooks/use-queue-data.mock";
import {
	formatQueueNumber,
	generateMockEncounterNumber,
	getQueueStatusLabel,
	getSpeciesDefaultLabel,
	sortQueueEntries,
} from "#/client/features/queue/models/queue.helpers";
import type {
	QueueClinicalSafetySummary,
	QueueEntryItem,
	QueueLaneId,
	QueueLinkedEncounter,
	QueuePriorityLevel,
	QueueQuickFilterKey,
	QueueStatus,
	QueueVetFilterValue,
	TodayAppointmentItem,
	WalkInFormInput,
} from "#/client/features/queue/models/queue.model";

import { toast } from "#/client/shared/shadcn/components/ui/toast";

const DEFAULT_STAFF_ACTOR = "พรทิพย์ (พนักงานต้อนรับ)";
const DEFAULT_UNASSESSED_SAFETY: QueueClinicalSafetySummary = {
	allergyAssessmentStatus: "UNASSESSED",
	allergies: [],
	conditionAssessmentStatus: "UNASSESSED",
	chronicConditions: [],
	criticalAlerts: [],
};

interface QueueWorkspaceState {
	queueEntries: QueueEntryItem[];
	todayAppointments: TodayAppointmentItem[];
	nextSequenceNumber: number;
	simulatedNowIso: string;
}

interface PendingAssignVetTarget {
	queueEntryId: number;
	targetStatus: QueueStatus;
}

interface PendingCancelTarget {
	mode: "QUEUE" | "APPOINTMENT_NO_SHOW";
	targetId: number;
	titleLabel: string;
}

interface QueueEntryDetailsPatch {
	priorityLevel: QueuePriorityLevel;
	veterinarianId: number | null;
	visitReason: string;
	notes: string;
}

function createInitialWorkspaceState(): QueueWorkspaceState {
	const maxSeq = MOCK_INITIAL_QUEUE_ENTRIES.reduce(
		(max, entry) => Math.max(max, entry.sequenceNumber),
		0,
	);
	return {
		queueEntries: [...MOCK_INITIAL_QUEUE_ENTRIES],
		todayAppointments: [...MOCK_INITIAL_TODAY_APPOINTMENTS],
		nextSequenceNumber: maxSeq + 1,
		simulatedNowIso: MOCK_REFERENCE_NOW_ISO,
	};
}

function advanceIsoByOneMinute(isoString: string): string {
	const parsed = new Date(isoString);
	if (Number.isNaN(parsed.getTime())) return MOCK_REFERENCE_NOW_ISO;
	const next = new Date(parsed.getTime() + 60_000);
	const pad = (n: number) => String(n).padStart(2, "0");
	const year = next.getFullYear();
	const month = pad(next.getMonth() + 1);
	const day = pad(next.getDate());
	const hours = pad(next.getHours());
	const mins = pad(next.getMinutes());
	const secs = pad(next.getSeconds());
	return `${year}-${month}-${day}T${hours}:${mins}:${secs}+07:00`;
}

function mapQueueStatusToBookingStatus(
	queueStatus: QueueStatus,
): TodayAppointmentItem["bookingStatus"] | null {
	switch (queueStatus) {
		case "WAITING":
		case "CALLED":
		case "ON_HOLD":
		case "SKIPPED":
			return "CHECKED_IN";
		case "IN_SERVICE":
			return "IN_SERVICE";
		case "COMPLETED":
			return "COMPLETED";
		case "CANCELLED":
			return "CANCELLED";
	}
}

interface QueueBoardContextValue {
	queueEntries: readonly QueueEntryItem[];
	filteredQueueEntries: readonly QueueEntryItem[];
	todayAppointments: readonly TodayAppointmentItem[];
	simulatedNowIso: string;
	searchQuery: string;
	setSearchQuery: (value: string) => void;
	vetFilter: QueueVetFilterValue;
	setVetFilter: (value: QueueVetFilterValue) => void;
	quickFilters: QueueQuickFilterKey[];
	setQuickFilters: (filters: QueueQuickFilterKey[]) => void;
	activeFilterCount: number;
	hasActiveFilters: boolean;
	showCancelledInBoard: boolean;
	clearAllFilters: () => void;
	mobileActiveLane: QueueLaneId;
	setMobileActiveLane: (laneId: QueueLaneId) => void;
	isAppointmentsSheetOpen: boolean;
	setIsAppointmentsSheetOpen: (open: boolean) => void;
	isWalkInSheetOpen: boolean;
	setIsWalkInSheetOpen: (open: boolean) => void;
	detailQueueEntryId: number | null;
	detailQueueEntry: QueueEntryItem | null;
	openDetailSheet: (queueEntryId: number) => void;
	closeDetailSheet: () => void;
	pendingAssignVetTarget: PendingAssignVetTarget | null;
	closeAssignVetDialog: () => void;
	confirmAssignVetAndMove: (veterinarianId: number) => void;
	pendingCancelTarget: PendingCancelTarget | null;
	closeCancelDialog: () => void;
	confirmCancelAction: (reason: string) => void;
	draggedQueueId: number | null;
	setDraggedQueueId: (queueEntryId: number | null) => void;
	dragOverLaneId: QueueLaneId | null;
	setDragOverLaneId: (laneId: QueueLaneId | null) => void;
	requestStatusTransition: (
		queueEntryId: number,
		targetStatus: QueueStatus,
	) => void;
	requestCancelQueue: (queueEntryId: number) => void;
	requestMarkNoShow: (appointmentId: number) => void;
	checkInAppointment: (appointmentId: number) => void;
	createWalkInQueue: (input: WalkInFormInput) => QueueEntryItem | null;
	updateQueueEntryDetails: (
		queueEntryId: number,
		patch: QueueEntryDetailsPatch,
	) => void;
	resetMockWorkspace: () => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
}

const QueueBoardContext = createContext<QueueBoardContextValue | null>(null);

export function QueueBoardProvider({ children }: { children: ReactNode }) {
	const [workspace, setWorkspace] = useState<QueueWorkspaceState>(() =>
		createInitialWorkspaceState(),
	);
	const workspaceRef = useRef<QueueWorkspaceState>(workspace);
	workspaceRef.current = workspace;

	const [searchQuery, setSearchQuery] = useState("");
	const [vetFilter, setVetFilter] = useState<QueueVetFilterValue>("ALL");
	const [quickFilters, setQuickFilters] = useState<QueueQuickFilterKey[]>([]);
	const [mobileActiveLane, setMobileActiveLane] =
		useState<QueueLaneId>("WAITING");

	const [isAppointmentsSheetOpen, setIsAppointmentsSheetOpen] = useState(false);
	const [isWalkInSheetOpen, setIsWalkInSheetOpen] = useState(false);
	const [detailQueueEntryId, setDetailQueueEntryId] = useState<number | null>(
		null,
	);
	const [pendingAssignVetTarget, setPendingAssignVetTarget] =
		useState<PendingAssignVetTarget | null>(null);
	const [pendingCancelTarget, setPendingCancelTarget] =
		useState<PendingCancelTarget | null>(null);

	const [draggedQueueId, setDraggedQueueId] = useState<number | null>(null);
	const [dragOverLaneId, setDragOverLaneId] = useState<QueueLaneId | null>(
		null,
	);

	const vetLookup = useMemo(() => {
		const map = new Map<number, (typeof MOCK_QUEUE_VETS)[number]>();
		for (const vet of MOCK_QUEUE_VETS) {
			map.set(vet.veterinarianId, vet);
		}
		return map;
	}, []);

	const getVetDisplayName = useCallback(
		(veterinarianId: number | null) => {
			if (veterinarianId === null) return "ยังไม่ระบุหมอ";
			return vetLookup.get(veterinarianId)?.shortName ?? "สัตวแพทย์";
		},
		[vetLookup],
	);

	const showUndoToast = useCallback(
		(
			title: string,
			description: string,
			snapshot: QueueWorkspaceState,
			type: "success" | "info" | "warning" = "success",
		) => {
			let hasRestored = false;
			toast.add({
				title,
				description,
				type,
				actionProps: {
					children: "เลิกทำ",
					onClick: () => {
						if (hasRestored) return;
						hasRestored = true;
						setWorkspace(snapshot);
						toast.add({
							title: "ย้อนกลับรายการแล้ว",
							description: "คืนค่าสถานะก่อนหน้าเรียบร้อย",
							type: "info",
						});
					},
				},
			});
		},
		[],
	);

	const applyStatusTransition = useCallback(
		(
			queueEntryId: number,
			targetStatus: QueueStatus,
			assignedVetId?: number,
		) => {
			const snapshot = workspaceRef.current;
			const targetEntry = snapshot.queueEntries.find(
				(item) => item.queueEntryId === queueEntryId,
			);
			if (!targetEntry) return;
			if (targetEntry.queueStatus === targetStatus && assignedVetId == null) {
				return;
			}

			const actionTime = advanceIsoByOneMinute(snapshot.simulatedNowIso);
			const nextVetId =
				assignedVetId !== undefined
					? assignedVetId
					: targetEntry.veterinarianId;

			const updatedEntries = snapshot.queueEntries.map((item) => {
				if (item.queueEntryId !== queueEntryId) return item;
				const nextServiceStartedAt =
					targetStatus === "IN_SERVICE"
						? (item.serviceStartedAt ?? actionTime)
						: targetStatus === "WAITING"
							? null
							: item.serviceStartedAt;

				let nextEncounter: QueueLinkedEncounter | null = item.linkedEncounter;
				if (targetStatus === "IN_SERVICE") {
					nextEncounter = item.linkedEncounter
						? {
								...item.linkedEncounter,
								encounterStatus: "IN_PROGRESS",
								closedAt: null,
							}
						: {
								encounterNumber: generateMockEncounterNumber(
									item.sequenceNumber,
								),
								encounterStatus: "IN_PROGRESS",
								startedAt: nextServiceStartedAt ?? actionTime,
								closedAt: null,
							};
				} else if (targetStatus === "ON_HOLD" && item.linkedEncounter) {
					nextEncounter = {
						...item.linkedEncounter,
						encounterStatus: "WAITING_RESULTS",
					};
				} else if (targetStatus === "COMPLETED" && item.linkedEncounter) {
					nextEncounter = {
						...item.linkedEncounter,
						encounterStatus: "CLOSED",
						closedAt: actionTime,
					};
				} else if (targetStatus === "WAITING") {
					nextEncounter = null;
				}

				return {
					...item,
					veterinarianId: nextVetId,
					queueStatus: targetStatus,
					calledAt:
						targetStatus === "CALLED"
							? actionTime
							: targetStatus === "WAITING"
								? null
								: (item.calledAt ??
									(targetStatus === "IN_SERVICE" ? actionTime : null)),
					serviceStartedAt: nextServiceStartedAt,
					completedAt:
						targetStatus === "COMPLETED"
							? actionTime
							: targetStatus === "IN_SERVICE"
								? null
								: item.completedAt,
					cancellationReason:
						targetStatus === "WAITING" ? null : item.cancellationReason,
					linkedEncounter: nextEncounter,
					updatedAt: actionTime,
					updatedByName: DEFAULT_STAFF_ACTOR,
				};
			});

			const nextBookingStatus = mapQueueStatusToBookingStatus(targetStatus);
			const updatedAppointments =
				targetEntry.appointmentId && nextBookingStatus
					? snapshot.todayAppointments.map((apt) =>
							apt.appointmentId === targetEntry.appointmentId
								? { ...apt, bookingStatus: nextBookingStatus }
								: apt,
						)
					: snapshot.todayAppointments;

			setWorkspace({
				...snapshot,
				queueEntries: updatedEntries,
				todayAppointments: updatedAppointments,
				simulatedNowIso: actionTime,
			});

			const statusLabel = getQueueStatusLabel(targetStatus);
			showUndoToast(
				`${targetEntry.queueNumber} · ${targetEntry.petName}`,
				`อัปเดตสถานะเป็น "${statusLabel}"`,
				snapshot,
				targetStatus === "ON_HOLD" || targetStatus === "SKIPPED"
					? "warning"
					: "success",
			);
		},
		[showUndoToast],
	);

	const requestStatusTransition = useCallback(
		(queueEntryId: number, targetStatus: QueueStatus) => {
			const entry = workspaceRef.current.queueEntries.find(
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

			applyStatusTransition(queueEntryId, targetStatus);
		},
		[applyStatusTransition],
	);

	const confirmAssignVetAndMove = useCallback(
		(veterinarianId: number) => {
			if (!pendingAssignVetTarget) return;
			const { queueEntryId, targetStatus } = pendingAssignVetTarget;
			setPendingAssignVetTarget(null);
			applyStatusTransition(queueEntryId, targetStatus, veterinarianId);
		},
		[applyStatusTransition, pendingAssignVetTarget],
	);

	const closeAssignVetDialog = useCallback(() => {
		setPendingAssignVetTarget(null);
	}, []);

	const requestCancelQueue = useCallback((queueEntryId: number) => {
		const entry = workspaceRef.current.queueEntries.find(
			(item) => item.queueEntryId === queueEntryId,
		);
		if (!entry) return;
		setPendingCancelTarget({
			mode: "QUEUE",
			targetId: queueEntryId,
			titleLabel: `${entry.queueNumber} · ${entry.petName}`,
		});
	}, []);

	const requestMarkNoShow = useCallback((appointmentId: number) => {
		const appointment = workspaceRef.current.todayAppointments.find(
			(item) => item.appointmentId === appointmentId,
		);
		if (!appointment) return;
		setPendingCancelTarget({
			mode: "APPOINTMENT_NO_SHOW",
			targetId: appointmentId,
			titleLabel: `${appointment.appointmentNumber} · ${appointment.petName}`,
		});
	}, []);

	const closeCancelDialog = useCallback(() => {
		setPendingCancelTarget(null);
	}, []);

	const confirmCancelAction = useCallback(
		(reason: string) => {
			if (!pendingCancelTarget) return;
			const snapshot = workspaceRef.current;
			const cleanReason = reason.trim();
			const actionTime = advanceIsoByOneMinute(snapshot.simulatedNowIso);

			if (pendingCancelTarget.mode === "QUEUE") {
				const targetEntry = snapshot.queueEntries.find(
					(item) => item.queueEntryId === pendingCancelTarget.targetId,
				);
				if (!targetEntry) {
					setPendingCancelTarget(null);
					return;
				}

				const updatedEntries = snapshot.queueEntries.map((item) =>
					item.queueEntryId === targetEntry.queueEntryId
						? {
								...item,
								queueStatus: "CANCELLED" as const,
								cancellationReason: cleanReason,
								updatedAt: actionTime,
								updatedByName: DEFAULT_STAFF_ACTOR,
							}
						: item,
				);
				const updatedAppointments = targetEntry.appointmentId
					? snapshot.todayAppointments.map((apt) =>
							apt.appointmentId === targetEntry.appointmentId
								? {
										...apt,
										bookingStatus: "PENDING_CONFIRMATION" as const,
										linkedQueueEntryId: null,
									}
								: apt,
						)
					: snapshot.todayAppointments;

				setWorkspace({
					...snapshot,
					queueEntries: updatedEntries,
					todayAppointments: updatedAppointments,
					simulatedNowIso: actionTime,
				});
				setPendingCancelTarget(null);
				showUndoToast(
					`ยกเลิกคิว ${targetEntry.queueNumber} · ${targetEntry.petName}`,
					cleanReason,
					snapshot,
					"warning",
				);
				return;
			}

			const targetApt = snapshot.todayAppointments.find(
				(item) => item.appointmentId === pendingCancelTarget.targetId,
			);
			if (!targetApt) {
				setPendingCancelTarget(null);
				return;
			}

			const updatedAppointments = snapshot.todayAppointments.map((apt) =>
				apt.appointmentId === targetApt.appointmentId
					? {
							...apt,
							bookingStatus: "NO_SHOW" as const,
							noShowNotes: cleanReason,
						}
					: apt,
			);
			setWorkspace({
				...snapshot,
				todayAppointments: updatedAppointments,
				simulatedNowIso: actionTime,
			});
			setPendingCancelTarget(null);
			showUndoToast(
				`บันทึกไม่มาตามนัด ${targetApt.appointmentNumber}`,
				`${targetApt.petName} — ${cleanReason}`,
				snapshot,
				"warning",
			);
		},
		[pendingCancelTarget, showUndoToast],
	);

	const checkInAppointment = useCallback(
		(appointmentId: number) => {
			const snapshot = workspaceRef.current;
			const appointment = snapshot.todayAppointments.find(
				(item) => item.appointmentId === appointmentId,
			);
			if (!appointment) return;

			const existingActiveQueue = snapshot.queueEntries.find(
				(item) =>
					item.appointmentId === appointmentId &&
					item.queueStatus !== "CANCELLED",
			);
			if (existingActiveQueue) {
				toast.add({
					title: `นัดหมายนี้ถูกเช็คอินแล้ว (${existingActiveQueue.queueNumber})`,
					description: `${appointment.petName} อยู่ในคิวตรวจวันนี้เรียบร้อยแล้ว`,
					type: "warning",
				});
				return;
			}

			const seq = snapshot.nextSequenceNumber;
			const queueNumber = formatQueueNumber(seq);
			const arrivalTime = advanceIsoByOneMinute(snapshot.simulatedNowIso);
			const newQueueId = 100 + seq;
			const matchedPet = MOCK_QUEUE_PET_CHOICES.find(
				(pet) => pet.petId === appointment.petId,
			);

			const newEntry: QueueEntryItem = {
				queueEntryId: newQueueId,
				queueDate: MOCK_QUEUE_DATE_ISO,
				queueNumber,
				sequenceNumber: seq,
				entryType: "APPOINTMENT",
				appointmentId: appointment.appointmentId,
				appointmentNumber: appointment.appointmentNumber,
				appointmentType: appointment.appointmentType,
				appointmentDetails: {
					appointmentId: appointment.appointmentId,
					appointmentNumber: appointment.appointmentNumber,
					appointmentType: appointment.appointmentType,
					scheduledStartAt: appointment.scheduledStartAt,
					scheduledEndAt: appointment.scheduledEndAt,
					bookingChannel: appointment.bookingChannel,
					internalNotes: appointment.internalNotes,
					services: appointment.services,
				},
				ownerId: appointment.ownerId,
				ownerCode: appointment.ownerCode,
				ownerName: appointment.ownerName,
				ownerContact: appointment.ownerContact,
				petId: appointment.petId,
				petCode: appointment.petCode,
				petName: appointment.petName,
				speciesName: appointment.speciesName,
				speciesGroup: appointment.speciesGroup,
				breedName: appointment.breedName,
				petDemographics: matchedPet?.demographics ?? null,
				clinicalSafety: matchedPet?.clinicalSafety ?? DEFAULT_UNASSESSED_SAFETY,
				veterinarianId: appointment.veterinarianId,
				priorityLevel: "NORMAL",
				visitReason: appointment.appointmentReason,
				queueStatus: "WAITING",
				arrivedAt: arrivalTime,
				calledAt: null,
				serviceStartedAt: null,
				completedAt: null,
				notes: appointment.internalNotes,
				cancellationReason: null,
				linkedEncounter: null,
				createdAt: arrivalTime,
				createdByName: DEFAULT_STAFF_ACTOR,
				updatedAt: arrivalTime,
				updatedByName: null,
			};

			setWorkspace({
				queueEntries: [newEntry, ...snapshot.queueEntries],
				todayAppointments: snapshot.todayAppointments.map((item) =>
					item.appointmentId === appointmentId
						? {
								...item,
								bookingStatus: "CHECKED_IN",
								linkedQueueEntryId: newQueueId,
							}
						: item,
				),
				nextSequenceNumber: seq + 1,
				simulatedNowIso: arrivalTime,
			});

			showUndoToast(
				`เช็คอินสำเร็จ · ออกบัตรคิว ${queueNumber}`,
				`${appointment.petName} (${appointment.appointmentNumber}) เข้าสู่คิวรอเรียกแล้ว`,
				snapshot,
				"success",
			);
		},
		[showUndoToast],
	);

	const createWalkInQueue = useCallback(
		(input: WalkInFormInput): QueueEntryItem | null => {
			const snapshot = workspaceRef.current;
			const seq = snapshot.nextSequenceNumber;
			const queueNumber = formatQueueNumber(seq);
			const arrivalTime = advanceIsoByOneMinute(snapshot.simulatedNowIso);
			const newQueueId = 100 + seq;

			const selectedPet =
				input.mode === "EXISTING_PET"
					? MOCK_QUEUE_PET_CHOICES.find(
							(pet) => pet.petId === input.selectedPetId,
						)
					: undefined;

			if (selectedPet) {
				const existingActiveQueue = snapshot.queueEntries.find(
					(item) =>
						item.petId === selectedPet.petId &&
						item.queueStatus !== "COMPLETED" &&
						item.queueStatus !== "CANCELLED",
				);
				if (existingActiveQueue) {
					toast.add({
						title: `${selectedPet.petName} มีคิวค้างอยู่ในระบบแล้ว (${existingActiveQueue.queueNumber})`,
						description: `สถานะปัจจุบัน: ${getQueueStatusLabel(existingActiveQueue.queueStatus)} — ไม่สามารถเปิดคิวซ้ำได้`,
						type: "warning",
					});
					return null;
				}
			}

			const newEntry: QueueEntryItem = selectedPet
				? {
						queueEntryId: newQueueId,
						queueDate: MOCK_QUEUE_DATE_ISO,
						queueNumber,
						sequenceNumber: seq,
						entryType: "WALK_IN",
						appointmentId: null,
						appointmentNumber: null,
						appointmentType: null,
						appointmentDetails: null,
						ownerId: selectedPet.ownerId,
						ownerCode: selectedPet.ownerCode,
						ownerName: selectedPet.ownerName,
						ownerContact: selectedPet.ownerContact,
						petId: selectedPet.petId,
						petCode: selectedPet.petCode,
						petName: selectedPet.petName,
						speciesName: selectedPet.speciesName,
						speciesGroup: selectedPet.speciesGroup,
						breedName: selectedPet.breedName,
						petDemographics: selectedPet.demographics,
						clinicalSafety: selectedPet.clinicalSafety,
						veterinarianId: input.veterinarianId,
						priorityLevel: input.priorityLevel,
						visitReason: input.visitReason.trim(),
						queueStatus: "WAITING",
						arrivedAt: arrivalTime,
						calledAt: null,
						serviceStartedAt: null,
						completedAt: null,
						notes: input.notes.trim() || null,
						cancellationReason: null,
						linkedEncounter: null,
						createdAt: arrivalTime,
						createdByName: DEFAULT_STAFF_ACTOR,
						updatedAt: arrivalTime,
						updatedByName: null,
					}
				: {
						queueEntryId: newQueueId,
						queueDate: MOCK_QUEUE_DATE_ISO,
						queueNumber,
						sequenceNumber: seq,
						entryType: "WALK_IN",
						appointmentId: null,
						appointmentNumber: null,
						appointmentType: null,
						appointmentDetails: null,
						ownerId: 900 + seq,
						ownerCode: null,
						ownerName: input.quickOwnerName.trim(),
						ownerContact: input.quickOwnerContact.trim() || "—",
						petId: null,
						petCode: null,
						petName: input.quickPetName.trim(),
						speciesName:
							input.quickSpeciesName.trim() ||
							getSpeciesDefaultLabel(input.quickSpeciesGroup),
						speciesGroup: input.quickSpeciesGroup,
						breedName: input.quickBreedName.trim() || "ไม่ระบุสายพันธุ์",
						petDemographics: null,
						clinicalSafety: DEFAULT_UNASSESSED_SAFETY,
						veterinarianId: input.veterinarianId,
						priorityLevel: input.priorityLevel,
						visitReason: input.visitReason.trim(),
						queueStatus: "WAITING",
						arrivedAt: arrivalTime,
						calledAt: null,
						serviceStartedAt: null,
						completedAt: null,
						notes: input.notes.trim() || null,
						cancellationReason: null,
						linkedEncounter: null,
						createdAt: arrivalTime,
						createdByName: DEFAULT_STAFF_ACTOR,
						updatedAt: arrivalTime,
						updatedByName: null,
					};

			setWorkspace({
				...snapshot,
				queueEntries: [newEntry, ...snapshot.queueEntries],
				nextSequenceNumber: seq + 1,
				simulatedNowIso: arrivalTime,
			});

			showUndoToast(
				`ออกคิว Walk-in ${queueNumber} สำเร็จ`,
				`${newEntry.petName} · ${newEntry.ownerName}`,
				snapshot,
				"success",
			);

			return newEntry;
		},
		[showUndoToast],
	);

	const updateQueueEntryDetails = useCallback(
		(queueEntryId: number, patch: QueueEntryDetailsPatch) => {
			const snapshot = workspaceRef.current;
			const target = snapshot.queueEntries.find(
				(item) => item.queueEntryId === queueEntryId,
			);
			if (!target) return;
			const actionTime = advanceIsoByOneMinute(snapshot.simulatedNowIso);

			setWorkspace({
				...snapshot,
				simulatedNowIso: actionTime,
				queueEntries: snapshot.queueEntries.map((item) =>
					item.queueEntryId === queueEntryId
						? {
								...item,
								priorityLevel: patch.priorityLevel,
								veterinarianId: patch.veterinarianId,
								visitReason: patch.visitReason.trim(),
								notes: patch.notes.trim() || null,
								updatedAt: actionTime,
								updatedByName: DEFAULT_STAFF_ACTOR,
							}
						: item,
				),
			});

			toast.add({
				title: `บันทึกข้อมูล ${target.queueNumber} แล้ว`,
				description: `อัปเดตรายละเอียดของ ${target.petName} เรียบร้อย`,
				type: "success",
			});
		},
		[],
	);

	const resetMockWorkspace = useCallback(() => {
		setWorkspace(createInitialWorkspaceState());
		setSearchQuery("");
		setVetFilter("ALL");
		setQuickFilters([]);
		setDetailQueueEntryId(null);
		setPendingAssignVetTarget(null);
		setPendingCancelTarget(null);
		toast.add({
			title: "รีเซ็ตข้อมูลจำลองแล้ว",
			description: "คืนค่าคิวและนัดหมายวันนี้กลับสู่ข้อมูลตั้งต้น",
			type: "info",
		});
	}, []);

	const openDetailSheet = useCallback((queueEntryId: number) => {
		setDetailQueueEntryId(queueEntryId);
	}, []);

	const closeDetailSheet = useCallback(() => {
		setDetailQueueEntryId(null);
	}, []);

	const clearAllFilters = useCallback(() => {
		setSearchQuery("");
		setVetFilter("ALL");
		setQuickFilters([]);
	}, []);

	const showCancelledInBoard = quickFilters.includes("SHOW_CANCELLED");

	const activeFilterCount = useMemo(() => {
		let count = quickFilters.length;
		if (searchQuery.trim().length > 0) count += 1;
		if (vetFilter !== "ALL") count += 1;
		return count;
	}, [quickFilters.length, searchQuery, vetFilter]);

	const hasActiveFilters = activeFilterCount > 0;

	const filteredQueueEntries = useMemo(() => {
		const normalizedQuery = searchQuery.trim().toLowerCase();
		const activePriorities = new Set<QueuePriorityLevel>();
		if (quickFilters.includes("EMERGENCY")) activePriorities.add("EMERGENCY");
		if (quickFilters.includes("URGENT")) activePriorities.add("URGENT");

		const activeEntryTypes = new Set<QueueEntryItem["entryType"]>();
		if (quickFilters.includes("APPOINTMENT")) {
			activeEntryTypes.add("APPOINTMENT");
		}
		if (quickFilters.includes("WALK_IN")) activeEntryTypes.add("WALK_IN");

		const filtered = workspace.queueEntries.filter((entry) => {
			if (entry.queueStatus === "CANCELLED" && !showCancelledInBoard) {
				return false;
			}

			if (vetFilter === "UNASSIGNED" && entry.veterinarianId !== null) {
				return false;
			}
			if (
				vetFilter !== "ALL" &&
				vetFilter !== "UNASSIGNED" &&
				String(entry.veterinarianId ?? "") !== vetFilter
			) {
				return false;
			}

			if (
				activePriorities.size > 0 &&
				!activePriorities.has(entry.priorityLevel)
			) {
				return false;
			}

			if (activeEntryTypes.size > 0 && !activeEntryTypes.has(entry.entryType)) {
				return false;
			}

			if (normalizedQuery.length > 0) {
				const haystack = [
					entry.queueNumber,
					entry.petName,
					entry.petCode ?? "",
					entry.ownerName,
					entry.ownerContact,
					entry.visitReason,
					entry.appointmentNumber ?? "",
				]
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(normalizedQuery)) {
					return false;
				}
			}

			return true;
		});

		return sortQueueEntries(filtered);
	}, [
		quickFilters,
		searchQuery,
		showCancelledInBoard,
		vetFilter,
		workspace.queueEntries,
	]);

	const detailQueueEntry = useMemo(
		() =>
			detailQueueEntryId === null
				? null
				: (workspace.queueEntries.find(
						(item) => item.queueEntryId === detailQueueEntryId,
					) ?? null),
		[detailQueueEntryId, workspace.queueEntries],
	);

	const value = useMemo<QueueBoardContextValue>(
		() => ({
			queueEntries: workspace.queueEntries,
			filteredQueueEntries,
			todayAppointments: workspace.todayAppointments,
			simulatedNowIso: workspace.simulatedNowIso,
			searchQuery,
			setSearchQuery,
			vetFilter,
			setVetFilter,
			quickFilters,
			setQuickFilters,
			activeFilterCount,
			hasActiveFilters,
			showCancelledInBoard,
			clearAllFilters,
			mobileActiveLane,
			setMobileActiveLane,
			isAppointmentsSheetOpen,
			setIsAppointmentsSheetOpen,
			isWalkInSheetOpen,
			setIsWalkInSheetOpen,
			detailQueueEntryId,
			detailQueueEntry,
			openDetailSheet,
			closeDetailSheet,
			pendingAssignVetTarget,
			closeAssignVetDialog,
			confirmAssignVetAndMove,
			pendingCancelTarget,
			closeCancelDialog,
			confirmCancelAction,
			draggedQueueId,
			setDraggedQueueId,
			dragOverLaneId,
			setDragOverLaneId,
			requestStatusTransition,
			requestCancelQueue,
			requestMarkNoShow,
			checkInAppointment,
			createWalkInQueue,
			updateQueueEntryDetails,
			resetMockWorkspace,
			getVetDisplayName,
		}),
		[
			workspace.queueEntries,
			workspace.todayAppointments,
			workspace.simulatedNowIso,
			filteredQueueEntries,
			searchQuery,
			vetFilter,
			quickFilters,
			activeFilterCount,
			hasActiveFilters,
			showCancelledInBoard,
			clearAllFilters,
			mobileActiveLane,
			isAppointmentsSheetOpen,
			isWalkInSheetOpen,
			detailQueueEntryId,
			detailQueueEntry,
			openDetailSheet,
			closeDetailSheet,
			pendingAssignVetTarget,
			closeAssignVetDialog,
			confirmAssignVetAndMove,
			pendingCancelTarget,
			closeCancelDialog,
			confirmCancelAction,
			draggedQueueId,
			dragOverLaneId,
			requestStatusTransition,
			requestCancelQueue,
			requestMarkNoShow,
			checkInAppointment,
			createWalkInQueue,
			updateQueueEntryDetails,
			resetMockWorkspace,
			getVetDisplayName,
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
			"useQueueBoardContext must be used inside <QueueBoardProvider>",
		);
	}
	return context;
}
