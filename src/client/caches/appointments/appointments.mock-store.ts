import { getCoreScheduleConfigSnapshot } from "#/client/caches/core/core.mock-store";
import { evaluateSlotAvailability } from "#/client/shared/helpers/appointment-slot-availability.helper";
import { getBangkokMinuteOfDay } from "#/client/shared/helpers/bangkok-time.helper";
import type {
	AppointmentDirectoryOwnerDto,
	AppointmentDirectoryPetDto,
	AppointmentItemDto,
	AppointmentReminderItemDto,
	AppointmentsWorkspaceSnapshotDto,
	CancelAppointmentInput,
	CancelFollowUpInput,
	CancelScheduleExceptionInput,
	CheckInAppointmentInput,
	CompleteEmergencyProfileInput,
	CreateAppointmentInput,
	CreateAppointmentReminderInput,
	CreateEmergencyQuickIntakeInput,
	CreateScheduleExceptionInput,
	CreateWalkInQueueInput,
	InlineNewOwnerInput,
	InlineNewPetInput,
	MarkNoShowInput,
	QueueEntryItemDto,
	ReassignAppointmentVetInput,
	RecallFollowUpItemDto,
	RecallVaccinePlanItemDto,
	RecordFollowUpContactInput,
	RegisterDirectoryOwnerInput,
	RegisterDirectoryPetInput,
	RescheduleAppointmentInput,
	SkipVaccinePlanInput,
	TransitionQueueStatusInput,
	UpdateAppointmentInput,
	UpdateConfirmationInput,
	UpdateQueueEntryInput,
	VeterinarianScheduleExceptionDto,
} from "#/shared/schemas/appointments.schema";
import {
	cancelAppointmentInputSchema,
	cancelFollowUpInputSchema,
	cancelScheduleExceptionInputSchema,
	checkInAppointmentInputSchema,
	completeEmergencyProfileInputSchema,
	createAppointmentInputSchema,
	createAppointmentReminderInputSchema,
	createEmergencyQuickIntakeInputSchema,
	createScheduleExceptionInputSchema,
	createWalkInQueueInputSchema,
	markNoShowInputSchema,
	reassignAppointmentVetInputSchema,
	recordFollowUpContactInputSchema,
	registerDirectoryOwnerInputSchema,
	registerDirectoryPetInputSchema,
	rescheduleAppointmentInputSchema,
	skipVaccinePlanInputSchema,
	transitionQueueStatusInputSchema,
	updateAppointmentInputSchema,
	updateConfirmationInputSchema,
	updateQueueEntryInputSchema,
} from "#/shared/schemas/appointments.schema";
import type { CoreSpeciesGroupDto } from "#/shared/schemas/core.schema";
import { getTodayBangkokIsoDate } from "#/shared/schemas/owners.schema";
import {
	buildSeedAppointments,
	buildSeedFollowUps,
	buildSeedQueueEntries,
	buildSeedReminders,
	buildSeedScheduleExceptions,
	buildSeedVaccinePlans,
	buildSeedVetApprovedLeaves,
	buildSeedVetWorkSchedules,
	MOCK_STAFF_ACTOR_NAME,
	SEED_APPOINTMENT_VETS,
	SEED_DIRECTORY_OWNERS,
	SEED_DIRECTORY_PETS,
} from "./appointments.mock-seed";

