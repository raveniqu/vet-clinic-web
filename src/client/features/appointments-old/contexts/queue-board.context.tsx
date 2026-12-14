import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { useCheckInAppointmentMutation } from "#/client/caches/appointments-old/mutates/check-in-appointment.mutate";
import { useCreateWalkInQueueMutation } from "#/client/caches/appointments-old/mutates/create-walk-in-queue.mutate";
import { useMarkNoShowMutation } from "#/client/caches/appointments-old/mutates/mark-no-show.mutate";
import { useRegisterDirectoryOwnerMutation } from "#/client/caches/appointments-old/mutates/register-directory-owner.mutate";
import { useRegisterDirectoryPetMutation } from "#/client/caches/appointments-old/mutates/register-directory-pet.mutate";
import { useTransitionQueueStatusMutation } from "#/client/caches/appointments-old/mutates/transition-queue-status.mutate";
import { useUpdateQueueEntryMutation } from "#/client/caches/appointments-old/mutates/update-queue-entry.mutate";
import { getAppointmentsWorkspaceQuery } from "#/client/caches/appointments-old/queries/get-appointments-workspace.query";
import { sortQueueEntries } from "#/client/features/appointments-old/models/queue.helpers";
import type {
	MockQueueVet,
	NewQueueOwnerDraft,
	NewQueuePetDraft,
	QueueAppointmentContext,
	QueueEntryItem,
	QueueLaneId,
	QueueOwnerRecord,
	QueuePetRecord,
	QueuePriorityLevel,
	QueueStatus,
	TodayAppointmentItem,
	WalkInFormInput,
} from "#/client/features/appointments-old/models/queue.model";
import {
	buildBangkokIsoDateTime,
	getBangkokMinuteOfDay,
} from "#/client/shared/helpers/bangkok-time.helper";
import type {
	AppointmentDirectoryOwnerDto,
	AppointmentDirectoryPetDto,
	AppointmentItemDto,
	InlineNewOwnerInput,
	InlineNewPetInput,
	QueueEntryItemDto,
} from "#/shared/schemas/appointments-old.schema";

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

function mapDtoOwnerToQueueOwner(
	dto: AppointmentDirectoryOwnerDto,
): QueueOwnerRecord {
	return {
		ownerId: dto.ownerId,
		ownerCode: dto.ownerCode,
		ownerType: dto.ownerType,
		prefix: dto.prefix,
		firstName: dto.firstName,
		lastName: dto.lastName,
		displayName: dto.displayName,
		phoneNumber: dto.phoneNumber,
		taxId: dto.taxId,
		dateOfBirth: dto.dateOfBirth,
		gender: dto.gender,
		lineId: dto.lineId,
		email: dto.email,
		acquisitionChannel: dto.acquisitionChannel,
		residentialAddress: null,
		consents: {
			privacyPolicy: dto.privacyPolicyConsent,
			appointment: dto.appointmentConsent,
		},
		registrationCompleteness: dto.registrationCompleteness,
	};
}

function mapDtoPetToQueuePet(dto: AppointmentDirectoryPetDto): QueuePetRecord {
	return {
		petId: dto.petId,
		petCode: dto.petCode,
		ownerId: dto.ownerId,
		petName: dto.petName,
		speciesName: dto.speciesName,
		speciesGroup: dto.speciesGroup,
		breedName: dto.breedName,
		status: dto.status,
		demographics: dto.demographics,
		clinicalSafety: dto.clinicalSafety,
		registrationCompleteness: dto.registrationCompleteness,
	};
}

function mapDtoAppointmentToTodayItem(
	dto: AppointmentItemDto,
): TodayAppointmentItem {
	return {
		appointmentId: dto.appointmentId,
		appointmentNumber: dto.appointmentNumber,
		appointmentType: dto.appointmentType,
		scheduledStartAt: dto.scheduledStartAt,
		scheduledEndAt: dto.scheduledEndAt,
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
		veterinarianId: dto.veterinarianId,
		appointmentReason: dto.appointmentReason,
		bookingChannel: dto.bookingChannel,
		bookingStatus: dto.bookingStatus,
		confirmationStatus: dto.confirmationStatus,
		noShowNotes: dto.noShowNotes,
		internalNotes: dto.internalNotes,
		services: dto.services,
		linkedQueueEntryId: dto.linkedQueueEntryId,
	};
}

