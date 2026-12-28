import {
	getAppointmentByIdFromStore,
	getAppointmentsBoardSnapshotSync,
	markAppointmentCheckedInFromQueueInStore,
	registerAppointmentsBoardSyncListener,
	syncAppointmentNoShowFromQueueInStore,
	syncAppointmentStatusFromQueueInStore,
} from "#/client/caches/appointments/mocks/appointments.mock-store";
import type { RealPatientHydrationMap } from "#/client/caches/shared/real-patient-hydration";
import { registerPatientHydrationListener } from "#/client/caches/shared/real-patient-hydration";
import { formatSpeciesDisplayLabel } from "#/client/shared/helpers/pet-display.helper";
import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	AppointmentBoardResponse,
	AppointmentItemDto,
} from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterStatusDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import type {
	PetAllergyAssessmentStatusDto,
	PetConditionAssessmentStatusDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type {
	CheckInAppointmentInput,
	CompleteEmergencyProfileInput,
	CreateEmergencyWalkInInput,
	CreateWalkInQueueInput,
	MarkAppointmentNoShowInput,
	TransitionQueueStatusInput,
	UpdateQueueEntryInput,
} from "#/shared/schemas/queues/queue-inputs.schema";
import {
	checkInAppointmentInputSchema,
	completeEmergencyProfileInputSchema,
	createEmergencyWalkInInputSchema,
	createWalkInQueueInputSchema,
	markAppointmentNoShowInputSchema,
	transitionQueueStatusInputSchema,
	updateQueueEntryInputSchema,
} from "#/shared/schemas/queues/queue-inputs.schema";
import type {
	QueueBoardResponse,
	QueueEmergencyClientRecordDto,
	QueueEntryDto,
	QueueLinkedEncounterDto,
	QueueMutationResponse,
	QueueTodayAppointmentDto,
} from "#/shared/schemas/queues/queue-responses.schema";
import { createInitialQueueBoardData } from "./queues.mock-seed";

interface QueueMockState {
	board: QueueBoardResponse;
	nextQueueEntryId: number;
	nextQueueSequence: number;
	nextEmergencyOwnerId: number;
	nextEmergencyPetId: number;
}

function getBangkokNowIso(): string {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "Asia/Bangkok",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12: false,
	}).formatToParts(new Date());
	const getPart = (type: string) =>
		parts.find((part) => part.type === type)?.value ?? "00";
	const hour = getPart("hour") === "24" ? "00" : getPart("hour");
	return `${getPart("year")}-${getPart("month")}-${getPart("day")}T${hour}:${getPart("minute")}:${getPart("second")}+07:00`;
}

function formatQueueNumber(sequenceNumber: number): string {
	return `Q-${String(sequenceNumber).padStart(3, "0")}`;
}

function formatMockEmergencyCode(prefix: "OWN" | "PET", id: number): string {
	const seq = String(id % 10000).padStart(4, "0");
	return `${prefix}-202612-EM${seq}`;
}

function reconcileTodayAppointmentsFromAppointmentBoard(
	appointmentBoard: AppointmentBoardResponse,
	currentTodayAppointments: readonly QueueTodayAppointmentDto[],
): QueueTodayAppointmentDto[] {
	const existingById = new Map(
		currentTodayAppointments.map((apt) => [apt.appointmentId, apt]),
	);
	const todayIso = appointmentBoard.referenceTodayIso;

	return appointmentBoard.appointments
		.filter((apt) => apt.appointmentDate === todayIso)
		.map((apt) => {
			const prev = existingById.get(apt.appointmentId);
			const mapped = mapAppointmentItemToQueueTodayAppointment(apt);
			if (!prev) return mapped;
			return {
				...mapped,
				petDemographics: prev.petDemographics,
				clinicalSafety: prev.clinicalSafety,
			};
		});
}

function createInitialMockState(): QueueMockState {
	const board = createInitialQueueBoardData();
	const syncedTodayAppointments =
		reconcileTodayAppointmentsFromAppointmentBoard(
			getAppointmentsBoardSnapshotSync(),
			board.todayAppointments,
		);
	const initialBoard: QueueBoardResponse = {
		...board,
		todayAppointments: syncedTodayAppointments,
	};
	const maxQueueId = initialBoard.queueEntries.reduce(
		(max, entry) => Math.max(max, entry.queueEntryId),
		0,
	);
	const maxQueueSeq = initialBoard.queueEntries.reduce(
		(max, entry) => Math.max(max, entry.sequenceNumber),
		0,
	);

	return {
		board: initialBoard,
		nextQueueEntryId: maxQueueId + 1,
		nextQueueSequence: maxQueueSeq + 1,
		nextEmergencyOwnerId: 9010,
		nextEmergencyPetId: 9110,
	};
}

const mockState: QueueMockState = createInitialMockState();