interface AppointmentsMockState {
	snapshot: AppointmentsWorkspaceSnapshotDto;
	nextOwnerId: number;
	nextPetId: number;
	nextAppointmentId: number;
	nextAppointmentSeq: number;
	nextQueueEntryId: number;
	nextQueueSequence: number;
	nextReminderId: number;
	nextExceptionId: number;
	nextEncounterSeq: number;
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

function getBangkokYearMonth(): string {
	const today = getTodayBangkokIsoDate();
	return today.slice(0, 7).replace("-", "");
}

function formatOwnerDisplayName(input: {
	ownerType: "INDIVIDUAL" | "JURISTIC";
	prefix: string;
	firstName: string;
	lastName: string | null;
}): string {
	if (input.ownerType === "JURISTIC") {
		return input.firstName.trim();
	}
	const prefixLabel =
		input.prefix === "MR" ? "นาย" : input.prefix === "MRS" ? "นาง" : "นางสาว";
	const last = input.lastName?.trim();
	return last
		? `${prefixLabel}${input.firstName.trim()} ${last}`
		: `${prefixLabel}${input.firstName.trim()}`;
}

function getSpeciesDefaultName(group: CoreSpeciesGroupDto): string {
	switch (group) {
		case "CANINE":
			return "สุนัข";
		case "FELINE":
			return "แมว";
		case "RABBIT":
			return "กระต่าย";
		case "HAMSTER":
			return "แฮมสเตอร์";
		case "AVIAN":
			return "นก";
		case "SNAKE":
			return "งู";
		case "TURTLE":
			return "เต่า";
		case "EXOTIC":
			return "สัตว์พิเศษ";
	}
}

function createInitialMockState(): AppointmentsMockState {
	const todayIso = getTodayBangkokIsoDate();
	const appointments = [...buildSeedAppointments(todayIso)];
	const queueEntries = [...buildSeedQueueEntries(todayIso)];
	const reminders = [...buildSeedReminders(todayIso)];
	const scheduleExceptions = [...buildSeedScheduleExceptions(todayIso)];
	const followUps = [...buildSeedFollowUps(todayIso)];
	const vaccinePlans = [...buildSeedVaccinePlans(todayIso)];

	const maxOwnerId = SEED_DIRECTORY_OWNERS.reduce(
		(max, item) => Math.max(max, item.ownerId),
		0,
	);
	const maxPetId = SEED_DIRECTORY_PETS.reduce(
		(max, item) => Math.max(max, item.petId),
		0,
	);
	const maxAppointmentId = appointments.reduce(
		(max, item) => Math.max(max, item.appointmentId),
		0,
	);
	const maxQueueEntryId = queueEntries.reduce(
		(max, item) => Math.max(max, item.queueEntryId),
		0,
	);
	const maxQueueSequence = queueEntries.reduce(
		(max, item) => Math.max(max, item.sequenceNumber),
		0,
	);
	const maxReminderId = reminders.reduce(
		(max, item) => Math.max(max, item.reminderId),
		0,
	);
	const maxExceptionId = scheduleExceptions.reduce(
		(max, item) => Math.max(max, item.scheduleExceptionId),
		0,
	);

	return {
		snapshot: {
			referenceTodayIso: todayIso,
			vets: [...SEED_APPOINTMENT_VETS],
			workSchedules: [...buildSeedVetWorkSchedules(todayIso)],
			approvedLeaves: [...buildSeedVetApprovedLeaves(todayIso)],
			scheduleExceptions,
			owners: [...SEED_DIRECTORY_OWNERS],
			pets: [...SEED_DIRECTORY_PETS],
			appointments,
			reminders,
			queueEntries,
			followUps,
			vaccinePlans,
		},
		nextOwnerId: maxOwnerId + 1,
		nextPetId: maxPetId + 1,
		nextAppointmentId: maxAppointmentId + 1,
		nextAppointmentSeq: maxAppointmentId + 1,
		nextQueueEntryId: maxQueueEntryId + 1,
		nextQueueSequence: maxQueueSequence + 1,
		nextReminderId: maxReminderId + 1,
		nextExceptionId: maxExceptionId + 1,
		nextEncounterSeq: 25,
	};
}

let mockState: AppointmentsMockState = createInitialMockState();

function assertAppointmentSlotAvailable(params: {
	appointmentDate: string;
	scheduledStartAt: string;
	scheduledEndAt: string;
	veterinarianId: number | null;
	petId: number;
	petStatus: AppointmentDirectoryPetDto["status"];
	appointmentType: AppointmentItemDto["appointmentType"];
	ignoreAppointmentId?: number | null;
}): void {
	const coreSchedule = getCoreScheduleConfigSnapshot();
	const evaluation = evaluateSlotAvailability({
		appointmentDate: params.appointmentDate,
		startMinuteOfDay: getBangkokMinuteOfDay(params.scheduledStartAt),
		endMinuteOfDay: getBangkokMinuteOfDay(params.scheduledEndAt),
		veterinarianId: params.veterinarianId,
		petId: params.petId,
		petStatus: params.petStatus,
		appointmentType: params.appointmentType,
		ignoreAppointmentId: params.ignoreAppointmentId ?? null,
		businessHours: coreSchedule.businessHours,
		closures: coreSchedule.closures,
		workSchedules: mockState.snapshot.workSchedules,
		approvedLeaves: mockState.snapshot.approvedLeaves,
		scheduleExceptions: mockState.snapshot.scheduleExceptions,
		appointments: mockState.snapshot.appointments,
	});
	if (!evaluation.isAvailable) {
		throw new Error(
			evaluation.hardConflicts[0]?.message ?? "ช่วงเวลาที่เลือกไม่สามารถจองนัดหมายได้",
		);
	}
}

function cloneSnapshot(
	snapshot: AppointmentsWorkspaceSnapshotDto,
): AppointmentsWorkspaceSnapshotDto {
	return {
		...snapshot,
		vets: [...snapshot.vets],
		workSchedules: [...snapshot.workSchedules],
		approvedLeaves: [...snapshot.approvedLeaves],
		scheduleExceptions: [...snapshot.scheduleExceptions],
		owners: [...snapshot.owners],
		pets: [...snapshot.pets],
		appointments: [...snapshot.appointments],
		reminders: [...snapshot.reminders],
		queueEntries: [...snapshot.queueEntries],
		followUps: [...snapshot.followUps],
		vaccinePlans: [...snapshot.vaccinePlans],
	};
}

function generateAppointmentNumber(seq: number): string {
	const codes = ["VC", "OP", "HC", "SR", "DX", "FL"];
	const code = codes[seq % codes.length] ?? "AP";
	return `APT-${getBangkokYearMonth()}-${code}${String(seq).padStart(4, "0")}`;
}

function generateQueueNumber(seq: number): string {
	return `Q-${String(seq).padStart(3, "0")}`;
}

function generateEncounterNumber(seq: number): string {
	const codes = ["OP", "VC", "EM", "DX", "CL"];
	const code = codes[seq % codes.length] ?? "OP";
	return `ENC-${getBangkokYearMonth()}-${code}${String(seq).padStart(4, "0")}`;
}

function generateOwnerCode(id: number): string {
	return `OWN-${getBangkokYearMonth()}-NW${String(id).padStart(4, "0")}`;
}

function generatePetCode(id: number): string {
	return `PET-${getBangkokYearMonth()}-PT${String(id).padStart(4, "0")}`;
}

function assertPetEligibleForVisit(pet: AppointmentDirectoryPetDto): void {
	if (pet.status === "DECEASED") {
		throw new Error(
			`ไม่สามารถทำรายการให้ "${pet.petName}" ได้ เนื่องจากสถานะสัตว์เลี้ยงเป็นเสียชีวิตแล้ว`,
		);
	}
	if (pet.status === "LOST") {
		throw new Error(
			`สัตว์เลี้ยง "${pet.petName}" มีสถานะแจ้งสูญหาย กรุณาติดต่อเจ้าของหรือปรับสถานะเป็นปกติก่อน`,
		);
	}
	if (pet.status === "TRANSFERRED" || pet.status === "INACTIVE") {
		throw new Error(`สัตว์เลี้ยง "${pet.petName}" ไม่อยู่ในสถานะพร้อมรับบริการ`);
	}
}

function buildOwnerRecordFromInput(
	ownerId: number,
	input: InlineNewOwnerInput | RegisterDirectoryOwnerInput,
): AppointmentDirectoryOwnerDto {
	const registrationCompleteness =
		"registrationCompleteness" in input
			? input.registrationCompleteness
			: "COMPLETE";
	const privacyPolicyConsent =
		"privacyPolicyConsent" in input ? input.privacyPolicyConsent : true;
	return {
		ownerId,
		ownerCode: generateOwnerCode(ownerId),
		ownerType: input.ownerType,
		prefix: input.prefix,
		firstName: input.firstName.trim(),
		lastName: input.ownerType === "JURISTIC" ? null : (input.lastName ?? null),
		displayName: formatOwnerDisplayName({
			ownerType: input.ownerType,
			prefix: input.prefix,
			firstName: input.firstName,
			lastName: input.lastName ?? null,
		}),
		phoneNumber: input.phoneNumber.trim(),
		taxId: input.taxId ?? null,
		dateOfBirth:
			input.ownerType === "JURISTIC" ? null : (input.dateOfBirth ?? null),
		gender: input.ownerType === "JURISTIC" ? null : (input.gender ?? null),
		lineId: input.lineId ?? null,
		email: input.email ?? null,
		acquisitionChannel: input.acquisitionChannel,
		hasResidentialAddress: input.hasResidentialAddress,
		hasBillingAddress: input.hasBillingAddress,
		appointmentConsent: input.appointmentConsent,
		privacyPolicyConsent,
		registrationCompleteness,
	};
}

function buildPetRecordFromInput(
	petId: number,
	ownerId: number,
	input: InlineNewPetInput | RegisterDirectoryPetInput,
): AppointmentDirectoryPetDto {
	const resolvedPetId =
		"petId" in input && input.petId !== undefined ? input.petId : petId;
	const resolvedPetCode =
		"petCode" in input && input.petCode !== undefined
			? input.petCode
			: generatePetCode(resolvedPetId);
	const dateOfBirth =
		"dateOfBirth" in input ? (input.dateOfBirth ?? null) : null;
	const birthDateIsEstimated =
		"birthDateIsEstimated" in input ? input.birthDateIsEstimated : true;
	const color = "color" in input ? (input.color ?? null) : null;
	const status = "status" in input ? input.status : "ACTIVE";
	const registrationCompleteness =
		"registrationCompleteness" in input
			? input.registrationCompleteness
			: "COMPLETE";

	const allergies = input.initialAllergyNotes
		? [input.initialAllergyNotes.trim()]
		: [];
	const chronicConditions = input.initialMedicalNotes
		? [input.initialMedicalNotes.trim()]
		: [];
	return {
		petId: resolvedPetId,
		petCode: resolvedPetCode,
		ownerId,
		petName: input.petName.trim(),
		speciesName: input.speciesName.trim(),
		speciesGroup: input.speciesGroup,
		breedName: input.breedName.trim(),
		ageLabel: input.ageLabel.trim(),
		status,
		demographics: {
			sex: input.sex,
			reproductiveStatus: input.reproductiveStatus,
			ageLabel: input.ageLabel.trim(),
			dateOfBirth,
			birthDateIsEstimated,
			color,
			initialWeightKg: input.initialWeightKg,
			temperament: input.temperament,
			microchipNumber: input.microchipNumber,
		},
		clinicalSafety: {
			allergyAssessmentStatus:
				allergies.length > 0 ? "HAS_ALLERGIES" : "UNASSESSED",
			allergies,
			conditionAssessmentStatus:
				chronicConditions.length > 0 ? "HAS_CONDITIONS" : "UNASSESSED",
			chronicConditions,
			criticalAlerts:
				input.temperament === "NEEDS_MUZZLE"
					? ["ต้องใส่ตะกร้อครอบปากก่อนจับบังคับ"]
					: input.temperament === "AGGRESSIVE"
						? ["สัตว์ดุ ระมัดระวังเป็นพิเศษ"]
						: [],
		},
		registrationCompleteness,
	};
}

export function getAppointmentsWorkspaceSnapshotSync(): AppointmentsWorkspaceSnapshotDto {
	return cloneSnapshot(mockState.snapshot);
}

export async function getAppointmentsWorkspaceSnapshot(): Promise<AppointmentsWorkspaceSnapshotDto> {
	return getAppointmentsWorkspaceSnapshotSync();
}

export async function resetAppointmentsMockStore(): Promise<AppointmentsWorkspaceSnapshotDto> {
	mockState = createInitialMockState();
	return getAppointmentsWorkspaceSnapshotSync();
}

export async function checkInAppointmentInStore(
	rawInput: CheckInAppointmentInput,
): Promise<{
	queueEntry: QueueEntryItemDto;
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = checkInAppointmentInputSchema.parse(rawInput);
	const appointment = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!appointment) {
		throw new Error("ไม่พบรายการนัดหมายที่ต้องการเช็คอิน");
	}
	if (
		appointment.bookingStatus !== "PENDING_CONFIRMATION" &&
		appointment.bookingStatus !== "CONFIRMED"
	) {
		throw new Error("สถานะนัดหมายนี้ไม่สามารถเช็คอินเข้าคิวได้แล้ว");
	}