function mapDtoQueueEntryToViewItem(
	dto: QueueEntryItemDto,
	appointmentsById: ReadonlyMap<number, AppointmentItemDto>,
): QueueEntryItem {
	const matchedApt =
		dto.appointmentId !== null
			? (appointmentsById.get(dto.appointmentId) ?? null)
			: null;
	const appointmentDetails: QueueAppointmentContext | null = matchedApt
		? {
				appointmentId: matchedApt.appointmentId,
				appointmentNumber: matchedApt.appointmentNumber,
				appointmentType: matchedApt.appointmentType,
				scheduledStartAt: matchedApt.scheduledStartAt,
				scheduledEndAt: matchedApt.scheduledEndAt,
				bookingChannel: matchedApt.bookingChannel,
				internalNotes: matchedApt.internalNotes,
				services: matchedApt.services,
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

function mapNewOwnerDraftToRegisterInput(draft: NewQueueOwnerDraft) {
	return {
		ownerType: draft.ownerType,
		prefix: draft.prefix,
		firstName: draft.firstName,
		lastName: draft.lastName,
		phoneNumber: draft.phoneNumber,
		taxId: draft.taxId,
		dateOfBirth: draft.dateOfBirth,
		gender: draft.gender,
		lineId: draft.lineId,
		email: draft.email,
		acquisitionChannel: draft.acquisitionChannel,
		hasResidentialAddress: draft.residentialAddress !== null,
		hasBillingAddress: false,
		privacyPolicyConsent: draft.consents.privacyPolicy,
		appointmentConsent: draft.consents.appointment,
		registrationCompleteness: draft.registrationCompleteness,
	};
}

function mapNewPetDraftToInlineInput(
	draft: NewQueuePetDraft,
): InlineNewPetInput {
	return {
		petName: draft.petName,
		speciesGroup: draft.speciesGroup,
		speciesName: draft.speciesName,
		breedName: draft.breedName,
		sex: draft.demographics.sex,
		reproductiveStatus: draft.demographics.reproductiveStatus,
		ageLabel: draft.demographics.ageLabel,
		initialWeightKg: draft.demographics.initialWeightKg ?? null,
		temperament: draft.demographics.temperament,
		microchipNumber: draft.demographics.microchipNumber,
		initialAllergyNotes:
			draft.clinicalSafety.allergies.length > 0
				? draft.clinicalSafety.allergies.join(", ")
				: null,
		initialMedicalNotes:
			draft.clinicalSafety.chronicConditions.length > 0
				? draft.clinicalSafety.chronicConditions.join(", ")
				: null,
	};
}

function mapNewOwnerDraftToInlineInput(
	draft: NewQueueOwnerDraft,
): InlineNewOwnerInput {
	return {
		ownerType: draft.ownerType,
		prefix: draft.prefix,
		firstName: draft.firstName,
		lastName: draft.lastName,
		phoneNumber: draft.phoneNumber,
		taxId: draft.taxId,
		dateOfBirth: draft.dateOfBirth,
		gender: draft.gender,
		lineId: draft.lineId,
		email: draft.email,
		acquisitionChannel: draft.acquisitionChannel,
		hasResidentialAddress: draft.residentialAddress !== null,
		hasBillingAddress: false,
		privacyPolicyConsent: true,
		appointmentConsent: draft.consents.appointment,
	};
}

export interface QueueBoardContextValue {
	vets: readonly MockQueueVet[];
	owners: readonly QueueOwnerRecord[];
	pets: readonly QueuePetRecord[];
	queueEntries: readonly QueueEntryItem[];
	sortedQueueEntries: readonly QueueEntryItem[];
	todayAppointments: readonly TodayAppointmentItem[];
	nextSequenceNumber: number;
	simulatedNowIso: string;
	mobileActiveLane: QueueLaneId;
	setMobileActiveLane: (laneId: QueueLaneId) => void;
	registerKanbanLaneRef: (
		laneId: QueueLaneId,
		element: HTMLElement | null,
	) => void;
	scrollToKanbanLane: (laneId: QueueLaneId) => void;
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
	checkInAppointment: (
		appointmentId: number,
		options?: { openEncounterImmediately?: boolean },
	) => Promise<void>;
	openEncounterWorkspace: (queueEntryId?: number) => Promise<void>;
	registerMockOwner: (
		ownerDraft: NewQueueOwnerDraft,
	) => Promise<QueueOwnerRecord>;
	registerMockOwnerAndPet: (
		ownerDraft: NewQueueOwnerDraft,
		petDraft: NewQueuePetDraft,
	) => Promise<{ owner: QueueOwnerRecord; pet: QueuePetRecord }>;
	registerMockPetForOwner: (
		ownerId: number,
		petDraft: NewQueuePetDraft,
	) => Promise<{ owner: QueueOwnerRecord; pet: QueuePetRecord } | null>;
	createWalkInQueue: (input: WalkInFormInput) => Promise<QueueEntryItem | null>;
	updateQueueEntryDetails: (
		queueEntryId: number,
		patch: QueueEntryDetailsPatch,
	) => void;
	getVetDisplayName: (veterinarianId: number | null) => string;
}

const QueueBoardContext = createContext<QueueBoardContextValue | null>(null);

export function QueueBoardProvider({ children }: { children: ReactNode }) {
	const navigate = useNavigate();
	const workspaceQuery = useQuery(getAppointmentsWorkspaceQuery());
	const checkInMutation = useCheckInAppointmentMutation();
	const createWalkInMutation = useCreateWalkInQueueMutation();
	const transitionMutation = useTransitionQueueStatusMutation();
	const updateQueueMutation = useUpdateQueueEntryMutation();
	const markNoShowMutation = useMarkNoShowMutation();
	const registerOwnerMutation = useRegisterDirectoryOwnerMutation();
	const registerPetMutation = useRegisterDirectoryPetMutation();

	const snapshot = workspaceQuery.data;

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

	const owners = useMemo<readonly QueueOwnerRecord[]>(
		() => snapshot.owners.map(mapDtoOwnerToQueueOwner),
		[snapshot.owners],
	);

	const pets = useMemo<readonly QueuePetRecord[]>(
		() => snapshot.pets.map(mapDtoPetToQueuePet),
		[snapshot.pets],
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
				mapDtoQueueEntryToViewItem(entry, appointmentsById),
			),
		[appointmentsById, snapshot.queueEntries],
	);

	const todayAppointments = useMemo<readonly TodayAppointmentItem[]>(
		() =>
			snapshot.appointments
				.filter((apt) => apt.appointmentDate === snapshot.referenceTodayIso)
				.map(mapDtoAppointmentToTodayItem),
		[snapshot.appointments, snapshot.referenceTodayIso],
	);

	const nextSequenceNumber = useMemo(
		() =>
			snapshot.queueEntries.reduce(
				(max, entry) => Math.max(max, entry.sequenceNumber),
				0,
			) + 1,
		[snapshot.queueEntries],
	);

	const simulatedNowIso = useMemo(
		() =>
			buildBangkokIsoDateTime(
				snapshot.referenceTodayIso,
				getBangkokMinuteOfDay(new Date().toISOString()),
			),
		[snapshot.referenceTodayIso],
	);

	const [mobileActiveLane, setMobileActiveLane] =
		useState<QueueLaneId>("WAITING");
	const kanbanLaneRefs = useRef<
		Partial<Record<QueueLaneId, HTMLElement | null>>
	>({});

	const registerKanbanLaneRef = useCallback(
		(laneId: QueueLaneId, element: HTMLElement | null) => {
			kanbanLaneRefs.current[laneId] = element;
		},
		[],
	);

	const scrollToKanbanLane = useCallback((laneId: QueueLaneId) => {
		const laneElement = kanbanLaneRefs.current[laneId];
		if (!laneElement) return;
		const prefersReducedMotion =
			typeof window !== "undefined" &&
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		laneElement.scrollIntoView({
			behavior: prefersReducedMotion ? "auto" : "smooth",
			inline: "start",
			block: "nearest",
		});
	}, []);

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

	const requestStatusTransition = useCallback(
		(queueEntryId: number, targetStatus: QueueStatus) => {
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

	const confirmAssignVetAndMove = useCallback(
		(veterinarianId: number) => {
			if (!pendingAssignVetTarget) return;
			const { queueEntryId, targetStatus } = pendingAssignVetTarget;
			setPendingAssignVetTarget(null);
			transitionMutation.mutate({
				queueEntryId,
				targetStatus,
				veterinarianId,
			});
		},
		[pendingAssignVetTarget, transitionMutation],
	);

	const closeAssignVetDialog = useCallback(() => {
		setPendingAssignVetTarget(null);
	}, []);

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

	const requestMarkNoShow = useCallback(
		(appointmentId: number) => {
			const appointment = todayAppointments.find(
				(item) => item.appointmentId === appointmentId,
			);
			if (!appointment) return;
			setPendingCancelTarget({
				mode: "APPOINTMENT_NO_SHOW",
				targetId: appointmentId,
				titleLabel: `${appointment.appointmentNumber} · ${appointment.petName}`,
			});
		},
		[todayAppointments],
	);

	const closeCancelDialog = useCallback(() => {
		setPendingCancelTarget(null);
	}, []);

	const confirmCancelAction = useCallback(
		(reason: string) => {
			if (!pendingCancelTarget) return;
			const cleanReason = reason.trim();
			const target = pendingCancelTarget;
			setPendingCancelTarget(null);

			if (target.mode === "QUEUE") {
				transitionMutation.mutate({
					queueEntryId: target.targetId,
					targetStatus: "CANCELLED",
					cancellationReason: cleanReason,
				});
				return;
			}

			markNoShowMutation.mutate({
				appointmentId: target.targetId,
				noShowNotes: cleanReason || null,
			});
		},
		[markNoShowMutation, pendingCancelTarget, transitionMutation],
	);

	const checkInAppointment = useCallback(
		async (
			appointmentId: number,
			options?: { openEncounterImmediately?: boolean },
		) => {
			const openEncounterImmediately =
				options?.openEncounterImmediately ?? false;
			await checkInMutation.mutateAsync({
				appointmentId,
				priorityLevel: "NORMAL",
				notes: null,
				openEncounterImmediately,
			});
			if (openEncounterImmediately) {
				setIsAppointmentsSheetOpen(false);
				void navigate({ to: "/encounters" });
			}
		},
		[checkInMutation, navigate],
	);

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
			void navigate({ to: "/encounters" });
		},
		[navigate, queueEntries, transitionMutation],
	);

	const registerMockOwner = useCallback(
		async (ownerDraft: NewQueueOwnerDraft): Promise<QueueOwnerRecord> => {
			const result = await registerOwnerMutation.mutateAsync(
				mapNewOwnerDraftToRegisterInput(ownerDraft),
			);
			return mapDtoOwnerToQueueOwner(result.owner);
		},
		[registerOwnerMutation],
	);

	const registerMockOwnerAndPet = useCallback(
		async (
			ownerDraft: NewQueueOwnerDraft,
			petDraft: NewQueuePetDraft,
		): Promise<{ owner: QueueOwnerRecord; pet: QueuePetRecord }> => {
			const ownerRes = await registerOwnerMutation.mutateAsync(
				mapNewOwnerDraftToRegisterInput(ownerDraft),
			);
			const petRes = await registerPetMutation.mutateAsync({
				...mapNewPetDraftToInlineInput(petDraft),
				ownerId: ownerRes.owner.ownerId,
				dateOfBirth: petDraft.demographics.dateOfBirth ?? null,
				birthDateIsEstimated:
					petDraft.demographics.birthDateIsEstimated ?? false,
				color: petDraft.demographics.color ?? null,
				status: petDraft.status,
				registrationCompleteness: petDraft.registrationCompleteness,
			});
			return {
				owner: mapDtoOwnerToQueueOwner(ownerRes.owner),
				pet: mapDtoPetToQueuePet(petRes.pet),
			};
		},
		[registerOwnerMutation, registerPetMutation],
	);

	const registerMockPetForOwner = useCallback(
		async (
			ownerId: number,
			petDraft: NewQueuePetDraft,
		): Promise<{ owner: QueueOwnerRecord; pet: QueuePetRecord } | null> => {
			const matchedOwner = owners.find((item) => item.ownerId === ownerId);
			if (!matchedOwner) return null;
			const petRes = await registerPetMutation.mutateAsync({
				...mapNewPetDraftToInlineInput(petDraft),
				ownerId,
				dateOfBirth: petDraft.demographics.dateOfBirth ?? null,
				birthDateIsEstimated:
					petDraft.demographics.birthDateIsEstimated ?? false,
				color: petDraft.demographics.color ?? null,
				status: petDraft.status,
				registrationCompleteness: petDraft.registrationCompleteness,
			});
			return {
				owner: matchedOwner,
				pet: mapDtoPetToQueuePet(petRes.pet),
			};
		},
		[owners, registerPetMutation],
	);

	const createWalkInQueue = useCallback(
		async (input: WalkInFormInput): Promise<QueueEntryItem | null> => {
			try {
				const openEncounterImmediately = false;
				const result = await createWalkInMutation.mutateAsync(
					input.kind === "EXISTING_PET"
						? {
								mode: "EXISTING_PET",
								petId: input.petId,
								priorityLevel: input.priorityLevel,
								visitReason: input.visitReason,
								veterinarianId: input.veterinarianId,
								notes: input.notes.trim() || null,
								openEncounterImmediately,
							}
						: input.kind === "NEW_PET_EXISTING_OWNER"
							? {
									mode: "NEW_PET_EXISTING_OWNER",
									ownerId: input.ownerId,
									pet: mapNewPetDraftToInlineInput(input.pet),
									priorityLevel: input.priorityLevel,
									visitReason: input.visitReason,
									veterinarianId: input.veterinarianId,
									notes: input.notes.trim() || null,
									openEncounterImmediately,
								}
							: {
									mode: "NEW_OWNER_AND_PET",
									owner: mapNewOwnerDraftToInlineInput(input.owner),
									pet: mapNewPetDraftToInlineInput(input.pet),
									priorityLevel: input.priorityLevel,
									visitReason: input.visitReason,
									veterinarianId: input.veterinarianId,
									notes: input.notes.trim() || null,
									openEncounterImmediately,
								},
				);
				return mapDtoQueueEntryToViewItem(result.queueEntry, appointmentsById);
			} catch {
				return null;
			}
		},
		[appointmentsById, createWalkInMutation],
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

	const openDetailSheet = useCallback((queueEntryId: number) => {
		setDetailQueueEntryId(queueEntryId);
	}, []);

	const closeDetailSheet = useCallback(() => {
		setDetailQueueEntryId(null);
	}, []);

	const sortedQueueEntries = useMemo(
		() => sortQueueEntries(queueEntries),
		[queueEntries],
	);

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
			vets,
			owners,
			pets,
			queueEntries,
			sortedQueueEntries,
			todayAppointments,
			nextSequenceNumber,
			simulatedNowIso,
			mobileActiveLane,
			setMobileActiveLane,
			registerKanbanLaneRef,
			scrollToKanbanLane,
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
			openEncounterWorkspace,
			registerMockOwner,
			registerMockOwnerAndPet,
			registerMockPetForOwner,
			createWalkInQueue,
			updateQueueEntryDetails,
			getVetDisplayName,
		}),
		[
			vets,
			owners,
			pets,
			queueEntries,
			sortedQueueEntries,
			todayAppointments,
			nextSequenceNumber,
			simulatedNowIso,
			mobileActiveLane,
			registerKanbanLaneRef,
			scrollToKanbanLane,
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
			openEncounterWorkspace,
			registerMockOwner,
			registerMockOwnerAndPet,
			registerMockPetForOwner,
			createWalkInQueue,
			updateQueueEntryDetails,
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