registerAppointmentsBoardSyncListener((appointmentBoard) => {
	const nextTodayAppointments = reconcileTodayAppointmentsFromAppointmentBoard(
		appointmentBoard,
		mockState.board.todayAppointments,
	);
	const appointmentById = new Map(
		appointmentBoard.appointments.map((apt) => [apt.appointmentId, apt]),
	);
	const nowIso = getBangkokNowIso();

	const nextQueueEntries = mockState.board.queueEntries.map((entry) => {
		if (!entry.appointmentSummary) return entry;
		const linkedApt = appointmentById.get(
			entry.appointmentSummary.appointmentId,
		);
		if (!linkedApt) return entry;

		const updatedSummary = {
			appointmentId: linkedApt.appointmentId,
			appointmentNumber: linkedApt.appointmentNumber,
			appointmentType: linkedApt.appointmentType,
			scheduledStartAt: linkedApt.scheduledStartAt,
			scheduledEndAt: linkedApt.scheduledEndAt,
			bookingChannel: linkedApt.bookingChannel,
			internalNotes: linkedApt.internalNotes,
			services: linkedApt.services.map((srv) => ({
				serviceCatalogId: srv.serviceCatalogId,
				serviceNameSnapshot: srv.serviceNameSnapshot,
				durationMinutes: srv.durationMinutes,
				notes: srv.notes ?? null,
			})),
		};

		if (
			linkedApt.bookingStatus === "CANCELLED" &&
			entry.queueStatus !== "COMPLETED" &&
			entry.queueStatus !== "CANCELLED"
		) {
			return {
				...entry,
				appointmentSummary: updatedSummary,
				queueStatus: "CANCELLED" as const,
				cancellationReason:
					linkedApt.cancellationReason ?? "นัดหมายถูกยกเลิกจากหน้าปฏิทิน",
				completedAt: null,
				updatedAt: nowIso,
			};
		}

		return {
			...entry,
			appointmentSummary: updatedSummary,
		};
	});

	mockState.board = {
		...mockState.board,
		todayAppointments: nextTodayAppointments,
		queueEntries: nextQueueEntries,
	};
});

type QueueBoardSyncListener = (board: QueueBoardResponse) => void;

const queueBoardSyncListeners = new Set<QueueBoardSyncListener>();

export function registerQueueBoardSyncListener(
	listener: QueueBoardSyncListener,
): () => void {
	queueBoardSyncListeners.add(listener);
	return () => {
		queueBoardSyncListeners.delete(listener);
	};
}

function notifyQueueBoardSyncListeners(): void {
	const snapshot = cloneBoardSnapshot();
	for (const listener of queueBoardSyncListeners) {
		listener(snapshot);
	}
}

let isQueuesHydrationApplied = false;

function applyHydrationToQueuesState(hydration: RealPatientHydrationMap): void {
	if (isQueuesHydrationApplied) return;
	isQueuesHydrationApplied = true;
	const nextQueueEntries = mockState.board.queueEntries.map((entry) => {
		const patient = hydration.bySourcePetId.get(entry.petId);
		if (!patient) return entry;
		return {
			...entry,
			ownerId: patient.ownerId,
			ownerCode: patient.ownerCode,
			ownerName: patient.ownerName,
			ownerPhone: patient.ownerPhone,
			ownerIsJuristic: patient.ownerIsJuristic,
			petId: patient.petId,
			petCode: patient.petCode,
			petName: patient.petName,
			speciesName: patient.speciesName,
			speciesGroup: patient.speciesGroup,
			breedName: patient.breedName,
			petStatus: patient.petStatus,
			petDemographics: {
				...entry.petDemographics,
				ageLabel: patient.petAgeLabel,
				dateOfBirth:
					patient.petDemographics.dateOfBirth ??
					entry.petDemographics.dateOfBirth,
				birthDateIsEstimated: patient.petDemographics.birthDateIsEstimated,
				reproductiveStatus: patient.petDemographics.reproductiveStatus,
				initialWeightKg:
					patient.petDemographics.initialWeightKg ??
					entry.petDemographics.initialWeightKg,
			},
		};
	});

	const appointmentIdsFromAppointmentsStore = new Set(
		getAppointmentsBoardSnapshotSync().appointments.map(
			(apt) => apt.appointmentId,
		),
	);
	const nextTodayAppointments = mockState.board.todayAppointments.map((apt) => {
		if (appointmentIdsFromAppointmentsStore.has(apt.appointmentId)) {
			return apt;
		}
		const patient = hydration.bySourcePetId.get(apt.petId);
		if (!patient) return apt;
		return {
			...apt,
			ownerId: patient.ownerId,
			ownerCode: patient.ownerCode,
			ownerName: patient.ownerName,
			ownerPhone: patient.ownerPhone,
			petId: patient.petId,
			petCode: patient.petCode,
			petName: patient.petName,
			speciesName: patient.speciesName,
			speciesGroup: patient.speciesGroup,
			breedName: patient.breedName,
			petStatus: patient.petStatus,
			petDemographics: {
				...apt.petDemographics,
				ageLabel: patient.petAgeLabel,
				dateOfBirth:
					patient.petDemographics.dateOfBirth ??
					apt.petDemographics.dateOfBirth,
				birthDateIsEstimated: patient.petDemographics.birthDateIsEstimated,
				reproductiveStatus: patient.petDemographics.reproductiveStatus,
				initialWeightKg:
					patient.petDemographics.initialWeightKg ??
					apt.petDemographics.initialWeightKg,
			},
		};
	});

	const nextEmergencyClients = mockState.board.emergencyClients.map(
		(client) => {
			const patient = hydration.bySourcePetId.get(client.petId);
			if (!patient) return client;
			return {
				...client,
				ownerId: patient.ownerId,
				ownerCode: patient.ownerCode,
				ownerName: patient.ownerName,
				ownerPhone: patient.ownerPhone,
				petId: patient.petId,
				petCode: patient.petCode,
				petName: patient.petName,
				speciesName: patient.speciesName,
				speciesGroup: patient.speciesGroup,
				breedName: patient.breedName,
				petStatus: patient.petStatus,
			};
		},
	);

	mockState.board = {
		...mockState.board,
		queueEntries: nextQueueEntries,
		todayAppointments: nextTodayAppointments,
		emergencyClients: nextEmergencyClients,
	};
	notifyQueueBoardSyncListeners();
}