	const pet = mockState.snapshot.pets.find(
		(item) => item.petId === appointment.petId,
	);
	const owner = mockState.snapshot.owners.find(
		(item) => item.ownerId === appointment.ownerId,
	);
	if (!pet || !owner) {
		throw new Error("ไม่พบข้อมูลเจ้าของหรือสัตว์เลี้ยงสำหรับนัดหมายนี้");
	}
	assertPetEligibleForVisit(pet);

	const duplicateActiveQueue = mockState.snapshot.queueEntries.find(
		(entry) =>
			entry.appointmentId === appointment.appointmentId &&
			entry.queueStatus !== "CANCELLED",
	);
	if (duplicateActiveQueue) {
		throw new Error(
			`นัดหมายนี้เช็คอินเข้าคิว ${duplicateActiveQueue.queueNumber} แล้ว`,
		);
	}

	const nowIso = getBangkokNowIso();
	const queueEntryId = mockState.nextQueueEntryId;
	const sequenceNumber = mockState.nextQueueSequence;
	const queueNumber = generateQueueNumber(sequenceNumber);
	const resolvedVetId =
		parsed.veterinarianId !== undefined
			? parsed.veterinarianId
			: appointment.veterinarianId;
	const isFastTrack = parsed.openEncounterImmediately;
	const encounterNumber = isFastTrack
		? generateEncounterNumber(mockState.nextEncounterSeq)
		: null;

	const createdQueueEntry: QueueEntryItemDto = {
		queueEntryId,
		queueDate: mockState.snapshot.referenceTodayIso,
		queueNumber,
		sequenceNumber,
		entryType: "APPOINTMENT",
		appointmentId: appointment.appointmentId,
		appointmentNumber: appointment.appointmentNumber,
		appointmentType: appointment.appointmentType,
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerName: owner.displayName,
		ownerPhone: owner.phoneNumber,
		ownerAppointmentConsent: owner.appointmentConsent,
		petId: pet.petId,
		petCode: pet.petCode,
		petName: pet.petName,
		speciesName: pet.speciesName,
		speciesGroup: pet.speciesGroup,
		breedName: pet.breedName,
		petStatus: pet.status,
		petDemographics: pet.demographics,
		clinicalSafety: pet.clinicalSafety,
		registrationCompleteness: owner.registrationCompleteness,
		veterinarianId: resolvedVetId,
		priorityLevel: parsed.priorityLevel,
		visitReason: appointment.appointmentReason,
		queueStatus: isFastTrack ? "IN_SERVICE" : "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: isFastTrack ? nowIso : null,
		completedAt: null,
		notes: parsed.notes ?? appointment.internalNotes ?? null,
		cancellationReason: null,
		linkedEncounter: encounterNumber
			? {
					encounterNumber,
					encounterStatus: "IN_PROGRESS",
					startedAt: nowIso,
					closedAt: null,
				}
			: null,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
		updatedByName: isFastTrack ? MOCK_STAFF_ACTOR_NAME : null,
	};

	const updatedAppointment: AppointmentItemDto = {
		...appointment,
		veterinarianId: resolvedVetId,
		bookingStatus: isFastTrack ? "IN_SERVICE" : "CHECKED_IN",
		linkedQueueEntryId: queueEntryId,
		linkedQueueNumber: queueNumber,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		nextQueueEntryId: queueEntryId + 1,
		nextQueueSequence: sequenceNumber + 1,
		nextEncounterSeq: isFastTrack
			? mockState.nextEncounterSeq + 1
			: mockState.nextEncounterSeq,
		snapshot: {
			...mockState.snapshot,
			queueEntries: [...mockState.snapshot.queueEntries, createdQueueEntry],
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
		},
	};