registerPatientHydrationListener(applyHydrationToQueuesState);

function cloneBoardSnapshot(): QueueBoardResponse {
	return structuredClone(mockState.board);
}

export function getQueueBoardSnapshotSync(): QueueBoardResponse {
	return cloneBoardSnapshot();
}

export async function getQueueBoardSnapshot(): Promise<QueueBoardResponse> {
	return cloneBoardSnapshot();
}

function ensureNoActiveQueueForPet(petId: number): void {
	const active = mockState.board.queueEntries.find(
		(entry) =>
			entry.petId === petId &&
			entry.queueStatus !== "COMPLETED" &&
			entry.queueStatus !== "CANCELLED",
	);
	if (active) {
		throw new Error(
			`${active.petName} อยู่ในคิว ${active.queueNumber} แล้ว ไม่สามารถเปิดคิวซ้ำได้`,
		);
	}
}

export async function createWalkInQueueInStore(
	rawInput: CreateWalkInQueueInput,
): Promise<QueueMutationResponse> {
	const parsed = createWalkInQueueInputSchema.parse(rawInput);
	const { petSnapshot } = parsed;

	if (petSnapshot.petStatus !== "ACTIVE") {
		throw new Error("ไม่สามารถเปิดคิวให้สัตว์เลี้ยงที่มีสถานะเสียชีวิต สูญหาย หรือไม่ใช้งานได้");
	}
	ensureNoActiveQueueForPet(petSnapshot.petId);

	const nowIso = getBangkokNowIso();
	const todayIso = getTodayBangkokIsoDate();
	const sequenceNumber = mockState.nextQueueSequence;
	const queueEntryId = mockState.nextQueueEntryId;
	const queueNumber = formatQueueNumber(sequenceNumber);

	const createdEntry: QueueEntryDto = {
		queueEntryId,
		queueDate: todayIso,
		queueNumber,
		sequenceNumber,
		entryType: "WALK_IN",
		appointmentSummary: null,
		ownerId: petSnapshot.ownerId,
		ownerCode: petSnapshot.ownerCode,
		ownerName: petSnapshot.ownerName,
		ownerPhone: petSnapshot.ownerPhone,
		ownerIsJuristic: petSnapshot.ownerIsJuristic,
		petId: petSnapshot.petId,
		petCode: petSnapshot.petCode,
		petName: petSnapshot.petName,
		speciesName: petSnapshot.speciesName,
		speciesGroup: petSnapshot.speciesGroup,
		breedName: petSnapshot.breedName,
		petStatus: petSnapshot.petStatus,
		petDemographics: petSnapshot.petDemographics,
		clinicalSafety: petSnapshot.clinicalSafety,
		registrationCompleteness: petSnapshot.registrationCompleteness,
		veterinarianId: parsed.veterinarianId,
		priorityLevel: parsed.priorityLevel,
		visitReason: parsed.visitReason,
		queueStatus: "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: null,
		completedAt: null,
		notes: parsed.notes,
		cancellationReason: null,
		linkedEncounter: null,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	mockState.nextQueueSequence += 1;
	mockState.nextQueueEntryId += 1;
	mockState.board = {
		...mockState.board,
		queueEntries: [...mockState.board.queueEntries, createdEntry],
	};

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(createdEntry),
		board: cloneBoardSnapshot(),
	};
}

export async function createEmergencyWalkInInStore(
	rawInput: CreateEmergencyWalkInInput,
): Promise<QueueMutationResponse> {
	const parsed = createEmergencyWalkInInputSchema.parse(rawInput);
	const nowIso = getBangkokNowIso();
	const todayIso = getTodayBangkokIsoDate();

	const ownerId = parsed.ownerId ?? mockState.nextEmergencyOwnerId;
	const petId = parsed.petId ?? mockState.nextEmergencyPetId;
	ensureNoActiveQueueForPet(petId);
	if (parsed.ownerId === undefined) {
		mockState.nextEmergencyOwnerId += 1;
	}
	if (parsed.petId === undefined) {
		mockState.nextEmergencyPetId += 1;
	}

	const ownerCode = parsed.ownerCode ?? formatMockEmergencyCode("OWN", ownerId);
	const petCode = parsed.petCode ?? formatMockEmergencyCode("PET", petId);
	const speciesName =
		parsed.speciesName ?? formatSpeciesDisplayLabel(parsed.speciesGroup);

	const emergencyClient: QueueEmergencyClientRecordDto = {
		ownerId,
		ownerCode,
		ownerName: parsed.ownerName,
		ownerPhone: parsed.phoneNumber,
		petId,
		petCode,
		petName: parsed.petName,
		speciesName,
		speciesGroup: parsed.speciesGroup,
		breedName: "ไม่ระบุ",
		petStatus: "ACTIVE",
		petDemographics: {
			sex: "UNKNOWN",
			reproductiveStatus: "UNKNOWN",
			ageLabel: "ไม่ระบุอายุ",
			dateOfBirth: null,
			birthDateIsEstimated: false,
			color: null,
			initialWeightKg: null,
			temperament: "DOCILE",
			microchipNumber: null,
		},
		clinicalSafety: {
			allergyAssessmentStatus: "UNASSESSED",
			allergies: [],
			conditionAssessmentStatus: "UNASSESSED",
			chronicConditions: [],
			criticalAlerts: [],
		},
		registrationCompleteness: "EMERGENCY_MINIMAL",
	};

	const sequenceNumber = mockState.nextQueueSequence;
	const queueEntryId = mockState.nextQueueEntryId;
	const queueNumber = formatQueueNumber(sequenceNumber);

	const createdEntry: QueueEntryDto = {
		queueEntryId,
		queueDate: todayIso,
		queueNumber,
		sequenceNumber,
		entryType: "WALK_IN",
		appointmentSummary: null,
		ownerId,
		ownerCode,
		ownerName: emergencyClient.ownerName,
		ownerPhone: emergencyClient.ownerPhone,
		ownerIsJuristic: false,
		petId,
		petCode,
		petName: emergencyClient.petName,
		speciesName: emergencyClient.speciesName,
		speciesGroup: emergencyClient.speciesGroup,
		breedName: emergencyClient.breedName,
		petStatus: emergencyClient.petStatus,
		petDemographics: emergencyClient.petDemographics,
		clinicalSafety: emergencyClient.clinicalSafety,
		registrationCompleteness: "EMERGENCY_MINIMAL",
		veterinarianId: parsed.veterinarianId,
		priorityLevel: "EMERGENCY",
		visitReason: parsed.visitReason,
		queueStatus: "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: null,
		completedAt: null,
		notes: parsed.notes,
		cancellationReason: null,
		linkedEncounter: null,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	mockState.nextQueueSequence += 1;
	mockState.nextQueueEntryId += 1;
	mockState.board = {
		...mockState.board,
		emergencyClients: [...mockState.board.emergencyClients, emergencyClient],
		queueEntries: [...mockState.board.queueEntries, createdEntry],
	};

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(createdEntry),
		board: cloneBoardSnapshot(),
	};
}

export async function completeEmergencyProfileInStore(
	rawInput: CompleteEmergencyProfileInput,
): Promise<QueueMutationResponse> {
	const parsed = completeEmergencyProfileInputSchema.parse(rawInput);
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === parsed.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวที่ต้องการอัปเดตข้อมูลทะเบียน");
	}

	const nowIso = getBangkokNowIso();
	const cleanedBaseName = existing.ownerName.replace(/\s*\(ฉุกเฉิน\)\s*$/, "");
	const nextOwnerName = parsed.ownerName?.trim() || cleanedBaseName;
	const nextOwnerPhone = parsed.ownerPhone?.trim() || existing.ownerPhone;
	const nextPetName = parsed.petName?.trim() || existing.petName;
	const nextSpeciesName = parsed.speciesName?.trim() || existing.speciesName;
	const nextSpeciesGroup = parsed.speciesGroup ?? existing.speciesGroup;
	const nextBreedName = parsed.breedName?.trim() || existing.breedName;
	const nextPetDemographics =
		parsed.petDemographics ?? existing.petDemographics;
	const nextCompleteness = parsed.markComplete
		? "COMPLETE"
		: existing.registrationCompleteness;

	const updatedEntry: QueueEntryDto = {
		...existing,
		ownerName: nextOwnerName,
		ownerPhone: nextOwnerPhone,
		petName: nextPetName,
		speciesName: nextSpeciesName,
		speciesGroup: nextSpeciesGroup,
		breedName: nextBreedName,
		petDemographics: nextPetDemographics,
		registrationCompleteness: nextCompleteness,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		emergencyClients: mockState.board.emergencyClients.map((client) =>
			client.ownerId === parsed.ownerId
				? {
						...client,
						ownerName: nextOwnerName,
						ownerPhone: nextOwnerPhone,
						...(client.petId === parsed.petId
							? {
									petName: nextPetName,
									speciesName: nextSpeciesName,
									speciesGroup: nextSpeciesGroup,
									breedName: nextBreedName,
									petDemographics: nextPetDemographics,
									registrationCompleteness: parsed.markComplete
										? "COMPLETE"
										: client.registrationCompleteness,
								}
							: {}),
					}
				: client,
		),
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === parsed.queueEntryId ? updatedEntry : entry,
		),
	};

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(updatedEntry),
		board: cloneBoardSnapshot(),
	};
}

function mapAppointmentItemToQueueTodayAppointment(
	item: AppointmentItemDto,
): QueueTodayAppointmentDto {
	return {
		appointmentId: item.appointmentId,
		appointmentNumber: item.appointmentNumber,
		appointmentType: item.appointmentType,
		scheduledStartAt: item.scheduledStartAt,
		scheduledEndAt: item.scheduledEndAt,
		ownerId: item.ownerId,
		ownerCode: item.ownerCode,
		ownerName: item.ownerName,
		ownerPhone: item.ownerPhone,
		petId: item.petId,
		petCode: item.petCode,
		petName: item.petName,
		speciesName: item.speciesName,
		speciesGroup: item.speciesGroup,
		breedName: item.breedName,
		petStatus: item.petStatus,
		petDemographics: {
			sex: "UNKNOWN",
			reproductiveStatus: "UNKNOWN",
			ageLabel: item.petAgeLabel,
			dateOfBirth: null,
			birthDateIsEstimated: false,
			color: null,
			initialWeightKg: null,
			temperament: item.petTemperament,
			microchipNumber: null,
		},
		clinicalSafety: {
			allergyAssessmentStatus: "UNASSESSED",
			allergies: [],
			conditionAssessmentStatus: "UNASSESSED",
			chronicConditions: [],
			criticalAlerts: [],
		},
		veterinarianId: item.veterinarianId,
		appointmentReason: item.appointmentReason,
		bookingChannel: item.bookingChannel,
		bookingStatus: item.bookingStatus,
		confirmationStatus: item.confirmationStatus,
		noShowNotes: item.noShowNotes,
		internalNotes: item.internalNotes,
		services: item.services.map((srv) => ({
			serviceCatalogId: srv.serviceCatalogId,
			serviceNameSnapshot: srv.serviceNameSnapshot,
			durationMinutes: srv.durationMinutes,
			notes: srv.notes ?? null,
		})),
		linkedQueueEntryId: item.linkedQueueEntryId,
		linkedQueueNumber: item.linkedQueueNumber,
	};
}