	return {
		queueEntry: createdQueueEntry,
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function createWalkInQueueEntryInStore(
	rawInput: CreateWalkInQueueInput,
): Promise<{
	queueEntry: QueueEntryItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = createWalkInQueueInputSchema.parse(rawInput);
	const nowIso = getBangkokNowIso();

	let nextOwnerId = mockState.nextOwnerId;
	let nextPetId = mockState.nextPetId;
	let owners = [...mockState.snapshot.owners];
	let pets = [...mockState.snapshot.pets];
	let targetOwner: AppointmentDirectoryOwnerDto | undefined;
	let targetPet: AppointmentDirectoryPetDto | undefined;

	if (parsed.mode === "EXISTING_PET") {
		targetPet = pets.find((item) => item.petId === parsed.petId);
		if (!targetPet) {
			throw new Error("ไม่พบข้อมูลสัตว์เลี้ยงที่เลือก");
		}
		targetOwner = owners.find((item) => item.ownerId === targetPet?.ownerId);
		if (!targetOwner) {
			throw new Error("ไม่พบข้อมูลเจ้าของสัตว์เลี้ยง");
		}
		assertPetEligibleForVisit(targetPet);
	} else if (parsed.mode === "NEW_PET_EXISTING_OWNER") {
		targetOwner = owners.find((item) => item.ownerId === parsed.ownerId);
		if (!targetOwner) {
			throw new Error("ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่เลือก");
		}
		targetPet = buildPetRecordFromInput(
			nextPetId,
			targetOwner.ownerId,
			parsed.pet,
		);
		nextPetId += 1;
		pets = [...pets, targetPet];
	} else {
		targetOwner = buildOwnerRecordFromInput(nextOwnerId, parsed.owner);
		nextOwnerId += 1;
		targetPet = buildPetRecordFromInput(
			nextPetId,
			targetOwner.ownerId,
			parsed.pet,
		);
		nextPetId += 1;
		owners = [...owners, targetOwner];
		pets = [...pets, targetPet];
	}

	const queueEntryId = mockState.nextQueueEntryId;
	const sequenceNumber = mockState.nextQueueSequence;
	const queueNumber = generateQueueNumber(sequenceNumber);
	const isFastTrack = parsed.openEncounterImmediately;
	const encounterNumber = isFastTrack
		? generateEncounterNumber(mockState.nextEncounterSeq)
		: null;

	const createdQueueEntry: QueueEntryItemDto = {
		queueEntryId,
		queueDate: mockState.snapshot.referenceTodayIso,
		queueNumber,
		sequenceNumber,
		entryType: "WALK_IN",
		appointmentId: null,
		appointmentNumber: null,
		appointmentType: null,
		ownerId: targetOwner.ownerId,
		ownerCode: targetOwner.ownerCode,
		ownerName: targetOwner.displayName,
		ownerPhone: targetOwner.phoneNumber,
		ownerAppointmentConsent: targetOwner.appointmentConsent,
		petId: targetPet.petId,
		petCode: targetPet.petCode,
		petName: targetPet.petName,
		speciesName: targetPet.speciesName,
		speciesGroup: targetPet.speciesGroup,
		breedName: targetPet.breedName,
		petStatus: targetPet.status,
		petDemographics: targetPet.demographics,
		clinicalSafety: targetPet.clinicalSafety,
		registrationCompleteness: targetOwner.registrationCompleteness,
		veterinarianId: parsed.veterinarianId,
		priorityLevel: parsed.priorityLevel,
		visitReason: parsed.visitReason,
		queueStatus: isFastTrack ? "IN_SERVICE" : "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: isFastTrack ? nowIso : null,
		completedAt: null,
		notes: parsed.notes,
		cancellationReason: null,
		linkedEncounter: encounterNumber
			? {
					encounterNumber,
					encounterStatus: "IN_PROGRESS",
					startedAt: nowIso,
					closedAt: null,
				}
			: null,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
		updatedByName: isFastTrack ? MOCK_STAFF_ACTOR_NAME : null,
	};

	mockState = {
		...mockState,
		nextOwnerId,
		nextPetId,
		nextQueueEntryId: queueEntryId + 1,
		nextQueueSequence: sequenceNumber + 1,
		nextEncounterSeq: isFastTrack
			? mockState.nextEncounterSeq + 1
			: mockState.nextEncounterSeq,
		snapshot: {
			...mockState.snapshot,
			owners,
			pets,
			queueEntries: [...mockState.snapshot.queueEntries, createdQueueEntry],
		},
	};

	return {
		queueEntry: createdQueueEntry,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function createEmergencyQuickIntakeInStore(
	rawInput: CreateEmergencyQuickIntakeInput,
): Promise<{
	queueEntry: QueueEntryItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = createEmergencyQuickIntakeInputSchema.parse(rawInput);
	const nowIso = getBangkokNowIso();

	let nextOwnerId = mockState.nextOwnerId;
	let nextPetId = mockState.nextPetId;
	let owners = [...mockState.snapshot.owners];
	let pets = [...mockState.snapshot.pets];
	let targetOwner: AppointmentDirectoryOwnerDto | undefined;
	let targetPet: AppointmentDirectoryPetDto | undefined;

	if (parsed.existingPetId !== null) {
		targetPet = pets.find((item) => item.petId === parsed.existingPetId);
		if (!targetPet) {
			throw new Error("ไม่พบข้อมูลสัตว์เลี้ยงที่เลือก");
		}
		targetOwner = owners.find((item) => item.ownerId === targetPet?.ownerId);
		if (!targetOwner) {
			throw new Error("ไม่พบข้อมูลเจ้าของสัตว์เลี้ยง");
		}
		assertPetEligibleForVisit(targetPet);
	} else {
		const ownerId = nextOwnerId;
		nextOwnerId += 1;
		targetOwner = {
			ownerId,
			ownerCode: generateOwnerCode(ownerId),
			ownerType: "INDIVIDUAL",
			prefix: "MR",
			firstName: parsed.ownerName.trim(),
			lastName: null,
			displayName: parsed.ownerName.trim(),
			phoneNumber: parsed.phoneNumber.trim(),
			taxId: null,
			dateOfBirth: null,
			gender: null,
			lineId: null,
			email: null,
			acquisitionChannel: "WALK_IN",
			hasResidentialAddress: false,
			hasBillingAddress: false,
			appointmentConsent: false,
			privacyPolicyConsent: true,
			registrationCompleteness: "EMERGENCY_MINIMAL",
		};
		const petId = nextPetId;
		nextPetId += 1;
		const speciesLabel = getSpeciesDefaultName(parsed.speciesGroup);
		targetPet = {
			petId,
			petCode: generatePetCode(petId),
			ownerId,
			petName: parsed.petName.trim(),
			speciesName: speciesLabel,
			speciesGroup: parsed.speciesGroup,
			breedName: "รอระบุสายพันธุ์",
			ageLabel: "รอระบุอายุ",
			status: "ACTIVE",
			demographics: {
				sex: "UNKNOWN",
				reproductiveStatus: "UNKNOWN",
				ageLabel: "รอระบุอายุ",
				dateOfBirth: null,
				birthDateIsEstimated: true,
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
				criticalAlerts: ["รับเข้าด่วนฉุกเฉิน 15 วิ (รอเติมประวัติให้ครบ)"],
			},
			registrationCompleteness: "EMERGENCY_MINIMAL",
		};
		owners = [...owners, targetOwner];
		pets = [...pets, targetPet];
	}

	const queueEntryId = mockState.nextQueueEntryId;
	const sequenceNumber = mockState.nextQueueSequence;
	const queueNumber = generateQueueNumber(sequenceNumber);
	const isFastTrack = parsed.openEncounterImmediately;
	const encounterNumber = isFastTrack
		? generateEncounterNumber(mockState.nextEncounterSeq)
		: null;

	const createdQueueEntry: QueueEntryItemDto = {
		queueEntryId,
		queueDate: mockState.snapshot.referenceTodayIso,
		queueNumber,
		sequenceNumber,
		entryType: "WALK_IN",
		appointmentId: null,
		appointmentNumber: null,
		appointmentType: null,
		ownerId: targetOwner.ownerId,
		ownerCode: targetOwner.ownerCode,
		ownerName: targetOwner.displayName,
		ownerPhone: targetOwner.phoneNumber,
		ownerAppointmentConsent: targetOwner.appointmentConsent,
		petId: targetPet.petId,
		petCode: targetPet.petCode,
		petName: targetPet.petName,
		speciesName: targetPet.speciesName,
		speciesGroup: targetPet.speciesGroup,
		breedName: targetPet.breedName,
		petStatus: targetPet.status,
		petDemographics: targetPet.demographics,
		clinicalSafety: targetPet.clinicalSafety,
		registrationCompleteness: targetOwner.registrationCompleteness,
		veterinarianId: parsed.veterinarianId,
		priorityLevel: "EMERGENCY",
		visitReason: parsed.visitReason,
		queueStatus: isFastTrack ? "IN_SERVICE" : "WAITING",
		arrivedAt: nowIso,
		serviceStartedAt: isFastTrack ? nowIso : null,
		completedAt: null,
		notes:
			parsed.notes ??
			(targetOwner.registrationCompleteness === "EMERGENCY_MINIMAL"
				? "รับเข้าแบบข้อมูลย่อฉุกเฉิน — รอเติมเลข 13 หลักและที่อยู่ภายหลัง"
				: null),
		cancellationReason: null,
		linkedEncounter: encounterNumber
			? {
					encounterNumber,
					encounterStatus: "IN_PROGRESS",
					startedAt: nowIso,
					closedAt: null,
				}
			: null,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
		updatedByName: isFastTrack ? MOCK_STAFF_ACTOR_NAME : null,
	};

	mockState = {
		...mockState,
		nextOwnerId,
		nextPetId,
		nextQueueEntryId: queueEntryId + 1,
		nextQueueSequence: sequenceNumber + 1,
		nextEncounterSeq: isFastTrack
			? mockState.nextEncounterSeq + 1
			: mockState.nextEncounterSeq,
		snapshot: {
			...mockState.snapshot,
			owners,
			pets,
			queueEntries: [...mockState.snapshot.queueEntries, createdQueueEntry],
		},
	};

	return {
		queueEntry: createdQueueEntry,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function transitionQueueStatusInStore(
	rawInput: TransitionQueueStatusInput,
): Promise<{
	queueEntry: QueueEntryItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = transitionQueueStatusInputSchema.parse(rawInput);
	const existing = mockState.snapshot.queueEntries.find(
		(item) => item.queueEntryId === parsed.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวที่ต้องการอัปเดตสถานะ");
	}

	const nowIso = getBangkokNowIso();
	const resolvedVetId =
		parsed.veterinarianId !== undefined
			? parsed.veterinarianId
			: existing.veterinarianId;

	let nextEncounterSeq = mockState.nextEncounterSeq;
	let nextLinkedEncounter = existing.linkedEncounter;
	let nextServiceStartedAt = existing.serviceStartedAt;
	let nextCompletedAt = existing.completedAt;
	let nextCancellationReason = existing.cancellationReason;

	if (parsed.targetStatus === "IN_SERVICE") {
		if (!nextServiceStartedAt) {
			nextServiceStartedAt = nowIso;
		}
		nextCompletedAt = null;
		nextCancellationReason = null;
		if (!nextLinkedEncounter) {
			nextLinkedEncounter = {
				encounterNumber: generateEncounterNumber(nextEncounterSeq),
				encounterStatus: "IN_PROGRESS",
				startedAt: nowIso,
				closedAt: null,
			};
			nextEncounterSeq += 1;
		} else {
			nextLinkedEncounter = {
				...nextLinkedEncounter,
				encounterStatus: "IN_PROGRESS",
				closedAt: null,
			};
		}
	} else if (parsed.targetStatus === "ON_HOLD") {
		if (nextLinkedEncounter) {
			nextLinkedEncounter = {
				...nextLinkedEncounter,
				encounterStatus: "WAITING_RESULTS",
			};
		}
	} else if (parsed.targetStatus === "COMPLETED") {
		nextCompletedAt = nowIso;
		if (nextLinkedEncounter) {
			nextLinkedEncounter = {
				...nextLinkedEncounter,
				encounterStatus: "CLOSED",
				closedAt: nowIso,
			};
		}
	} else if (parsed.targetStatus === "CANCELLED") {
		nextCancellationReason =
			parsed.cancellationReason?.trim() || "ยกเลิกคิวหน้าเคาน์เตอร์";
		if (nextLinkedEncounter) {
			nextLinkedEncounter = {
				...nextLinkedEncounter,
				encounterStatus: "CANCELLED",
				closedAt: nowIso,
			};
		}
	} else if (parsed.targetStatus === "WAITING") {
		nextCompletedAt = null;
		nextCancellationReason = null;
	}

	const updatedEntry: QueueEntryItemDto = {
		...existing,
		veterinarianId: resolvedVetId,
		queueStatus: parsed.targetStatus,
		serviceStartedAt: nextServiceStartedAt,
		completedAt: nextCompletedAt,
		cancellationReason: nextCancellationReason,
		linkedEncounter: nextLinkedEncounter,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	const updatedAppointments = mockState.snapshot.appointments.map((apt) => {
		if (apt.appointmentId !== existing.appointmentId) {
			return apt;
		}
		if (parsed.targetStatus === "IN_SERVICE") {
			return {
				...apt,
				veterinarianId: resolvedVetId,
				bookingStatus: "IN_SERVICE" as const,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};
		}
		if (parsed.targetStatus === "COMPLETED") {
			return {
				...apt,
				veterinarianId: resolvedVetId,
				bookingStatus: "COMPLETED" as const,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};
		}
		if (parsed.targetStatus === "CANCELLED") {
			return {
				...apt,
				bookingStatus: "CONFIRMED" as const,
				linkedQueueEntryId: null,
				linkedQueueNumber: null,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};
		}
		if (
			parsed.targetStatus === "WAITING" ||
			parsed.targetStatus === "ON_HOLD" ||
			parsed.targetStatus === "SKIPPED"
		) {
			return {
				...apt,
				veterinarianId: resolvedVetId,
				bookingStatus: "CHECKED_IN" as const,
				updatedAt: nowIso,
				updatedByName: MOCK_STAFF_ACTOR_NAME,
			};
		}
		return apt;
	});

	mockState = {
		...mockState,
		nextEncounterSeq,
		snapshot: {
			...mockState.snapshot,
			queueEntries: mockState.snapshot.queueEntries.map((item) =>
				item.queueEntryId === updatedEntry.queueEntryId ? updatedEntry : item,
			),
			appointments: updatedAppointments,
		},
	};

	return {
		queueEntry: updatedEntry,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function updateQueueEntryInStore(
	rawInput: UpdateQueueEntryInput,
): Promise<{
	queueEntry: QueueEntryItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = updateQueueEntryInputSchema.parse(rawInput);
	const existing = mockState.snapshot.queueEntries.find(
		(item) => item.queueEntryId === parsed.queueEntryId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการคิวที่ต้องการแก้ไข");
	}
	const nowIso = getBangkokNowIso();
	const updatedEntry: QueueEntryItemDto = {
		...existing,
		priorityLevel: parsed.priorityLevel,
		veterinarianId: parsed.veterinarianId,
		visitReason: parsed.visitReason,
		notes: parsed.notes,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			queueEntries: mockState.snapshot.queueEntries.map((item) =>
				item.queueEntryId === updatedEntry.queueEntryId ? updatedEntry : item,
			),
		},
	};

	return {
		queueEntry: updatedEntry,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function completeEmergencyProfileInStore(
	rawInput: CompleteEmergencyProfileInput,
): Promise<AppointmentsWorkspaceSnapshotDto> {
	const parsed = completeEmergencyProfileInputSchema.parse(rawInput);
	const owner = mockState.snapshot.owners.find(
		(item) => item.ownerId === parsed.ownerId,
	);
	if (!owner) {
		throw new Error("ไม่พบข้อมูลเจ้าของสัตว์เลี้ยง");
	}

	const updatedOwner: AppointmentDirectoryOwnerDto = {
		...owner,
		lastName: parsed.lastName ?? owner.lastName,
		displayName: formatOwnerDisplayName({
			ownerType: owner.ownerType,
			prefix: owner.prefix,
			firstName: owner.firstName,
			lastName: parsed.lastName ?? owner.lastName,
		}),
		taxId: parsed.taxId,
		dateOfBirth: parsed.dateOfBirth,
		gender: parsed.gender,
		hasResidentialAddress: true,
		appointmentConsent: parsed.appointmentConsent,
		registrationCompleteness: "COMPLETE",
	};

	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			owners: mockState.snapshot.owners.map((item) =>
				item.ownerId === updatedOwner.ownerId ? updatedOwner : item,
			),
			pets: mockState.snapshot.pets.map((pet) =>
				pet.ownerId === updatedOwner.ownerId
					? { ...pet, registrationCompleteness: "COMPLETE" }
					: pet,
			),
			queueEntries: mockState.snapshot.queueEntries.map((entry) =>
				entry.ownerId === updatedOwner.ownerId
					? {
							...entry,
							ownerName: updatedOwner.displayName,
							ownerAppointmentConsent: updatedOwner.appointmentConsent,
							registrationCompleteness: "COMPLETE",
						}
					: entry,
			),
			appointments: mockState.snapshot.appointments.map((apt) =>
				apt.ownerId === updatedOwner.ownerId
					? {
							...apt,
							ownerName: updatedOwner.displayName,
							ownerAppointmentConsent: updatedOwner.appointmentConsent,
						}
					: apt,
			),
		},
	};

	return getAppointmentsWorkspaceSnapshotSync();
}

export async function createAppointmentInStore(
	rawInput: CreateAppointmentInput,
): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = createAppointmentInputSchema.parse(rawInput);
	const owner = mockState.snapshot.owners.find(
		(item) => item.ownerId === parsed.ownerId,
	);
	const pet = mockState.snapshot.pets.find(
		(item) => item.petId === parsed.petId,
	);
	if (!owner || !pet || pet.ownerId !== owner.ownerId) {
		throw new Error("ไม่พบข้อมูลเจ้าของหรือสัตว์เลี้ยงที่สอดคล้องกัน");
	}
	assertPetEligibleForVisit(pet);
	assertAppointmentSlotAvailable({
		appointmentDate: parsed.appointmentDate,
		scheduledStartAt: parsed.scheduledStartAt,
		scheduledEndAt: parsed.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		petId: pet.petId,
		petStatus: pet.status,
		appointmentType: parsed.appointmentType,
	});

	const nowIso = getBangkokNowIso();
	const appointmentId = mockState.nextAppointmentId;
	const appointmentNumber = generateAppointmentNumber(
		mockState.nextAppointmentSeq,
	);
	const createdAppointment: AppointmentItemDto = {
		appointmentId,
		appointmentNumber,
		rescheduledFromAppointmentId: null,
		rescheduledFromAppointmentNumber: null,
		rescheduledToAppointmentId: null,
		rescheduledToAppointmentNumber: null,
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerName: owner.displayName,
		ownerPhone: owner.phoneNumber,
		ownerLineId: owner.lineId,
		ownerEmail: owner.email,
		ownerAppointmentConsent: owner.appointmentConsent,
		petId: pet.petId,
		petCode: pet.petCode,
		petName: pet.petName,
		speciesName: pet.speciesName,
		speciesGroup: pet.speciesGroup,
		breedName: pet.breedName,
		petAgeLabel: pet.ageLabel,
		petStatus: pet.status,
		petTemperament: pet.demographics.temperament,
		appointmentType: parsed.appointmentType,
		appointmentDate: parsed.appointmentDate,
		scheduledStartAt: parsed.scheduledStartAt,
		scheduledEndAt: parsed.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		appointmentReason: parsed.appointmentReason,
		bookingChannel: parsed.bookingChannel,
		bookingStatus: parsed.confirmImmediately
			? "CONFIRMED"
			: "PENDING_CONFIRMATION",
		confirmationStatus: parsed.confirmImmediately ? "CONFIRMED" : "PENDING",
		confirmedAt: parsed.confirmImmediately ? nowIso : null,
		cancellationType: null,
		cancellationReason: null,
		cancelledAt: null,
		cancelledByName: null,
		noShowMarkedAt: null,
		noShowNotes: null,
		internalNotes: parsed.internalNotes,
		services: parsed.services,
		linkedQueueEntryId: null,
		linkedQueueNumber: null,
		linkedFollowUpId: parsed.linkedFollowUpId,
		linkedVaccinePlanId: parsed.linkedVaccinePlanId,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
		updatedByName: null,
	};

	mockState = {
		...mockState,
		nextAppointmentId: appointmentId + 1,
		nextAppointmentSeq: mockState.nextAppointmentSeq + 1,
		snapshot: {
			...mockState.snapshot,
			appointments: [...mockState.snapshot.appointments, createdAppointment],
			followUps: mockState.snapshot.followUps.map((item) =>
				item.followUpId === parsed.linkedFollowUpId
					? {
							...item,
							status: "SCHEDULED",
							linkedAppointmentId: appointmentId,
							linkedAppointmentNumber: appointmentNumber,
						}
					: item,
			),
			vaccinePlans: mockState.snapshot.vaccinePlans.map((item) =>
				item.vaccinationPlanId === parsed.linkedVaccinePlanId
					? {
							...item,
							linkedAppointmentId: appointmentId,
							linkedAppointmentNumber: appointmentNumber,
						}
					: item,
			),
		},
	};

	return {
		appointment: createdAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function updateAppointmentInStore(
	rawInput: UpdateAppointmentInput,
): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = updateAppointmentInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการแก้ไข");
	}
	if (
		existing.bookingStatus !== "PENDING_CONFIRMATION" &&
		existing.bookingStatus !== "CONFIRMED"
	) {
		throw new Error("ไม่สามารถแก้ไขรายละเอียดนัดหมายในสถานะปัจจุบันได้");
	}
	const petRecord = mockState.snapshot.pets.find(
		(item) => item.petId === existing.petId,
	);
	assertAppointmentSlotAvailable({
		appointmentDate: existing.appointmentDate,
		scheduledStartAt: existing.scheduledStartAt,
		scheduledEndAt: existing.scheduledEndAt,
		veterinarianId: parsed.veterinarianId,
		petId: existing.petId,
		petStatus: petRecord?.status ?? existing.petStatus,
		appointmentType: parsed.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
	});

	const nowIso = getBangkokNowIso();
	const updatedAppointment: AppointmentItemDto = {
		...existing,
		appointmentType: parsed.appointmentType,
		veterinarianId: parsed.veterinarianId,
		appointmentReason: parsed.appointmentReason,
		bookingChannel: parsed.bookingChannel,
		internalNotes: parsed.internalNotes,
		services: parsed.services,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
		},
	};

	return {
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function rescheduleAppointmentInStore(
	rawInput: RescheduleAppointmentInput,
): Promise<{
	previousAppointment: AppointmentItemDto;
	newAppointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = rescheduleAppointmentInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการเลื่อน");
	}
	const petRecord = mockState.snapshot.pets.find(
		(item) => item.petId === existing.petId,
	);
	assertAppointmentSlotAvailable({
		appointmentDate: parsed.newAppointmentDate,
		scheduledStartAt: parsed.newScheduledStartAt,
		scheduledEndAt: parsed.newScheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		petId: existing.petId,
		petStatus: petRecord?.status ?? existing.petStatus,
		appointmentType: existing.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
	});

	const nowIso = getBangkokNowIso();
	const newAppointmentId = mockState.nextAppointmentId;
	const newAppointmentNumber = generateAppointmentNumber(
		mockState.nextAppointmentSeq,
	);

	const previousAppointment: AppointmentItemDto = {
		...existing,
		bookingStatus: "RESCHEDULED",
		rescheduledToAppointmentId: newAppointmentId,
		rescheduledToAppointmentNumber: newAppointmentNumber,
		internalNotes: parsed.rescheduleNotes
			? `${existing.internalNotes ? `${existing.internalNotes}\n` : ""}เลื่อนนัด: ${parsed.rescheduleNotes}`
			: existing.internalNotes,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	const newAppointment: AppointmentItemDto = {
		...existing,
		appointmentId: newAppointmentId,
		appointmentNumber: newAppointmentNumber,
		rescheduledFromAppointmentId: existing.appointmentId,
		rescheduledFromAppointmentNumber: existing.appointmentNumber,
		rescheduledToAppointmentId: null,
		rescheduledToAppointmentNumber: null,
		appointmentDate: parsed.newAppointmentDate,
		scheduledStartAt: parsed.newScheduledStartAt,
		scheduledEndAt: parsed.newScheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		bookingStatus: parsed.resetConfirmationToPending
			? "PENDING_CONFIRMATION"
			: "CONFIRMED",
		confirmationStatus: parsed.resetConfirmationToPending
			? "PENDING"
			: "CONFIRMED",
		confirmedAt: parsed.resetConfirmationToPending ? null : nowIso,
		noShowMarkedAt: null,
		noShowNotes: null,
		linkedQueueEntryId: null,
		linkedQueueNumber: null,
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
		updatedByName: null,
	};

	let nextReminderId = mockState.nextReminderId;
	const reminders = [...mockState.snapshot.reminders];
	if (parsed.sendReminderUpdate) {
		const isDigital = parsed.reminderChannel !== "PHONE";
		const blockedByPdpa = isDigital && !existing.ownerAppointmentConsent;
		reminders.push({
			reminderId: nextReminderId,
			appointmentId: newAppointmentId,
			ownerId: existing.ownerId,
			reminderType: "APPOINTMENT_UPDATE",
			channel: parsed.reminderChannel,
			recipient: existing.ownerPhone,
			messageContent: `แจ้งเปลี่ยนนัดหมาย ${existing.petName} เป็นวันที่ ${parsed.newAppointmentDate}`,
			scheduledAt: nowIso,
			sentAt: blockedByPdpa ? null : nowIso,
			deliveryStatus: blockedByPdpa ? "BLOCKED_NO_CONSENT" : "SENT",
			sentByName: blockedByPdpa ? null : MOCK_STAFF_ACTOR_NAME,
			lastError: blockedByPdpa ? "เจ้าของสัตว์ไม่ยินยอมรับข้อความดิจิทัลตาม PDPA" : null,
			createdAt: nowIso,
		});
		nextReminderId += 1;
	}

	mockState = {
		...mockState,
		nextAppointmentId: newAppointmentId + 1,
		nextAppointmentSeq: mockState.nextAppointmentSeq + 1,
		nextReminderId,
		snapshot: {
			...mockState.snapshot,
			appointments: [
				...mockState.snapshot.appointments.map((item) =>
					item.appointmentId === previousAppointment.appointmentId
						? previousAppointment
						: item,
				),
				newAppointment,
			],
			reminders,
			followUps: mockState.snapshot.followUps.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							status: "SCHEDULED",
							linkedAppointmentId: newAppointmentId,
							linkedAppointmentNumber: newAppointmentNumber,
						}
					: item,
			),
			vaccinePlans: mockState.snapshot.vaccinePlans.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							linkedAppointmentId: newAppointmentId,
							linkedAppointmentNumber: newAppointmentNumber,
						}
					: item,
			),
		},
	};

	return {
		previousAppointment,
		newAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function reassignAppointmentVetInStore(
	rawInput: ReassignAppointmentVetInput,
): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = reassignAppointmentVetInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการโอนสัตวแพทย์");
	}
	const targetVet = mockState.snapshot.vets.find(
		(vet) => vet.employeeId === parsed.newVeterinarianId,
	);
	if (!targetVet) {
		throw new Error("ไม่พบสัตวแพทย์ปลายทาง");
	}
	const petRecord = mockState.snapshot.pets.find(
		(item) => item.petId === existing.petId,
	);
	assertAppointmentSlotAvailable({
		appointmentDate: existing.appointmentDate,
		scheduledStartAt: existing.scheduledStartAt,
		scheduledEndAt: existing.scheduledEndAt,
		veterinarianId: parsed.newVeterinarianId,
		petId: existing.petId,
		petStatus: petRecord?.status ?? existing.petStatus,
		appointmentType: existing.appointmentType,
		ignoreAppointmentId: existing.appointmentId,
	});

	const nowIso = getBangkokNowIso();
	const updatedAppointment: AppointmentItemDto = {
		...existing,
		veterinarianId: parsed.newVeterinarianId,
		internalNotes: parsed.reason
			? `${existing.internalNotes ? `${existing.internalNotes}\n` : ""}โอนหมอเป็น ${targetVet.shortName}: ${parsed.reason}`
			: existing.internalNotes,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	let nextReminderId = mockState.nextReminderId;
	const reminders = [...mockState.snapshot.reminders];
	if (parsed.sendNoticeIfConsented) {
		const isDigital = parsed.noticeChannel !== "PHONE";
		const blockedByPdpa = isDigital && !existing.ownerAppointmentConsent;
		reminders.push({
			reminderId: nextReminderId,
			appointmentId: existing.appointmentId,
			ownerId: existing.ownerId,
			reminderType: "APPOINTMENT_UPDATE",
			channel: parsed.noticeChannel,
			recipient: existing.ownerPhone,
			messageContent: `แจ้งเปลี่ยนสัตวแพทย์ผู้ตรวจ ${existing.petName} เป็น ${targetVet.fullName}`,
			scheduledAt: nowIso,
			sentAt: blockedByPdpa ? null : nowIso,
			deliveryStatus: blockedByPdpa ? "BLOCKED_NO_CONSENT" : "SENT",
			sentByName: blockedByPdpa ? null : MOCK_STAFF_ACTOR_NAME,
			lastError: blockedByPdpa
				? "เจ้าของสัตว์ไม่ยินยอมรับข้อความดิจิทัลตาม PDPA — กรุณาโทรแจ้งด้วยตนเอง"
				: null,
			createdAt: nowIso,
		});
		nextReminderId += 1;
	}

	mockState = {
		...mockState,
		nextReminderId,
		snapshot: {
			...mockState.snapshot,
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
			reminders,
		},
	};

	return {
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function cancelAppointmentInStore(
	rawInput: CancelAppointmentInput,
): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = cancelAppointmentInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการยกเลิก");
	}

	const nowIso = getBangkokNowIso();
	const updatedAppointment: AppointmentItemDto = {
		...existing,
		bookingStatus: "CANCELLED",
		cancellationType: parsed.cancellationType,
		cancellationReason: parsed.cancellationReason,
		cancelledAt: nowIso,
		cancelledByName: MOCK_STAFF_ACTOR_NAME,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	let nextReminderId = mockState.nextReminderId;
	const reminders = mockState.snapshot.reminders.map((rem) =>
		rem.appointmentId === existing.appointmentId &&
		rem.deliveryStatus === "PENDING"
			? { ...rem, deliveryStatus: "CANCELLED" as const }
			: rem,
	);

	if (parsed.sendCancellationNotice) {
		const isDigital = parsed.noticeChannel !== "PHONE";
		const blockedByPdpa = isDigital && !existing.ownerAppointmentConsent;
		reminders.push({
			reminderId: nextReminderId,
			appointmentId: existing.appointmentId,
			ownerId: existing.ownerId,
			reminderType: "APPOINTMENT_CANCELLATION",
			channel: parsed.noticeChannel,
			recipient: existing.ownerPhone,
			messageContent: `แจ้งยกเลิกนัดหมาย ${existing.appointmentNumber} (${existing.petName}): ${parsed.cancellationReason}`,
			scheduledAt: nowIso,
			sentAt: blockedByPdpa ? null : nowIso,
			deliveryStatus: blockedByPdpa ? "BLOCKED_NO_CONSENT" : "SENT",
			sentByName: blockedByPdpa ? null : MOCK_STAFF_ACTOR_NAME,
			lastError: blockedByPdpa ? "เจ้าของสัตว์ไม่ยินยอมรับข้อความดิจิทัลตาม PDPA" : null,
			createdAt: nowIso,
		});
		nextReminderId += 1;
	}

	mockState = {
		...mockState,
		nextReminderId,
		snapshot: {
			...mockState.snapshot,
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
			reminders,
			followUps: mockState.snapshot.followUps.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							status: "PENDING",
							linkedAppointmentId: null,
							linkedAppointmentNumber: null,
						}
					: item,
			),
			vaccinePlans: mockState.snapshot.vaccinePlans.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							linkedAppointmentId: null,
							linkedAppointmentNumber: null,
						}
					: item,
			),
		},
	};

	return {
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function markNoShowInStore(rawInput: MarkNoShowInput): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = markNoShowInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการบันทึกไม่มาตามนัด");
	}
	const nowIso = getBangkokNowIso();
	const updatedAppointment: AppointmentItemDto = {
		...existing,
		bookingStatus: "NO_SHOW",
		noShowMarkedAt: nowIso,
		noShowNotes: parsed.noShowNotes,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
			followUps: mockState.snapshot.followUps.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							status: "PENDING",
							linkedAppointmentId: null,
							linkedAppointmentNumber: null,
						}
					: item,
			),
			vaccinePlans: mockState.snapshot.vaccinePlans.map((item) =>
				item.linkedAppointmentId === existing.appointmentId
					? {
							...item,
							linkedAppointmentId: null,
							linkedAppointmentNumber: null,
						}
					: item,
			),
		},
	};

	return {
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function updateConfirmationInStore(
	rawInput: UpdateConfirmationInput,
): Promise<{
	appointment: AppointmentItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = updateConfirmationInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการอัปเดตการยืนยัน");
	}
	const nowIso = getBangkokNowIso();
	const nextBookingStatus =
		parsed.confirmationStatus === "CONFIRMED" &&
		existing.bookingStatus === "PENDING_CONFIRMATION"
			? ("CONFIRMED" as const)
			: existing.bookingStatus;

	const updatedAppointment: AppointmentItemDto = {
		...existing,
		confirmationStatus: parsed.confirmationStatus,
		bookingStatus: nextBookingStatus,
		confirmedAt:
			parsed.confirmationStatus === "CONFIRMED" ? nowIso : existing.confirmedAt,
		updatedAt: nowIso,
		updatedByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			appointments: mockState.snapshot.appointments.map((item) =>
				item.appointmentId === updatedAppointment.appointmentId
					? updatedAppointment
					: item,
			),
		},
	};

	return {
		appointment: updatedAppointment,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function sendAppointmentReminderInStore(
	rawInput: CreateAppointmentReminderInput,
): Promise<{
	reminder: AppointmentReminderItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = createAppointmentReminderInputSchema.parse(rawInput);
	const existing = mockState.snapshot.appointments.find(
		(item) => item.appointmentId === parsed.appointmentId,
	);
	if (!existing) {
		throw new Error("ไม่พบนัดหมายที่ต้องการส่งการแจ้งเตือน");
	}
	const nowIso = getBangkokNowIso();
	const isDigital = parsed.channel !== "PHONE";
	const blockedByPdpa = isDigital && !existing.ownerAppointmentConsent;
	const reminderId = mockState.nextReminderId;
	const createdReminder: AppointmentReminderItemDto = {
		reminderId,
		appointmentId: existing.appointmentId,
		ownerId: existing.ownerId,
		reminderType: parsed.reminderType,
		channel: parsed.channel,
		recipient:
			parsed.channel === "LINE_OA"
				? (existing.ownerLineId ?? existing.ownerPhone)
				: parsed.channel === "EMAIL"
					? (existing.ownerEmail ?? existing.ownerPhone)
					: existing.ownerPhone,
		messageContent: parsed.messageContent,
		scheduledAt: nowIso,
		sentAt: blockedByPdpa ? null : nowIso,
		deliveryStatus: blockedByPdpa
			? "BLOCKED_NO_CONSENT"
			: parsed.channel === "PHONE"
				? "DELIVERED"
				: "SENT",
		sentByName: blockedByPdpa ? null : MOCK_STAFF_ACTOR_NAME,
		lastError: blockedByPdpa
			? "ระงับการส่งอัตโนมัติ: เจ้าของสัตว์ไม่ยินยอมรับแจ้งเตือนตาม PDPA"
			: null,
		createdAt: nowIso,
	};

	mockState = {
		...mockState,
		nextReminderId: reminderId + 1,
		snapshot: {
			...mockState.snapshot,
			reminders: [createdReminder, ...mockState.snapshot.reminders],
		},
	};

	return {
		reminder: createdReminder,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function createScheduleExceptionInStore(
	rawInput: CreateScheduleExceptionInput,
): Promise<{
	exception: VeterinarianScheduleExceptionDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = createScheduleExceptionInputSchema.parse(rawInput);
	const nowIso = getBangkokNowIso();
	const scheduleExceptionId = mockState.nextExceptionId;
	const created: VeterinarianScheduleExceptionDto = {
		scheduleExceptionId,
		veterinarianId: parsed.veterinarianId,
		exceptionType: parsed.exceptionType,
		exceptionDate: parsed.exceptionDate,
		startAt: parsed.startAt,
		endAt: parsed.endAt,
		reason: parsed.reason,
		status: "ACTIVE",
		createdAt: nowIso,
		updatedAt: nowIso,
		createdByName: MOCK_STAFF_ACTOR_NAME,
	};

	mockState = {
		...mockState,
		nextExceptionId: scheduleExceptionId + 1,
		snapshot: {
			...mockState.snapshot,
			scheduleExceptions: [...mockState.snapshot.scheduleExceptions, created],
		},
	};

	return {
		exception: created,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function cancelScheduleExceptionInStore(
	rawInput: CancelScheduleExceptionInput,
): Promise<AppointmentsWorkspaceSnapshotDto> {
	const parsed = cancelScheduleExceptionInputSchema.parse(rawInput);
	const nowIso = getBangkokNowIso();
	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			scheduleExceptions: mockState.snapshot.scheduleExceptions.map((item) =>
				item.scheduleExceptionId === parsed.scheduleExceptionId
					? { ...item, status: "CANCELLED", updatedAt: nowIso }
					: item,
			),
		},
	};
	return getAppointmentsWorkspaceSnapshotSync();
}

export async function skipVaccinePlanInStore(
	rawInput: SkipVaccinePlanInput,
): Promise<{
	plan: RecallVaccinePlanItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = skipVaccinePlanInputSchema.parse(rawInput);
	const existing = mockState.snapshot.vaccinePlans.find(
		(item) => item.vaccinationPlanId === parsed.vaccinationPlanId,
	);
	if (!existing) {
		throw new Error("ไม่พบแผนวัคซีนหรือป้องกันปรสิตที่ต้องการข้ามรอบ");
	}
	const updatedPlan: RecallVaccinePlanItemDto = {
		...existing,
		planStatus: "SKIPPED",
		skipOrCancelReason: parsed.reason.trim(),
	};
	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			vaccinePlans: mockState.snapshot.vaccinePlans.map((item) =>
				item.vaccinationPlanId === updatedPlan.vaccinationPlanId
					? updatedPlan
					: item,
			),
		},
	};
	return {
		plan: updatedPlan,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function recordFollowUpContactInStore(
	rawInput: RecordFollowUpContactInput,
): Promise<{
	followUp: RecallFollowUpItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = recordFollowUpContactInputSchema.parse(rawInput);
	const existing = mockState.snapshot.followUps.find(
		(item) => item.followUpId === parsed.followUpId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการนัดติดตามที่ต้องการบันทึกผลติดต่อ");
	}
	const updatedFollowUp: RecallFollowUpItemDto = {
		...existing,
		contactLogNotes: parsed.note.trim(),
	};
	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			followUps: mockState.snapshot.followUps.map((item) =>
				item.followUpId === updatedFollowUp.followUpId ? updatedFollowUp : item,
			),
		},
	};
	return {
		followUp: updatedFollowUp,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function cancelFollowUpInStore(
	rawInput: CancelFollowUpInput,
): Promise<{
	followUp: RecallFollowUpItemDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = cancelFollowUpInputSchema.parse(rawInput);
	const existing = mockState.snapshot.followUps.find(
		(item) => item.followUpId === parsed.followUpId,
	);
	if (!existing) {
		throw new Error("ไม่พบรายการนัดติดตามที่ต้องการปิดรายการ");
	}
	const updatedFollowUp: RecallFollowUpItemDto = {
		...existing,
		status: "CANCELLED",
		contactLogNotes: parsed.reason.trim(),
	};
	mockState = {
		...mockState,
		snapshot: {
			...mockState.snapshot,
			followUps: mockState.snapshot.followUps.map((item) =>
				item.followUpId === updatedFollowUp.followUpId ? updatedFollowUp : item,
			),
		},
	};
	return {
		followUp: updatedFollowUp,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function registerDirectoryOwnerInStore(
	rawInput: RegisterDirectoryOwnerInput,
): Promise<{
	owner: AppointmentDirectoryOwnerDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = registerDirectoryOwnerInputSchema.parse(rawInput);
	const cleanPhone = parsed.phoneNumber.replace(/\D/g, "");
	const duplicatePhone = mockState.snapshot.owners.find(
		(item) => item.phoneNumber.replace(/\D/g, "") === cleanPhone,
	);
	if (duplicatePhone) {
		throw new Error(
			`เบอร์โทรศัพท์ซ้ำในระบบ (${duplicatePhone.displayName} · ${duplicatePhone.ownerCode})`,
		);
	}
	const ownerId = mockState.nextOwnerId;
	const createdOwner = buildOwnerRecordFromInput(ownerId, parsed);
	mockState = {
		...mockState,
		nextOwnerId: ownerId + 1,
		snapshot: {
			...mockState.snapshot,
			owners: [createdOwner, ...mockState.snapshot.owners],
		},
	};
	return {
		owner: createdOwner,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}

export async function registerDirectoryPetInStore(
	rawInput: RegisterDirectoryPetInput,
): Promise<{
	pet: AppointmentDirectoryPetDto;
	snapshot: AppointmentsWorkspaceSnapshotDto;
}> {
	const parsed = registerDirectoryPetInputSchema.parse(rawInput);
	const owner = mockState.snapshot.owners.find(
		(item) => item.ownerId === parsed.ownerId,
	);
	if (!owner) {
		throw new Error("ไม่พบเจ้าของสัตว์ที่ระบุในระบบ");
	}
	const generatedPetId = mockState.nextPetId;
	const createdPet = buildPetRecordFromInput(
		generatedPetId,
		owner.ownerId,
		parsed,
	);
	mockState = {
		...mockState,
		nextPetId: Math.max(mockState.nextPetId + 1, createdPet.petId + 1),
		snapshot: {
			...mockState.snapshot,
			pets: [createdPet, ...mockState.snapshot.pets],
		},
	};
	return {
		pet: createdPet,
		snapshot: getAppointmentsWorkspaceSnapshotSync(),
	};
}