export async function checkInAppointmentInStore(
	rawInput: CheckInAppointmentInput,
): Promise<QueueMutationResponse> {
	const parsed = checkInAppointmentInputSchema.parse(rawInput);
	const existingTodayAppointment = mockState.board.todayAppointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	const fallbackAppointment = existingTodayAppointment
		? null
		: getAppointmentByIdFromStore(parsed.appointmentId);
	const appointment =
		existingTodayAppointment ??
		(fallbackAppointment
			? mapAppointmentItemToQueueTodayAppointment(fallbackAppointment)
			: null);

	if (!appointment) {
		throw new Error("ไม่พบนัดหมายที่ต้องการเช็คอิน");
	}
	if (appointment.linkedQueueEntryId !== null) {
		throw new Error("นัดหมายนี้ได้เช็คอินเข้าคิวแล้ว");
	}
	if (
		appointment.bookingStatus !== "PENDING_CONFIRMATION" &&
		appointment.bookingStatus !== "CONFIRMED"
	) {
		throw new Error("ไม่สามารถเช็คอินนัดหมายในสถานะปัจจุบันได้");
	}

	ensureNoActiveQueueForPet(appointment.petId);

	const nowIso = getBangkokNowIso();
	const todayIso = getTodayBangkokIsoDate();
	const sequenceNumber = mockState.nextQueueSequence;
	const queueEntryId = mockState.nextQueueEntryId;
	const queueNumber = formatQueueNumber(sequenceNumber);

	const createdEntry: QueueEntryDto = {
		queueEntryId,
		queueDate: todayIso,
		queueNumber,
		sequenceNumber,
		entryType: "APPOINTMENT",
		appointmentSummary: {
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
		ownerPhone: appointment.ownerPhone,
		ownerIsJuristic: false,
		petId: appointment.petId,
		petCode: appointment.petCode,
		petName: appointment.petName,
		speciesName: appointment.speciesName,
		speciesGroup: appointment.speciesGroup,
		breedName: appointment.breedName,
		petStatus: appointment.petStatus,
		petDemographics: appointment.petDemographics,
		clinicalSafety: appointment.clinicalSafety,
		registrationCompleteness: "COMPLETE",
		veterinarianId:
			parsed.veterinarianId !== undefined
				? parsed.veterinarianId
				: appointment.veterinarianId,
		priorityLevel: parsed.priorityLevel,
		visitReason: appointment.appointmentReason,
		queueStatus: "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: null,
		completedAt: null,
		notes: parsed.notes ?? appointment.internalNotes,
		cancellationReason: null,
		linkedEncounter: null,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	const hasTodayEntry = mockState.board.todayAppointments.some(
		(item) => item.appointmentId === appointment.appointmentId,
	);
	const checkedInTodayAppointment: QueueTodayAppointmentDto = {
		...appointment,
		bookingStatus: "CHECKED_IN",
		confirmationStatus: "CONFIRMED",
		linkedQueueEntryId: queueEntryId,
		linkedQueueNumber: queueNumber,
	};

	mockState.nextQueueSequence += 1;
	mockState.nextQueueEntryId += 1;
	mockState.board = {
		...mockState.board,
		queueEntries: [...mockState.board.queueEntries, createdEntry],
		todayAppointments: hasTodayEntry
			? mockState.board.todayAppointments.map((item) =>
					item.appointmentId === appointment.appointmentId
						? checkedInTodayAppointment
						: item,
				)
			: [...mockState.board.todayAppointments, checkedInTodayAppointment],
	};

	markAppointmentCheckedInFromQueueInStore({
		appointmentId: appointment.appointmentId,
		queueEntryId,
		queueNumber,
		veterinarianId: createdEntry.veterinarianId,
	});

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(createdEntry),
		board: cloneBoardSnapshot(),
	};
}

export async function markAppointmentNoShowInStore(
	rawInput: MarkAppointmentNoShowInput,
): Promise<{
	appointment: QueueTodayAppointmentDto;
	board: QueueBoardResponse;
}> {
	const parsed = markAppointmentNoShowInputSchema.parse(rawInput);
	const existing = mockState.board.todayAppointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการบันทึกไม่มาตามนัด");
	}
	if (
		existing.bookingStatus !== "PENDING_CONFIRMATION" &&
		existing.bookingStatus !== "CONFIRMED"
	) {
		throw new Error("สามารถบันทึกไม่มาตามนัดได้เฉพาะรายการที่รอเช็คอินเท่านั้น");
	}

	const nowIso = getBangkokNowIso();
	const updatedAppointment: QueueTodayAppointmentDto = {
		...existing,
		bookingStatus: "NO_SHOW",
		noShowNotes: parsed.noShowNotes,
	};

	mockState.board = {
		...mockState.board,
		todayAppointments: mockState.board.todayAppointments.map((item) =>
			item.appointmentId === parsed.appointmentId ? updatedAppointment : item,
		),
	};

	syncAppointmentNoShowFromQueueInStore({
		appointmentId: parsed.appointmentId,
		noShowNotes: parsed.noShowNotes,
		noShowMarkedAt: nowIso,
	});

	notifyQueueBoardSyncListeners();
	return {
		appointment: structuredClone(updatedAppointment),
		board: cloneBoardSnapshot(),
	};
}

export async function transitionQueueStatusInStore(
	rawInput: TransitionQueueStatusInput,
): Promise<QueueMutationResponse> {
	const parsed = transitionQueueStatusInputSchema.parse(rawInput);
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === parsed.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวที่ต้องการอัปเดตสถานะ");
	}

	const resolvedVetId =
		parsed.veterinarianId !== undefined
			? parsed.veterinarianId
			: existing.veterinarianId;

	if (parsed.targetStatus === "IN_SERVICE" && resolvedVetId === null) {
		throw new Error("กรุณาระบุสัตวแพทย์ผู้รับผิดชอบก่อนส่งเข้าห้องตรวจ");
	}

	const nowIso = getBangkokNowIso();
	let nextServiceStartedAt = existing.serviceStartedAt;
	let nextCompletedAt = existing.completedAt;
	let nextCancellationReason = existing.cancellationReason;
	if (parsed.targetStatus === "IN_SERVICE") {
		if (!nextServiceStartedAt) {
			nextServiceStartedAt = nowIso;
		}
		nextCompletedAt = null;
		nextCancellationReason = null;
	} else if (parsed.targetStatus === "ON_HOLD") {
		nextCompletedAt = null;
		nextCancellationReason = null;
	} else if (parsed.targetStatus === "COMPLETED") {
		nextCompletedAt = nowIso;
		nextCancellationReason = null;
	} else if (parsed.targetStatus === "CANCELLED") {
		nextCancellationReason = parsed.cancellationReason ?? null;
		nextCompletedAt = null;
	} else if (parsed.targetStatus === "WAITING") {
		nextCompletedAt = null;
		nextCancellationReason = null;
	}

	const nextLinkedEncounter: QueueLinkedEncounterDto | null =
		existing.linkedEncounter
			? {
					...existing.linkedEncounter,
					encounterStatus:
						parsed.targetStatus === "CANCELLED"
							? "CANCELLED"
							: parsed.targetStatus === "COMPLETED"
								? "CLOSED"
								: existing.linkedEncounter.encounterStatus,
					closedAt:
						parsed.targetStatus === "CANCELLED" ||
						parsed.targetStatus === "COMPLETED"
							? (existing.linkedEncounter.closedAt ?? nowIso)
							: null,
				}
			: null;

	const updatedEntry: QueueEntryDto = {
		...existing,
		veterinarianId: resolvedVetId,
		queueStatus: parsed.targetStatus,
		serviceStartedAt: nextServiceStartedAt,
		completedAt: nextCompletedAt,
		cancellationReason: nextCancellationReason,
		linkedEncounter: nextLinkedEncounter,
		updatedAt: nowIso,
	};

	const linkedAppointmentId =
		existing.appointmentSummary?.appointmentId ?? null;
	const revertedBeforeExam =
		parsed.targetStatus === "CANCELLED" &&
		linkedAppointmentId !== null &&
		existing.serviceStartedAt === null;

	if (
		parsed.targetStatus === "WAITING" &&
		existing.queueStatus === "CANCELLED"
	) {
		ensureNoActiveQueueForPet(existing.petId);
	}

	const nextTodayAppointments =
		linkedAppointmentId === null
			? mockState.board.todayAppointments
			: mockState.board.todayAppointments.map((apt) => {
					if (apt.appointmentId !== linkedAppointmentId) return apt;
					if (revertedBeforeExam) {
						return {
							...apt,
							bookingStatus: "CONFIRMED" as const,
							linkedQueueEntryId: null,
							linkedQueueNumber: null,
						};
					}
					const nextBookingStatus =
						parsed.targetStatus === "COMPLETED"
							? ("COMPLETED" as const)
							: parsed.targetStatus === "IN_SERVICE" ||
									parsed.targetStatus === "ON_HOLD"
								? ("IN_SERVICE" as const)
								: parsed.targetStatus === "CANCELLED"
									? ("CANCELLED" as const)
									: ("CHECKED_IN" as const);
					return {
						...apt,
						bookingStatus: nextBookingStatus,
						linkedQueueEntryId: existing.queueEntryId,
						linkedQueueNumber: existing.queueNumber,
					};
				});

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === parsed.queueEntryId ? updatedEntry : entry,
		),
		todayAppointments: nextTodayAppointments,
	};

	if (linkedAppointmentId !== null) {
		if (revertedBeforeExam) {
			syncAppointmentStatusFromQueueInStore({
				appointmentId: linkedAppointmentId,
				bookingStatus: "CONFIRMED",
				queueEntryId: null,
				queueNumber: null,
				veterinarianId: updatedEntry.veterinarianId,
			});
		} else {
			const nextAptStatus =
				parsed.targetStatus === "COMPLETED"
					? ("COMPLETED" as const)
					: parsed.targetStatus === "IN_SERVICE" ||
							parsed.targetStatus === "ON_HOLD"
						? ("IN_SERVICE" as const)
						: parsed.targetStatus === "CANCELLED"
							? ("CANCELLED" as const)
							: ("CHECKED_IN" as const);
			syncAppointmentStatusFromQueueInStore({
				appointmentId: linkedAppointmentId,
				bookingStatus: nextAptStatus,
				queueEntryId: existing.queueEntryId,
				queueNumber: existing.queueNumber,
				veterinarianId: updatedEntry.veterinarianId,
				cancellationReason: updatedEntry.cancellationReason,
			});
		}
	}

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(updatedEntry),
		board: cloneBoardSnapshot(),
	};
}

export async function updateQueueEntryInStore(
	rawInput: UpdateQueueEntryInput,
): Promise<QueueMutationResponse> {
	const parsed = updateQueueEntryInputSchema.parse(rawInput);
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === parsed.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวที่ต้องการแก้ไข");
	}
	if (
		existing.queueStatus === "COMPLETED" ||
		existing.queueStatus === "CANCELLED"
	) {
		throw new Error("ไม่สามารถแก้ไขรายการคิวที่เสร็จสิ้นหรือยกเลิกไปแล้วได้");
	}
	if (existing.queueStatus === "IN_SERVICE" && parsed.veterinarianId === null) {
		throw new Error("คิวที่กำลังตรวจอยู่ต้องระบุสัตวแพทย์รับผิดชอบเสมอ");
	}

	const nowIso = getBangkokNowIso();
	const updatedEntry: QueueEntryDto = {
		...existing,
		priorityLevel: parsed.priorityLevel,
		veterinarianId: parsed.veterinarianId,
		visitReason: parsed.visitReason,
		notes: parsed.notes,
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === parsed.queueEntryId ? updatedEntry : entry,
		),
	};

	notifyQueueBoardSyncListeners();
	return {
		queueEntry: structuredClone(updatedEntry),
		board: cloneBoardSnapshot(),
	};
}

export function attachLinkedEncounterToQueueEntryInStore(params: {
	queueEntryId: number;
	linkedEncounter: QueueLinkedEncounterDto;
}): void {
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === params.queueEntryId,
	);
	if (!existing) return;

	const updatedEntry: QueueEntryDto = {
		...existing,
		linkedEncounter: params.linkedEncounter,
	};
	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === params.queueEntryId ? updatedEntry : entry,
		),
	};
}

export function receiveQueueEntryIntoEncounterInStore(params: {
	queueEntryId: number;
	veterinarianId: number;
	linkedEncounter: QueueLinkedEncounterDto;
}): QueueEntryDto {
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === params.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวรอตรวจที่เลือก");
	}
	if (
		existing.queueStatus !== "WAITING" &&
		!(existing.queueStatus === "IN_SERVICE" && !existing.linkedEncounter)
	) {
		throw new Error("คิวนี้ถูกรับเข้าห้องตรวจหรือปิดคิวเรียบร้อยแล้ว");
	}

	const nowIso = getBangkokNowIso();
	const updatedEntry: QueueEntryDto = {
		...existing,
		veterinarianId: params.veterinarianId,
		queueStatus: "IN_SERVICE",
		serviceStartedAt: existing.serviceStartedAt ?? nowIso,
		completedAt: null,
		cancellationReason: null,
		linkedEncounter: params.linkedEncounter,
		updatedAt: nowIso,
	};

	const linkedAppointmentId =
		existing.appointmentSummary?.appointmentId ?? null;
	const nextTodayAppointments =
		linkedAppointmentId === null
			? mockState.board.todayAppointments
			: mockState.board.todayAppointments.map((apt) =>
					apt.appointmentId === linkedAppointmentId
						? {
								...apt,
								bookingStatus: "IN_SERVICE" as const,
								linkedQueueEntryId: existing.queueEntryId,
								linkedQueueNumber: existing.queueNumber,
							}
						: apt,
				);

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === params.queueEntryId ? updatedEntry : entry,
		),
		todayAppointments: nextTodayAppointments,
	};

	if (linkedAppointmentId !== null) {
		syncAppointmentStatusFromQueueInStore({
			appointmentId: linkedAppointmentId,
			bookingStatus: "IN_SERVICE",
			queueEntryId: existing.queueEntryId,
			queueNumber: existing.queueNumber,
			veterinarianId: params.veterinarianId,
		});
	}

	return structuredClone(updatedEntry);
}

export function syncQueueEntryFromEncounterCancellationInStore(params: {
	queueEntryId: number;
	cancellationReason: string;
	closedAt: string;
}): void {
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === params.queueEntryId,
	);
	if (!existing) return;

	const nowIso = params.closedAt;
	const nextStatus =
		existing.queueStatus === "COMPLETED" || existing.queueStatus === "CANCELLED"
			? existing.queueStatus
			: ("CANCELLED" as const);
	const nextLinkedEncounter: QueueLinkedEncounterDto | null =
		existing.linkedEncounter
			? {
					...existing.linkedEncounter,
					encounterStatus: "CANCELLED",
					closedAt: nowIso,
				}
			: null;

	const updatedEntry: QueueEntryDto = {
		...existing,
		queueStatus: nextStatus,
		cancellationReason:
			existing.queueStatus === "CANCELLED"
				? existing.cancellationReason
				: params.cancellationReason,
		linkedEncounter: nextLinkedEncounter,
		updatedAt: nowIso,
	};

	const linkedAppointmentId =
		existing.appointmentSummary?.appointmentId ?? null;
	const nextTodayAppointments =
		linkedAppointmentId === null || nextStatus !== "CANCELLED"
			? mockState.board.todayAppointments
			: mockState.board.todayAppointments.map((apt) =>
					apt.appointmentId === linkedAppointmentId
						? {
								...apt,
								bookingStatus: "CANCELLED" as const,
							}
						: apt,
				);

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === params.queueEntryId ? updatedEntry : entry,
		),
		todayAppointments: nextTodayAppointments,
	};

	if (linkedAppointmentId !== null && nextStatus === "CANCELLED") {
		syncAppointmentStatusFromQueueInStore({
			appointmentId: linkedAppointmentId,
			bookingStatus: "CANCELLED",
			queueEntryId: existing.queueEntryId,
			queueNumber: existing.queueNumber,
			veterinarianId: existing.veterinarianId,
			cancellationReason: params.cancellationReason,
		});
	}
}

export function syncQueueEntryFromEncounterStatusInStore(params: {
	queueEntryId: number;
	targetStatus: EncounterStatusDto;
	closedAt?: string | null;
}): void {
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === params.queueEntryId,
	);
	if (!existing) return;

	const nowIso = params.closedAt ?? getBangkokNowIso();
	const nextQueueStatus =
		params.targetStatus === "WAITING_RESULTS"
			? ("ON_HOLD" as const)
			: params.targetStatus === "CLOSED"
				? ("COMPLETED" as const)
				: params.targetStatus === "CANCELLED"
					? ("CANCELLED" as const)
					: existing.queueStatus === "WAITING" ||
							existing.queueStatus === "ON_HOLD" ||
							params.targetStatus === "IN_PROGRESS"
						? ("IN_SERVICE" as const)
						: existing.queueStatus;

	const nextLinkedEncounter: QueueLinkedEncounterDto | null =
		existing.linkedEncounter
			? {
					...existing.linkedEncounter,
					encounterStatus: params.targetStatus,
					closedAt:
						params.targetStatus === "CLOSED" ||
						params.targetStatus === "CANCELLED"
							? (params.closedAt ?? existing.linkedEncounter.closedAt ?? nowIso)
							: null,
				}
			: null;

	const updatedEntry: QueueEntryDto = {
		...existing,
		queueStatus: nextQueueStatus,
		completedAt: nextQueueStatus === "COMPLETED" ? nowIso : null,
		linkedEncounter: nextLinkedEncounter,
		updatedAt: nowIso,
	};

	const linkedAppointmentId =
		existing.appointmentSummary?.appointmentId ?? null;
	const nextAptBookingStatus =
		nextQueueStatus === "COMPLETED"
			? ("COMPLETED" as const)
			: nextQueueStatus === "CANCELLED"
				? ("CANCELLED" as const)
				: ("IN_SERVICE" as const);

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === params.queueEntryId ? updatedEntry : entry,
		),
		todayAppointments:
			linkedAppointmentId === null
				? mockState.board.todayAppointments
				: mockState.board.todayAppointments.map((apt) =>
						apt.appointmentId === linkedAppointmentId
							? {
									...apt,
									bookingStatus: nextAptBookingStatus,
								}
							: apt,
					),
	};

	if (linkedAppointmentId !== null) {
		syncAppointmentStatusFromQueueInStore({
			appointmentId: linkedAppointmentId,
			bookingStatus: nextAptBookingStatus,
			queueEntryId: existing.queueEntryId,
			queueNumber: existing.queueNumber,
			veterinarianId: existing.veterinarianId,
		});
	}
}

export function syncQueueEntrySafetyFromEncounterInStore(params: {
	queueEntryId: number;
	allergyAssessmentStatus: PetAllergyAssessmentStatusDto;
	conditionAssessmentStatus: PetConditionAssessmentStatusDto;
}): void {
	const existing = mockState.board.queueEntries.find(
		(entry) => entry.queueEntryId === params.queueEntryId,
	);
	if (!existing) return;

	const nowIso = getBangkokNowIso();
	const updatedEntry: QueueEntryDto = {
		...existing,
		clinicalSafety: {
			...existing.clinicalSafety,
			allergyAssessmentStatus: params.allergyAssessmentStatus,
			conditionAssessmentStatus: params.conditionAssessmentStatus,
		},
		updatedAt: nowIso,
	};

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) =>
			entry.queueEntryId === params.queueEntryId ? updatedEntry : entry,
		),
	};
}

export function syncQueueEntryPetDeceasedInStore(params: {
	petId: number;
	closedAt: string;
}): void {
	const hasMatching = mockState.board.queueEntries.some(
		(entry) => entry.petId === params.petId,
	);
	if (!hasMatching) return;

	mockState.board = {
		...mockState.board,
		queueEntries: mockState.board.queueEntries.map((entry) => {
			if (entry.petId !== params.petId) return entry;
			const shouldCancelWaiting = entry.queueStatus === "WAITING";
			return {
				...entry,
				petStatus: "DECEASED" as const,
				queueStatus: shouldCancelWaiting
					? ("CANCELLED" as const)
					: entry.queueStatus,
				cancellationReason: shouldCancelWaiting
					? "สัตว์เลี้ยงเสียชีวิตแล้ว"
					: entry.cancellationReason,
				updatedAt: params.closedAt,
			};
		}),
	};
}
